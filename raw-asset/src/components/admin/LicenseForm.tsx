"use client";

import { useActionState } from "react";
import { updateLicenseAction, type AdminActionState } from "@/app/actions/admin";

const init: AdminActionState = { error: null, success: null };

export function LicenseEditorCard({
  license,
}: {
  license: {
    id: string;
    code: string;
    name: string;
    shortName: string;
    description: string;
    commercialUse: boolean;
    resaleAllowed: boolean;
  };
}) {
  const [state, action, pending] = useActionState(updateLicenseAction, init);

  return (
    <form action={action} className="space-y-4 rounded-2xl border border-ink/8 bg-white p-5">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-ink px-3 py-1 text-[11px] font-semibold text-white">
          {license.code}
        </span>
        {state.success ? <span className="text-xs font-medium text-emerald-700">{state.success}</span> : null}
        {state.error ? <span className="text-xs font-medium text-[#9f2419]">{state.error}</span> : null}
      </div>
      <input type="hidden" name="id" value={license.id} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-ink/55">Full Name</label>
          <input name="name" defaultValue={license.name} required className="field-input h-10" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-ink/55">Short Name</label>
          <input name="shortName" defaultValue={license.shortName} required className="field-input h-10" />
        </div>
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold text-ink/55">Terms Description</label>
        <textarea name="description" rows={3} defaultValue={license.description} className="field-input h-auto py-2.5" />
      </div>
      <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-ink/75">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="commercialUse" defaultChecked={license.commercialUse} className="h-4 w-4 accent-ink" />
          Commercial Use Allowed
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="resaleAllowed" defaultChecked={license.resaleAllowed} className="h-4 w-4 accent-ink" />
          Resale Allowed
        </label>
      </div>
      <button type="submit" disabled={pending} className="h-9 rounded-xl bg-ink px-4 text-xs font-semibold text-white hover:bg-ink/88 disabled:opacity-60">
        {pending ? "Saving…" : "Save License"}
      </button>
    </form>
  );
}
