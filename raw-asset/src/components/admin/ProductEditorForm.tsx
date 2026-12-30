"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Save, ArrowLeft } from "lucide-react";
import type { AdminActionState } from "@/app/actions/admin";

type CategoryOption = {
  id: string;
  name: string;
  subcategories: { id: string; name: string }[];
};

export type ProductFormValues = {
  name?: string;
  slug?: string;
  tagline?: string;
  description?: string;
  categoryId?: string;
  subcategoryId?: string;
  status?: string;
  productType?: string;
  price?: string;
  originalPrice?: string;
  formats?: string;
  software?: string;
  requirements?: string;
  versionLabel?: string;
  isFeatured?: boolean;
  imageUrl?: string;
  features?: string;
  included?: string;
};

const initialState: AdminActionState = { error: null, success: null };

export function ProductEditorForm({
  action,
  categories,
  initialValues = {},
  submitLabel = "Save Product",
}: {
  action: (prev: AdminActionState, formData: FormData) => Promise<AdminActionState>;
  categories: CategoryOption[];
  initialValues?: ProductFormValues;
  submitLabel?: string;
}) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const [categoryId, setCategoryId] = useState(
    initialValues.categoryId ?? categories[0]?.id ?? "",
  );
  const activeCat = categories.find((c) => c.id === categoryId);

  return (
    <form action={formAction} className="space-y-6">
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

      <div className="grid gap-5 rounded-2xl border border-ink/8 bg-white p-5 sm:grid-cols-2 sm:p-6">
        <div className="sm:col-span-2">
          <h3 className="text-sm font-semibold text-ink">Basic Details</h3>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink/60">Product Name *</label>
          <input name="name" required defaultValue={initialValues.name} className="field-input h-11" placeholder="e.g. Minimal SaaS UI Kit" />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink/60">Slug (auto if blank)</label>
          <input name="slug" defaultValue={initialValues.slug} className="field-input h-11" placeholder="minimal-saas-ui-kit" />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold text-ink/60">Tagline</label>
          <input name="tagline" defaultValue={initialValues.tagline} className="field-input h-11" placeholder="Short one-line pitch shown under title" />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold text-ink/60">Description *</label>
          <textarea
            name="description"
            required
            rows={4}
            defaultValue={initialValues.description}
            className="field-input h-auto py-3"
            placeholder="Full product description…"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink/60">Category *</label>
          <select
            name="categoryId"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="field-input h-11"
            required
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink/60">Subcategory</label>
          <select
            name="subcategoryId"
            defaultValue={initialValues.subcategoryId ?? ""}
            className="field-input h-11"
          >
            <option value="">None</option>
            {activeCat?.subcategories.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink/60">Status</label>
          <select name="status" defaultValue={initialValues.status ?? "PUBLISHED"} className="field-input h-11">
            <option value="PUBLISHED">PUBLISHED</option>
            <option value="DRAFT">DRAFT</option>
            <option value="UNPUBLISHED">UNPUBLISHED</option>
            <option value="ARCHIVED">ARCHIVED</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink/60">Product Type</label>
          <input name="productType" defaultValue={initialValues.productType ?? "TEMPLATE"} className="field-input h-11" placeholder="TEMPLATE, UI_KIT, CODE, FONT…" />
        </div>
      </div>

      <div className="grid gap-5 rounded-2xl border border-ink/8 bg-white p-5 sm:grid-cols-2 sm:p-6">
        <div className="sm:col-span-2">
          <h3 className="text-sm font-semibold text-ink">Pricing, Media & Specs</h3>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink/60">Price (USD) *</label>
          <input name="price" type="number" step="0.01" min="0" required defaultValue={initialValues.price ?? "29.00"} className="field-input h-11" />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink/60">Original Price (USD, optional)</label>
          <input name="originalPrice" type="number" step="0.01" min="0" defaultValue={initialValues.originalPrice ?? ""} className="field-input h-11" placeholder="49.00" />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold text-ink/60">Primary Image URL</label>
          <input name="imageUrl" defaultValue={initialValues.imageUrl ?? "/products/aurora-saas-dashboard-ui-kit.svg"} className="field-input h-11" placeholder="/products/..." />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink/60">Formats (comma-separated)</label>
          <input name="formats" defaultValue={initialValues.formats} className="field-input h-11" placeholder="FIG, ZIP, PDF" />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink/60">Software</label>
          <input name="software" defaultValue={initialValues.software} className="field-input h-11" placeholder="Figma, React, Next.js" />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink/60">Version Label</label>
          <input name="versionLabel" defaultValue={initialValues.versionLabel ?? "1.0"} className="field-input h-11" />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink/60">Requirements</label>
          <input name="requirements" defaultValue={initialValues.requirements} className="field-input h-11" placeholder="Node 20+, Figma desktop" />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink/60">Features (one per line)</label>
          <textarea name="features" rows={4} defaultValue={initialValues.features} className="field-input h-auto py-3" placeholder="120+ components&#10;Auto-layout ready" />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink/60">Included Files (one per line)</label>
          <textarea name="included" rows={4} defaultValue={initialValues.included} className="field-input h-auto py-3" placeholder="Figma source file&#10;Documentation PDF" />
        </div>

        <label className="flex items-center gap-2.5 text-sm font-medium text-ink sm:col-span-2">
          <input type="checkbox" name="isFeatured" defaultChecked={initialValues.isFeatured} className="h-4 w-4 rounded border-ink/25 accent-ink" />
          Mark as Featured product on storefront
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/products" className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-ink/12 bg-white px-4 text-sm font-medium text-ink/75 hover:bg-chalk hover:text-ink">
          <ArrowLeft className="h-4 w-4" /> Back to products
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-ink px-6 text-sm font-semibold text-white transition-colors hover:bg-ink/88 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {pending ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
