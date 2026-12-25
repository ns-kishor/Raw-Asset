"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import { resendCodeAction, verifyEmailAction, type AuthActionState } from "@/app/actions/auth";

export function VerifyForm({
  email,
  next,
  sandboxCode,
  pendingEmail,
}: {
  email: string;
  next: string;
  sandboxCode: string | null;
  pendingEmail: boolean;
}) {
  const [verifyState, verifyAction, pending] = useActionState<AuthActionState, FormData>(
    verifyEmailAction,
    {},
  );
  const [resendState, resendAction, resending] = useActionState<AuthActionState, FormData>(
    resendCodeAction,
    {},
  );

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-ink/8 bg-chalk p-4">
        <p className="text-sm text-ink/70">
          {pendingEmail ? (
            <>
              We sent a 6-digit code to <span className="font-semibold text-ink">{email}</span> to confirm your new email address.
            </>
          ) : (
            <>
              We sent a 6-digit code to <span className="font-semibold text-ink">{email}</span>.
            </>
          )}
        </p>
        <p className="mt-1 text-xs text-ink/45">The code expires in 15 minutes.</p>
        {sandboxCode ? (
          <div className="mt-3 rounded-xl border border-ink/10 bg-white p-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/45">
              Sandbox email preview
            </p>
            <p className="mt-1 font-mono text-xl font-semibold tracking-[0.3em] text-ink">{sandboxCode}</p>
            <p className="mt-1 text-[11px] text-ink/40">
              Email delivery runs in console mode here. In production the code arrives by email.
            </p>
          </div>
        ) : null}
        {resendState.sandboxCode ? (
          <div className="mt-3 rounded-xl border border-ink/10 bg-white p-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/45">
              New code (sandbox)
            </p>
            <p className="mt-1 font-mono text-xl font-semibold tracking-[0.3em] text-ink">{resendState.sandboxCode}</p>
          </div>
        ) : null}
      </div>

      <form action={verifyAction} className="space-y-4">
        <input type="hidden" name="next" value={next} />
        <Field label="Verification code" htmlFor="verify-code" error={verifyState.error}>
          <Input
            id="verify-code"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="\d{6}"
            maxLength={6}
            required
            placeholder="000000"
            className="h-14 text-center font-mono text-xl font-semibold tracking-[0.4em]"
          />
        </Field>
        <Button type="submit" size="lg" loading={pending} className="w-full">
          Verify email
        </Button>
      </form>

      <form action={resendAction} className="text-center">
        <input type="hidden" name="email" value={email} />
        <button
          type="submit"
          disabled={resending}
          className="text-xs font-medium text-ink/55 underline-offset-2 transition-colors hover:text-ink hover:underline disabled:opacity-50"
        >
          {resending ? "Sending…" : "Didn’t get the code? Resend"}
        </button>
        {resendState.success ? <p className="mt-2 text-xs text-[#1c6b3c]">{resendState.success}</p> : null}
        {resendState.error ? <p className="mt-2 text-xs text-[#b42318]">{resendState.error}</p> : null}
      </form>
    </div>
  );
}
