"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import { PasswordInput, PasswordStrength } from "@/components/auth/PasswordInput";
import { registerAction, type AuthActionState } from "@/app/actions/auth";

export function RegisterForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState<AuthActionState, FormData>(registerAction, {});
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const mismatch = confirm.length > 0 && confirm !== password;

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <Field label="Full name" htmlFor="register-name" error={state.error}>
        <Input id="register-name" name="name" autoComplete="name" required minLength={2} maxLength={80} placeholder="Alex Rivera" />
      </Field>
      <Field label="Email address" htmlFor="register-email">
        <Input id="register-email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
      </Field>
      <Field label="Password" htmlFor="register-password" hint="8+ characters with upper, lower and a number">
        <PasswordInput id="register-password" name="password" autoComplete="new-password" minLength={8} placeholder="Create a password" onValueChange={setPassword} />
        <PasswordStrength value={password} />
      </Field>
      <Field
        label="Confirm password"
        htmlFor="register-confirm"
        error={mismatch ? "Passwords do not match." : undefined}
      >
        <PasswordInput id="register-confirm" name="confirmPassword" autoComplete="new-password" minLength={8} placeholder="Repeat your password" onValueChange={setConfirm} />
      </Field>
      <p className="-mt-1 text-xs leading-relaxed text-ink/45">
        By creating an account you agree to our{" "}
        <Link href="/terms" className="underline underline-offset-2 hover:text-ink">Terms</Link> and{" "}
        <Link href="/privacy" className="underline underline-offset-2 hover:text-ink">Privacy Policy</Link>.
      </p>
      <label className="flex items-start gap-2.5 text-[13px] leading-relaxed text-ink/65">
        <input type="checkbox" name="acceptTerms" required className="mt-0.5 h-4.5 w-4.5 rounded border-ink/25 accent-ink" />
        <span>I agree to the Terms &amp; Conditions and Privacy Policy.</span>
      </label>
      <Button type="submit" size="lg" loading={pending} className="w-full">
        Create account
      </Button>
    </form>
  );
}
