"use client";

import { useActionState } from "react";
import { ShieldCheck, Lock, ArrowRight } from "lucide-react";
import { masterLoginAction, type AdminActionState } from "@/app/actions/admin";

const initialState: AdminActionState = { error: null };

export function MasterLoginForm() {
  const [state, action, pending] = useActionState(masterLoginAction, initialState);

  return (
    <form action={action} className="space-y-4">
      {state.error ? (
        <div
          role="alert"
          className="rounded-xl border border-[#f2c6c2] bg-[#fdf4f3] px-4 py-3 text-sm font-medium text-[#9f2419]"
        >
          {state.error}
        </div>
      ) : null}

      <div>
        <label htmlFor="master-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-ink/55">
          Administrator Email
        </label>
        <input
          id="master-email"
          name="email"
          type="email"
          required
          autoComplete="username"
          placeholder="admin@rawasset.com"
          className="field-input h-12"
        />
      </div>

      <div>
        <label htmlFor="master-password" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-ink/55">
          Password
        </label>
        <input
          id="master-password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          placeholder="Enter administrator password"
          className="field-input h-12"
        />
      </div>

      <label className="flex items-center gap-2 text-xs text-ink/60">
        <input type="checkbox" name="remember" className="h-4 w-4 rounded border-ink/20 accent-ink" />
        Keep me signed in on this device (30 days)
      </label>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-ink px-5 text-sm font-semibold text-white transition-colors hover:bg-ink/88 disabled:opacity-60"
      >
        <Lock className="h-4 w-4" />
        {pending ? "Verifying credentials…" : "Enter Control Panel"}
        <ArrowRight className="h-4 w-4" />
      </button>

      <p className="flex items-center justify-center gap-1.5 pt-2 text-[11px] text-ink/45">
        <ShieldCheck className="h-3.5 w-3.5" /> Protected master gateway · Rate limited & audited
      </p>
    </form>
  );
}
