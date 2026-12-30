"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import {
  createSession,
  destroySession,
  getCurrentUser,
  hashPassword,
  requestMeta,
  verifyPassword,
} from "@/lib/auth";
import {
  generateNumericCode,
  generateToken,
  getClientIp,
  hashToken,
  rateLimit,
  safeNextPath,
  normalizeEmail,
} from "@/lib/security";
import {
  changePasswordSchema,
  emailChangeSchema,
  forgotSchema,
  loginSchema,
  profileSchema,
  registerSchema,
  resetSchema,
  verifyEmailSchema,
} from "@/lib/validation";
import {
  sendPasswordReset,
  sendSecurityAlert,
  sendVerificationCode,
  sendWelcome,
} from "@/lib/email/mail";

export type AuthActionState = {
  error?: string | null;
  success?: string;
  sandboxCode?: string;
  sandboxResetUrl?: string;
  pendingEmail?: string;
};

function limited(key: string, limit: number, windowMs = 60_000): boolean {
  return rateLimit(key, limit, windowMs).success;
}

function ipKey(prefix: string, ip: string) {
  return `${prefix}:${ip}`;
}

export async function loginAction(_prev: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const ip = getClientIp(await headers());
  if (!limited(ipKey("login", ip), 8)) {
    return { error: "Too many sign-in attempts. Please wait a minute and try again." };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    remember: formData.get("remember") === "on",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check your email and password." };
  }

  const { email, password, remember } = parsed.data;
  const nextPath = safeNextPath(formData.get("next")?.toString() || "/account");

  const user = await db.user.findUnique({ where: { email } });
  // Admin accounts cannot sign in through the public customer login route.
  if (!user || !user.passwordHash || user.role === "ADMIN") {
    return { error: "Email or password is incorrect." };
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    return { error: "Email or password is incorrect." };
  }

  const meta = await requestMeta(await headers());
  await createSession(user.id, Boolean(remember), meta);

  if (!user.emailVerifiedAt) {
    redirect(`/verify-email?email=${encodeURIComponent(user.email)}&next=${encodeURIComponent(nextPath)}`);
  }

  redirect(nextPath);
}

export async function registerAction(_prev: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const ip = getClientIp(await headers());
  if (!limited(ipKey("register", ip), 5, 10 * 60_000)) {
    return { error: "Too many accounts created from this connection. Please try again later." };
  }

  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
    acceptTerms: formData.get("acceptTerms") === "on",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check the form." };
  }

  const { name, email, password } = parsed.data;
  const nextPath = safeNextPath(formData.get("next")?.toString() || "/account");

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "An account with this email already exists. Try signing in instead." };
  }

  const passwordHash = await hashPassword(password);
  const user = await db.user.create({
    data: {
      email,
      name: name.trim(),
      passwordHash,
      profile: { create: {} },
      wishlist: { create: {} },
    },
  });

  const code = generateNumericCode(6);
  await db.emailVerificationToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(code),
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
    },
  });
  await sendVerificationCode({ email: user.email, name: user.name }, code);

  const meta = await requestMeta(await headers());
  await createSession(user.id, false, meta);

  const sandbox = env.emailProvider === "console" && !env.isProduction;
  redirect(
    `/verify-email?email=${encodeURIComponent(user.email)}&next=${encodeURIComponent(nextPath)}${sandbox ? `&code=${code}` : ""}`,
  );
}

