"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { loginAction, type AuthActionState } from "@/app/actions/auth";

export function LoginForm({ next, demo, googleEnabled }: { next: string; demo: string | null; googleEnabled: boolean }) {
  const [state, formAction, pending] = useActionState<AuthActionState, FormData>(loginAction, {});
  const google = googleEnabled;

  return (
    <div>
      <form action={formAction} className="space-y-4">
        <input type="hidden" name="next" value={next} />
        <Field label="Email address" htmlFor="login-email" error={state.error}>
          <Input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@example.com"
          />
        </Field>
        <Field label="Password" htmlFor="login-password">
          <PasswordInput id="login-password" name="password" autoComplete="current-password" placeholder="Your password" />
        </Field>
        <div className="flex items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-[13px] text-ink/65">
            <input type="checkbox" name="remember" defaultChecked className="h-4 w-4 rounded border-ink/25 accent-ink" />
            Remember me
          </label>
          <Link href="/forgot-password" className="text-[13px] font-medium text-ink/65 underline-offset-2 hover:text-ink hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" size="lg" loading={pending} className="w-full">
          Sign in
        </Button>
      </form>

      {google ? (
        <div className="mt-4">
          <div className="relative my-5 text-center">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-ink/8" /></div>
            <span className="relative bg-white px-3 text-[11px] uppercase tracking-[0.12em] text-ink/40">or</span>
          </div>
          <Link
            href="/api/auth/google"
            className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-xl border border-ink/15 bg-white text-sm font-medium text-ink transition-colors hover:border-ink/25 hover:bg-chalk"
          >
            <GoogleGlyph /> Continue with Google
          </Link>
        </div>
      ) : null}

      {demo ? (
        <div className="mt-6 rounded-xl border border-ink/8 bg-chalk p-3.5 text-[12.5px] leading-relaxed text-ink/60">
          <span className="font-medium text-ink/75">Demo account</span> — email{" "}
          <code className="rounded bg-white px-1 py-0.5 text-[11.5px]">{demo}</code> · password{" "}
          <code className="rounded bg-white px-1 py-0.5 text-[11.5px]">Demo@1234</code>
        </div>
      ) : null}
    </div>
  );
}

function GoogleGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}
