import { NextRequest } from "next/server";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import {
  consumeOAuthState,
  createSession,
  exchangeGoogleCode,
  findOrCreateGoogleUser,
  requestMeta,
} from "@/lib/auth";
import { safeNextPath } from "@/lib/security";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state") ?? "";

  const validState = await consumeOAuthState(state);
  if (!code || !validState) {
    redirect("/login?error=google_state");
  }

  try {
    const profile = await exchangeGoogleCode(code!);
    const user = await findOrCreateGoogleUser(profile);
    const meta = await requestMeta(request.headers);
    await createSession(user.id, true, meta);

    const jar = await cookies();
    const next = safeNextPath(jar.get("ra_oauth_next")?.value ?? "/account");
    jar.delete("ra_oauth_next");

    redirect(user.emailVerifiedAt ? next : `/verify-email?next=${encodeURIComponent(next)}`);
  } catch (error) {
    console.error("Google sign-in failed:", error);
    redirect("/login?error=google");
  }
}
