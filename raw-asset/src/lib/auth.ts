import "server-only";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { db } from "./db";
import { env } from "./env";
import {
  generateToken,
  getClientIp,
  hashToken,
  normalizeEmail,
  safeNextPath,
} from "./security";
import type { User } from "@prisma/client";

export const SESSION_COOKIE = "ra_session";
const OAUTH_STATE_COOKIE = "ra_oauth_state";
const OAUTH_STATE_MAX_AGE = 600; // 10 minutes

export type SessionUser = Pick<
  User,
  "id" | "email" | "name" | "role" | "emailVerifiedAt" | "provider" | "createdAt"
>;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

type RequestMeta = { ip?: string; userAgent?: string };

export async function createSession(
  userId: string,
  remember: boolean,
  meta: RequestMeta = {},
): Promise<void> {
  const token = generateToken(32);
  const days = remember ? env.rememberDays : env.sessionDays;
  const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

  await db.session.create({
    data: {
      userId,
      tokenHash: hashToken(token),
      ipAddress: meta.ip,
      userAgent: meta.userAgent,
      expiresAt,
    },
  });

  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: days * 24 * 60 * 60,
  });
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    await db.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
  jar.delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await db.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: true },
  });

  if (!session || session.expiresAt <= new Date()) {
    if (session) await db.session.delete({ where: { id: session.id } });
    return null;
  }

  const user = session.user;
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    emailVerifiedAt: user.emailVerifiedAt,
    provider: user.provider,
    createdAt: user.createdAt,
  };
}

export async function requireUser(nextPath?: string): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    const next = nextPath ? `?next=${encodeURIComponent(nextPath)}` : "";
    redirect(`/login${next}`);
  }
  return user;
}

export async function requireGuest(nextPath = "/account") {
  const user = await getCurrentUser();
  if (user) redirect(safeNextPath(nextPath));
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    notFound();
  }
  return user;
}

export async function requestMeta(headers: Headers): Promise<RequestMeta> {
  return {
    ip: getClientIp(headers),
    userAgent: headers.get("user-agent")?.slice(0, 400) ?? undefined,
  };
}

// ── Google OAuth ────────────────────────────────────────────

export function googleConfigured(): boolean {
  return Boolean(env.googleClientId && env.googleClientSecret);
}

export async function buildGoogleAuthorizationUrl(redirectPath = "/api/auth/google/callback"): Promise<string> {
  const state = generateToken(24);
  const jar = await cookies();
  jar.set(OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: OAUTH_STATE_MAX_AGE,
  });

  const params = new URLSearchParams({
    client_id: env.googleClientId,
    redirect_uri: `${env.appUrl}${redirectPath}`,
    response_type: "code",
    scope: "openid email profile",
    state,
    access_type: "online",
    prompt: "select_account",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function consumeOAuthState(state: string): Promise<boolean> {
  const jar = await cookies();
  const stored = jar.get(OAUTH_STATE_COOKIE)?.value;
  jar.delete(OAUTH_STATE_COOKIE);
  return Boolean(stored && stored === state);
}

export type GoogleProfile = { id: string; email: string; name: string; picture?: string };

export async function exchangeGoogleCode(code: string): Promise<GoogleProfile> {
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: env.googleClientId,
      client_secret: env.googleClientSecret,
      redirect_uri: `${env.appUrl}/api/auth/google/callback`,
      grant_type: "authorization_code",
    }),
    cache: "no-store",
  });

  if (!tokenRes.ok) {
    const detail = await tokenRes.text().catch(() => "");
    throw new Error(`Google token exchange failed (${tokenRes.status}). ${detail.slice(0, 200)}`);
  }

  const tokens = (await tokenRes.json()) as { access_token?: string; id_token?: string };
  const accessToken = tokens.access_token;
  if (!accessToken) throw new Error("Google did not return an access token.");

  const profileRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (!profileRes.ok) throw new Error("Could not load your Google profile.");
  const profile = (await profileRes.json()) as { sub: string; email: string; name?: string; picture?: string };

  return {
    id: profile.sub,
    email: normalizeEmail(profile.email),
    name: profile.name || profile.email.split("@")[0],
    picture: profile.picture,
  };
}

export async function findOrCreateGoogleUser(profile: GoogleProfile): Promise<User> {
  const existing = await db.user.findUnique({ where: { email: profile.email } });
  if (existing) {
    if (existing.provider !== "google" && !existing.passwordHash) {
      // Same email, a passwordless account — link it.
      return db.user.update({
        where: { id: existing.id },
        data: {
          provider: "google",
          providerAccountId: profile.id,
          emailVerifiedAt: existing.emailVerifiedAt ?? new Date(),
        },
      });
    }
    if (existing.provider === "google") {
      return db.user.update({
        where: { id: existing.id },
        data: { providerAccountId: profile.id, emailVerifiedAt: existing.emailVerifiedAt ?? new Date() },
      });
    }
    // Email already has a password account — keep it, still allow Google sign-in.
    return existing;
  }

  return db.user.create({
    data: {
      email: profile.email,
      name: profile.name,
      provider: "google",
      providerAccountId: profile.id,
      emailVerifiedAt: new Date(),
      profile: { create: {} },
      wishlist: { create: {} },
    },
  });
}
