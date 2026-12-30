"use client";

import { useActionState } from "react";
import { Save } from "lucide-react";
import { saveSettingsAction, type AdminActionState } from "@/app/actions/admin";

const init: AdminActionState = { error: null, success: null };

export function SettingsForm({ values }: { values: Record<string, string> }) {
  const [state, action, pending] = useActionState(saveSettingsAction, init);

  return (
    <form action={action} className="space-y-5 rounded-2xl border border-ink/8 bg-white p-6">
      {state.error ? (
        <div role="alert" className="rounded-xl border border-[#f2c6c2] bg-[#fdf4f3] px-4 py-3 text-sm font-medium text-[#9f2419]">
          {state.error}
        </div>
      ) : null}
      {state.success ? (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          {state.success}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink/60">Site Name</label>
          <input name="site_name" defaultValue={values.site_name ?? "Raw Asset"} className="field-input h-11" />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink/60">Support Email</label>
          <input name="support_email" type="email" defaultValue={values.support_email ?? ""} className="field-input h-11" placeholder="support@rawasset.com" />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink/60">Currency</label>
          <input name="currency" defaultValue={values.currency ?? "USD"} className="field-input h-11" />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink/60">Hero CTA Label</label>
          <input name="hero_cta_text" defaultValue={values.hero_cta_text ?? "View product"} className="field-input h-11" />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-ink/60">Top Announcement Bar Text</label>
        <input
          name="announcement"
          defaultValue={values.announcement ?? "Instant delivery · Lifetime updates · Secure checkout"}
          className="field-input h-11"
          placeholder="Leave blank to hide announcement bar"
        />
        <p className="mt-1 text-[11px] text-ink/45">Updates the live announcement banner at the top of every page immediately.</p>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-ink/60">Internal Admin Note / Maintenance Message</label>
        <textarea name="maintenance_note" rows={3} defaultValue={values.maintenance_note ?? ""} className="field-input h-auto py-3" placeholder="Optional operational note" />
      </div>

      <button type="submit" disabled={pending} className="inline-flex h-11 items-center gap-2 rounded-xl bg-ink px-6 text-sm font-semibold text-white hover:bg-ink/88 disabled:opacity-60">
        <Save className="h-4 w-4" />
        {pending ? "Saving…" : "Save Site Settings"}
      </button>
    </form>
  );
}