export async function verifyEmailAction(_prev: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const parsed = verifyEmailSchema.safeParse({ code: formData.get("code") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Enter the 6-digit code." };
  }

  const tokens = await db.emailVerificationToken.findMany({
    where: { userId: user.id, usedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });

  const token = tokens.find((entry) => entry.tokenHash === hashToken(parsed.data.code));
  if (!token) {
    return { error: "That code is invalid or has expired. Request a new one." };
  }

  const fresh = await db.user.findUnique({ where: { id: user.id } });
  if (!fresh) redirect("/login");

  await db.$transaction([
    db.emailVerificationToken.update({ where: { id: token.id }, data: { usedAt: new Date() } }),
    db.emailVerificationToken.deleteMany({ where: { userId: user.id, id: { not: token.id } } }),
    db.user.update({
      where: { id: user.id },
      data: {
        emailVerifiedAt: fresh.pendingEmail ? new Date() : (fresh.emailVerifiedAt ?? new Date()),
        email: fresh.pendingEmail ?? fresh.email,
        pendingEmail: null,
      },
    }),
  ]);

  await sendWelcome({ email: fresh.pendingEmail ?? fresh.email, name: fresh.name });
  revalidatePath("/", "layout");

  const nextPath = safeNextPath(formData.get("next")?.toString() || "/account");
  redirect(nextPath);
}

export async function resendCodeAction(_prev: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const ip = getClientIp(await headers());
  if (!limited(ipKey("resend", ip), 6, 10 * 60_000)) {
    return { error: "Too many code requests. Please wait a few minutes." };
  }

  const email = normalizeEmail(formData.get("email")?.toString() ?? "");
  const user = await db.user.findFirst({
    where: { OR: [{ email }, { pendingEmail: email }] },
  });
  if (!user) {
    return { error: "If that email exists, a new code is on its way." };
  }

  const targetEmail = user.pendingEmail ?? user.email;
  const code = generateNumericCode(6);
  await db.emailVerificationToken.deleteMany({ where: { userId: user.id } });
  await db.emailVerificationToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(code),
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
    },
  });
  await sendVerificationCode({ email: targetEmail, name: user.name }, code);

  const sandbox = env.emailProvider === "console" && !env.isProduction;
  return {
    success: "A new verification code was sent.",
    ...(sandbox ? { sandboxCode: code } : {}),
  };
}

export async function forgotPasswordAction(_prev: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const ip = getClientIp(await headers());
  if (!limited(ipKey("forgot", ip), 3, 10 * 60_000)) {
    return { error: "Too many reset requests. Please try again later." };
  }

  const parsed = forgotSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Enter a valid email address." };
  }

  const email = parsed.data.email;
  const user = await db.user.findUnique({ where: { email } });
  const sandbox = env.emailProvider === "console" && !env.isProduction;
  let sandboxResetUrl: string | undefined;

  if (user) {
    const token = generateToken(32);
    await db.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + 30 * 60 * 1000),
      },
    });
    await sendPasswordReset({ email: user.email, name: user.name }, token);
    if (sandbox) {
      sandboxResetUrl = `${env.appUrl}/reset-password?token=${encodeURIComponent(token)}`;
    }
  }

  return {
    success:
      "If an account exists for that email, a reset link is on its way. It expires in 30 minutes.",
    ...(sandboxResetUrl ? { sandboxResetUrl } : {}),
  };
}

export async function resetPasswordAction(_prev: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const parsed = resetSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check your new password." };
  }

  const tokenValue = formData.get("token")?.toString() ?? "";
  const token = await db.passwordResetToken.findUnique({ where: { tokenHash: hashToken(tokenValue) } });
  if (!token || token.usedAt || token.expiresAt <= new Date()) {
    return { error: "This reset link is invalid or has expired. Request a new one." };
  }

  const user = await db.user.findUnique({ where: { id: token.userId } });
  if (!user) return { error: "Account not found." };

  const passwordHash = await hashPassword(parsed.data.password);
  await db.$transaction([
    db.user.update({ where: { id: user.id }, data: { passwordHash } }),
    db.passwordResetToken.update({ where: { id: token.id }, data: { usedAt: new Date() } }),
    db.passwordResetToken.deleteMany({ where: { userId: user.id, id: { not: token.id } } }),
    db.session.deleteMany({ where: { userId: user.id } }),
  ]);

  await sendSecurityAlert(
    { email: user.email, name: user.name },
    "your password was reset and all active sessions were signed out.",
  );

  redirect("/login?reset=success");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/");
}

