import { redirect } from "next/navigation";
import { AuthShell, AuthFooter } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { InfoFlash } from "@/components/ui/Toast";
import { getCurrentUser, googleConfigured } from "@/lib/auth";
import { safeNextPath } from "@/lib/security";

type SearchParams = Promise<{
  next?: string;
  error?: string;
  reset?: string;
  password?: string;
  deleted?: string;
}>;

export const metadata = {
  title: "Sign in",
  description: "Sign in to your Raw Asset account to access purchases, wishlist and downloads.",
  robots: { index: false, follow: false },
};

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const user = await getCurrentUser();
  if (user) redirect(safeNextPath(sp.next ?? "/account"));

  const next = safeNextPath(sp.next ?? "/account");

  return (
    <AuthShell
      title="Welcome back"
      description="Sign in to access your purchases, wishlist and downloads."
      footer={<AuthFooter text="New to Raw Asset?" href="/register" label="Create an account" />}
    >
      {sp.reset === "success" ? (
        <InfoFlash message="Your password has been reset. Sign in with your new password." />
      ) : null}
      {sp.password === "changed" ? (
        <InfoFlash message="Your password changed. Sign in again to continue." />
      ) : null}
      {sp.deleted === "1" ? (
        <InfoFlash message="Your account deletion request was received. We’ll follow up by email." />
      ) : null}
      {sp.error === "google_not_configured" ? (
        <InfoFlash tone="error" message="Google Sign-In isn’t configured on this deployment. Use email and password instead." />
      ) : null}
      <LoginForm next={next} demo="demo@rawasset.com" googleEnabled={googleConfigured()} />
    </AuthShell>
  );
}
