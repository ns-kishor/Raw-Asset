"use client";

import { useActionState } from "react";
import { createCollectionAction, type AdminActionState } from "@/app/actions/admin";

const init: AdminActionState = { error: null, success: null };

export function CreateCollectionForm() {
  const [state, action, pending] = useActionState(createCollectionAction, init);
  return (
    <form action={action} className="space-y-3 rounded-2xl border border-ink/8 bg-white p-5">
      <h2 className="text-sm font-semibold text-ink">Create Collection</h2>
      {state.error ? <p className="text-xs font-medium text-[#9f2419]">{state.error}</p> : null}
      {state.success ? <p className="text-xs font-medium text-emerald-700">{state.success}</p> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="name" required placeholder="Collection name" className="field-input h-10" />
        <input name="slug" placeholder="slug (optional)" className="field-input h-10" />
        <input name="coverUrl" placeholder="/collections/starter-kit.svg" className="field-input h-10" />
        <select name="status" defaultValue="PUBLISHED" className="field-input h-10">
          <option value="PUBLISHED">PUBLISHED</option>
          <option value="DRAFT">DRAFT</option>
        </select>
      </div>
      <textarea name="description" required rows={2} placeholder="Describe this curated set…" className="field-input h-auto py-2.5" />
      <button type="submit" disabled={pending} className="h-10 rounded-xl bg-ink px-4 text-sm font-medium text-white hover:bg-ink/88 disabled:opacity-60">
        {pending ? "Creating…" : "Create Collection"}
      </button>
    </form>
  );
}