export async function updateProfileAction(_prev: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const parsed = profileSchema.safeParse({
    name: formData.get("name"),
    company: formData.get("company"),
    jobTitle: formData.get("jobTitle"),
    bio: formData.get("bio"),
    website: formData.get("website"),
    marketingOptIn: formData.get("marketingOptIn") === "on",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check your profile details." };
  }

  await db.$transaction([
    db.user.update({ where: { id: user.id }, data: { name: parsed.data.name } }),
    db.userProfile.upsert({
      where: { userId: user.id },
      update: {
        company: parsed.data.company || null,
        jobTitle: parsed.data.jobTitle || null,
        bio: parsed.data.bio || null,
        website: parsed.data.website || null,
        marketingOptIn: Boolean(parsed.data.marketingOptIn),
      },
      create: {
        userId: user.id,
        company: parsed.data.company || null,
        jobTitle: parsed.data.jobTitle || null,
        bio: parsed.data.bio || null,
        website: parsed.data.website || null,
        marketingOptIn: Boolean(parsed.data.marketingOptIn),
      },
    }),
  ]);

  revalidatePath("/", "layout");
  return { success: "Profile updated." };
}

export async function changePasswordAction(_prev: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check your password details." };
  }

  const fresh = await db.user.findUnique({ where: { id: user.id } });
  if (!fresh || !fresh.passwordHash) {
    return { error: "This account signs in with Google. Set a password from Google account settings instead." };
  }

  const valid = await verifyPassword(parsed.data.currentPassword, fresh.passwordHash);
  if (!valid) return { error: "Your current password is incorrect." };

  const passwordHash = await hashPassword(parsed.data.newPassword);
  await db.$transaction([
    db.user.update({ where: { id: user.id }, data: { passwordHash } }),
    db.session.deleteMany({ where: { userId: user.id } }),
  ]);

  await sendSecurityAlert(
    { email: fresh.email, name: fresh.name },
    "your password was changed. All sessions were signed out.",
  );

  redirect("/login?password=changed");
}

export async function requestEmailChangeAction(_prev: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const parsed = emailChangeSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Enter a valid email." };

  const email = parsed.data.email;
  if (email === user.email) return { error: "That is already your email address." };

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) return { error: "That email is already used by another account." };

  const code = generateNumericCode(6);
  await db.$transaction([
    db.user.update({ where: { id: user.id }, data: { pendingEmail: email } }),
    db.emailVerificationToken.deleteMany({ where: { userId: user.id } }),
    db.emailVerificationToken.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(code),
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      },
    }),
  ]);

  await sendVerificationCode({ email, name: user.name }, code);
  const sandbox = env.emailProvider === "console" && !env.isProduction;
  return {
    success: `We sent a verification code to ${email}.`,
    pendingEmail: email,
    ...(sandbox ? { sandboxCode: code } : {}),
  };
}

export async function cancelEmailChangeAction(): Promise<AuthActionState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  await db.user.update({ where: { id: user.id }, data: { pendingEmail: null } });
  await db.emailVerificationToken.deleteMany({ where: { userId: user.id } });
  return { success: "Email change cancelled." };
}

export async function requestAccountDeletionAction(_prev: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  if (formData.get("confirm") !== "DELETE") {
    return { error: "Type DELETE to confirm the account deletion request." };
  }

  await db.$transaction([
    db.user.update({ where: { id: user.id }, data: { deletionRequestedAt: new Date() } }),
    db.session.deleteMany({ where: { userId: user.id } }),
  ]);

  await sendSecurityAlert(
    { email: user.email, name: user.name },
    "we received a request to delete your account. Our team will process it within 30 days.",
  );

  destroySession().catch(() => undefined);
  redirect("/login?deleted=1");
}
