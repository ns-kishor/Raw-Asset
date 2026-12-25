"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import {
  cancelEmailChangeAction,
  requestEmailChangeAction,
  verifyEmailAction,
  type AuthActionState,
} from "@/app/actions/auth";

export function EmailChangeCard({
  currentEmail,
  pendingEmail,
}: {
  currentEmail: string;
  pendingEmail: string | null;
}) {
  const [state, formAction, pending] = useActionState<AuthActionState, FormData>(
    requestEmailChangeAction,
    {},
  );
  const [verifyState, verifyAction, verifying] = useActionState<AuthActionState, FormData>(
    verifyEmailAction,
    {},
  );
  const [, cancelAction, cancelling] = useActionState<AuthActionState, FormData>(
    async () => cancelEmailChangeAction(),
    {},
  );
  const toast = useToast();
  const router = useRouter();
  const activePending = state.pendingEmail ?? pendingEmail;
  const sandboxCode = state.sandboxCode;

  useEffect(() => {
    if (state.success) toast.push({ title: "Verification sent", description: state.success });
    if (state.error) toast.push({ title: "Could not change email", description: state.error, variant: "error" });
  }, [state.success, state.error, toast]);

  if (activePending) {
    return (
      <div className="rounded-2xl border border-ink/8 bg-white p-4 sm:p-5">
        <h3 className="text-sm font-semibold">Verify your new email</h3>
        <p className="mt-1 text-xs leading-relaxed text-ink/55">
          We sent a 6-digit code to <span className="font-medium text-ink">{activePending}</span>.
          Enter it below to finish the change.
        </p>
        {sandboxCode ? (
          <p className="mt-2 rounded-xl border border-ink/10 bg-chalk p-2 font-mono text-lg font-semibold tracking-[0.25em]">
            {sandboxCode}
          </p>
        ) : null}
        <form action={verifyAction} className="mt-3 flex flex-wrap gap-2">
          <input type="hidden" name="next" value="/account/settings" />
          <Field htmlFor="email-change-code" className="w-full sm:w-44">
            <Input
              id="email-change-code"
              name="code"
              inputMode="numeric"
              maxLength={6}
              required
              placeholder="6-digit code"
              className="h-10 text-center font-mono tracking-[0.25em]"
            />
          </Field>
          <Button type="submit" loading={verifying} className="h-10">Verify</Button>
        </form>
        {verifyState.error ? <p className="mt-2 text-xs text-[#b42318]">{verifyState.error}</p> : null}
        <form
          action={async (formData: FormData) => {
            await cancelAction(formData);
            router.refresh();
            toast.push({ title: "Email change cancelled" });
          }}
          className="mt-2"
        >
          <button type="submit" disabled={cancelling} className="text-[11px] text-ink/45 underline-offset-2 hover:text-ink hover:underline">
            Cancel email change
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-ink/8 bg-white p-4 sm:p-5">
      <h3 className="text-sm font-semibold">Email address</h3>
      <p className="mt-0.5 text-xs text-ink/55">
        Current: <span className="font-medium text-ink/75">{currentEmail}</span>
      </p>
      <form action={formAction} className="mt-3 flex flex-wrap items-end gap-2">
        <Field htmlFor="new-email" label="New email address" className="w-full sm:w-72">
          <Input id="new-email" name="email" type="email" required placeholder="you@newdomain.com" />
        </Field>
        <Button type="submit" loading={pending} className="h-11">
          Send verification
        </Button>
      </form>
      {state.error ? <p className="mt-2 text-xs text-[#b42318]">{state.error}</p> : null}
      {state.success ? (
        <div className="mt-3 rounded-xl border border-[#cfe6d8] bg-[#f1f8f4] p-3 text-xs leading-relaxed text-[#1c6b3c]">
          {state.success}
          {state.sandboxCode ? (
            <>
              <br />
              Sandbox code: <span className="font-mono font-semibold tracking-[0.2em]">{state.sandboxCode}</span>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
