"use client";

import { useActionState, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Input";
import { PasswordInput, PasswordStrength } from "@/components/auth/PasswordInput";
import { useToast } from "@/components/ui/Toast";
import { changePasswordAction, type AuthActionState } from "@/app/actions/auth";

export function PasswordForm() {
  const [state, formAction, pending] = useActionState<AuthActionState, FormData>(
    changePasswordAction,
    {},
  );
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const toast = useToast();

  useEffect(() => {
    if (state.error) toast.push({ title: "Password not changed", description: state.error, variant: "error" });
  }, [state.error, toast]);

  const mismatch = confirm.length > 0 && confirm !== password;

  return (
    <form action={formAction} className="space-y-4">
      <Field label="Current password" htmlFor="current-password" error={state.error}>
        <PasswordInput id="current-password" name="currentPassword" autoComplete="current-password" placeholder="Current password" />
      </Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="New password" htmlFor="new-password" hint="8+ chars, upper, lower, number">
          <PasswordInput id="new-password" name="newPassword" autoComplete="new-password" minLength={8} placeholder="New password" onValueChange={setPassword} />
          <PasswordStrength value={password} />
        </Field>
        <Field label="Confirm new password" htmlFor="confirm-password" error={mismatch ? "Passwords do not match." : undefined}>
          <PasswordInput id="confirm-password" name="confirmPassword" autoComplete="new-password" minLength={8} placeholder="Repeat new password" onValueChange={setConfirm} />
        </Field>
      </div>
      <Button type="submit" loading={pending} disabled={mismatch}>
        Change password
      </Button>
      <p className="text-[11px] leading-relaxed text-ink/45">
        For your security, changing the password signs you out of every device. You&apos;ll need to sign
        in again with the new password.
      </p>
    </form>
  );
}
