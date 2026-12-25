import Link from "next/link";
import { AuthShell, AuthFooter } from "@/components/auth/AuthShell";
import { ResetForm } from "@/components/auth/ResetForm";
import { Button } from "@/components/ui/Button";

type SearchParams = Promise<{ token?: string }>;

export const metadata = {
  title: "Set a new password",
  description: "Choose a new password for your Raw Asset account.",
  robots: { index: false, follow: false },
};

export default async function ResetPasswordPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const token = sp.token?.trim() ?? "";

  return (
    <AuthShell
      title="Choose a new password"
      description="Use at least 8 characters with an uppercase letter, a lowercase letter and a number."
      footer={
        <div className="space-y-3">
          <AuthFooter text="Remembered your password?" href="/login" label="Back to sign in" />
          <Link href="/forgot-password" className="block text-sm text-ink/55 underline-offset-2 hover:text-ink hover:underline">
            Request another reset link
          </Link>
        </div>
      }
    >
      {token ? (
        <ResetForm token={token} />
      ) : (
        <div className="rounded-2xl border border-ink/8 bg-chalk p-5">
          <p className="text-sm leading-relaxed text-ink/60">
            This reset link is missing its token. Request a fresh link and try again.
          </p>
          <Button href="/forgot-password" className="mt-4">
            Request a reset link
          </Button>
        </div>
      )}
    </AuthShell>
  );
}
