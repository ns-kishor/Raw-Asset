"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Input";
import { PasswordInput, PasswordStrength } from "@/components/auth/PasswordInput";
import { resetPasswordAction, type AuthActionState } from "@/app/actions/auth";
import { useState } from "react";

export function ResetForm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState<AuthActionState, FormData>(
    resetPasswordAction,
    {},
  );
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const mismatch = confirm.length > 0 && confirm !== password;

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <Field label="New password" htmlFor="reset-password" hint="8+ characters with upper, lower and a number" error={state.error}>
        <PasswordInput id="reset-password" name="password" autoComplete="new-password" minLength={8} placeholder="Create a new password" onValueChange={setPassword} />
        <PasswordStrength value={password} />
      </Field>
      <Field label="Confirm new password" htmlFor="reset-confirm" error={mismatch ? "Passwords do not match." : undefined}>
        <PasswordInput id="reset-confirm" name="confirmPassword" autoComplete="new-password" minLength={8} placeholder="Repeat your new password" onValueChange={setConfirm} />
      </Field>
      <Button type="submit" size="lg" loading={pending} className="w-full">
        Set new password
      </Button>
    </form>
  );
}
