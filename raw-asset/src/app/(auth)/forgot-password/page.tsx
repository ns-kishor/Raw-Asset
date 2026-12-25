import { AuthShell, AuthFooter } from "@/components/auth/AuthShell";
import { ForgotForm } from "@/components/auth/ForgotForm";

export const metadata = {
  title: "Forgot password",
  description: "Request a secure password reset link for your Raw Asset account.",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Reset your password"
      description="Enter your email and we’ll send you a secure link to choose a new password."
      footer={<AuthFooter text="Remembered it?" href="/login" label="Back to sign in" />}
    >
      <ForgotForm />
    </AuthShell>
  );
}
