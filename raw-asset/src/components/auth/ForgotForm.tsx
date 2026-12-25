"use client";

import { useActionState } from "react";
import { CheckCircle2, Link2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import { forgotPasswordAction, type AuthActionState } from "@/app/actions/auth";

export function ForgotForm() {
  const [state, formAction, pending] = useActionState<AuthActionState, FormData>(
    forgotPasswordAction,
    {},
  );

  if (state.success) {
    return (
      <div className="rounded-2xl border border-[#cfe6d8] bg-[#f1f8f4] p-4 text-sm leading-relaxed text-[#1c6b3c]">
        <p className="flex items-start gap-2">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          {state.success}
        </p>
        {state.sandboxResetUrl ? (
          <div className="mt-3 rounded-xl border border-[#cfe6d8] bg-white p-3 text-ink/70">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/45">
              Sandbox email preview
            </p>
            <a
              href={state.sandboxResetUrl}
              className="mt-1.5 inline-flex items-center gap-1.5 text-[13px] font-medium text-ink underline-offset-2 hover:underline"
            >
              <Link2 className="h-3.5 w-3.5" /> Open the password reset link
            </a>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <Field label="Email address" htmlFor="forgot-email" error={state.error}>
        <Input id="forgot-email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
      </Field>
      <p className="text-xs leading-relaxed text-ink/45">
        Enter the email you used to create your account. We&apos;ll send a secure link valid for 30 minutes.
      </p>
      <Button type="submit" size="lg" loading={pending} className="w-full">
        Send reset link
      </Button>
    </form>
  );
}
