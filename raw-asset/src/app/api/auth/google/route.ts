import { NextRequest, NextResponse } from "next/server";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { googleConfigured, buildGoogleAuthorizationUrl } from "@/lib/auth";
import { safeNextPath } from "@/lib/security";

export async function GET(request: NextRequest) {
  if (!googleConfigured()) {
    redirect("/login?error=google_not_configured");
  }

  const next = safeNextPath(request.nextUrl.searchParams.get("next") ?? "/account");
  const url = await buildGoogleAuthorizationUrl();

  const jar = await cookies();
  jar.set("ra_oauth_next", next, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });

  return NextResponse.redirect(url);
}
