"use client";

import { useActionState } from "react";
import { createCategoryAction, createSubcategoryAction, type AdminActionState } from "@/app/actions/admin";

const init: AdminActionState = { error: null, success: null };

export function CreateCategoryForm() {
  const [state, action, pending] = useActionState(createCategoryAction, init);
  return (
    <form action={action} className="space-y-3 rounded-2xl border border-ink/8 bg-white p-5">
      <h2 className="text-sm font-semibold text-ink">Add Category</h2>
      {state.error ? <p className="text-xs font-medium text-[#9f2419]">{state.error}</p> : null}
      {state.success ? <p className="text-xs font-medium text-emerald-700">{state.success}</p> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="name" required placeholder="Category name" className="field-input h-10" />
        <input name="slug" placeholder="slug (optional)" className="field-input h-10" />
        <input name="iconName" placeholder="Icon (e.g. Layers, Code2)" className="field-input h-10" />
        <input name="displayOrder" type="number" defaultValue={0} placeholder="Order" className="field-input h-10" />
      </div>
      <input name="description" placeholder="Short description" className="field-input h-10" />
      <button type="submit" disabled={pending} className="h-10 rounded-xl bg-ink px-4 text-sm font-medium text-white hover:bg-ink/88 disabled:opacity-60">
        {pending ? "Creating…" : "Create Category"}
      </button>
    </form>
  );
}

export function CreateSubcategoryForm({ categories }: { categories: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState(createSubcategoryAction, init);
  return (
    <form action={action} className="space-y-3 rounded-2xl border border-ink/8 bg-white p-5">
      <h2 className="text-sm font-semibold text-ink">Add Subcategory</h2>
      {state.error ? <p className="text-xs font-medium text-[#9f2419]">{state.error}</p> : null}
      {state.success ? <p className="text-xs font-medium text-emerald-700">{state.success}</p> : null}
      <select name="categoryId" required className="field-input h-10">
        {categories.map((cat) => (
          <option key={cat.id} value={cat.id}>{cat.name}</option>
        ))}
      </select>
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="name" required placeholder="Subcategory name" className="field-input h-10" />
        <input name="slug" placeholder="slug (optional)" className="field-input h-10" />
      </div>
      <button type="submit" disabled={pending} className="h-10 rounded-xl bg-ink px-4 text-sm font-medium text-white hover:bg-ink/88 disabled:opacity-60">
        {pending ? "Adding…" : "Add Subcategory"}
      </button>
    </form>
  );
}
