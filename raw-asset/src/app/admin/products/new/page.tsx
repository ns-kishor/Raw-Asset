import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { createProductAction } from "@/app/actions/admin";
import { ProductEditorForm } from "@/components/admin/ProductEditorForm";

export default async function AdminNewProductPage() {
  await requireAdmin();

  const categories = await db.category.findMany({
    orderBy: { displayOrder: "asc" },
    include: { subcategories: { orderBy: { displayOrder: "asc" } } },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.02em]">Add New Product</h1>
        <p className="mt-1 text-sm text-ink/55">Publish a new digital asset directly into the live Supabase catalog.</p>
      </div>
      <ProductEditorForm action={createProductAction} categories={categories} submitLabel="Create Product" />
    </div>
  );
}
