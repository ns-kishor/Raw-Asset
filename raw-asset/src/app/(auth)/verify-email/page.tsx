import { redirect } from "next/navigation";
import Link from "next/link";
import { AuthShell } from "@/components/auth/AuthShell";
import { VerifyForm } from "@/components/auth/VerifyForm";
import { Button } from "@/components/ui/Button";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { env } from "@/lib/env";
import { safeNextPath } from "@/lib/security";

type SearchParams = Promise<{ email?: string; code?: string; next?: string }>;

export const metadata = {
  title: "Verify your email",
  description: "Confirm your email address to activate your Raw Asset account.",
  robots: { index: false, follow: false },
};

export default async function VerifyEmailPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const user = await getCurrentUser();
  const next = safeNextPath(sp.next ?? "/account");

  if (!user) {
    const returnTo = `/verify-email?next=${encodeURIComponent(next)}${sp.email ? `&email=${encodeURIComponent(sp.email)}` : ""}${sp.code ? `&code=${sp.code}` : ""}`;
    return (
      <AuthShell
        title="Check your inbox"
        description="Sign in to enter the verification code we sent you."
        footer={<Link href="/login" className="text-sm font-medium text-ink underline-offset-2 hover:underline">Back to sign in</Link>}
      >
        <div className="rounded-2xl border border-ink/8 bg-chalk p-5">
          <p className="text-sm leading-relaxed text-ink/60">
            You need to be signed in to verify an email address. Sign in and we&apos;ll bring you
            straight back here.
          </p>
          <Button href={`/login?next=${encodeURIComponent(returnTo)}`} className="mt-4">
            Sign in to continue
          </Button>
        </div>
      </AuthShell>
    );
  }

  const fresh = await db.user.findUnique({ where: { id: user.id } });
  if (!fresh) redirect("/login");

  if (fresh.emailVerifiedAt && !fresh.pendingEmail) {
    redirect(next);
  }

  const sandbox = env.emailProvider === "console" && !env.isProduction;
  const targetEmail = fresh.pendingEmail ?? fresh.email;
  const sandboxCode = sandbox ? sp.code ?? null : null;

  return (
    <AuthShell
      title="Check your inbox"
      description={fresh.pendingEmail ? "Confirm your new email address to finish the change." : "Enter the 6-digit code we sent to your email."}
      footer={
        <Link href="/login" className="text-sm font-medium text-ink/55 underline-offset-2 hover:text-ink hover:underline">
          Back to sign in
        </Link>
      }
    >
      <VerifyForm email={targetEmail} next={next} sandboxCode={sandboxCode} pendingEmail={Boolean(fresh.pendingEmail)} />
    </AuthShell>
  );
}
