import { Trash2, Eye, EyeOff } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import {
  deleteCategoryAction,
  deleteSubcategoryAction,
  toggleCategoryActiveAction,
} from "@/app/actions/admin";
import { CreateCategoryForm, CreateSubcategoryForm } from "@/components/admin/CategoryForms";

export default async function AdminCategoriesPage() {
  await requireAdmin();

  const categories = await db.category.findMany({
    orderBy: { displayOrder: "asc" },
    include: {
      subcategories: { orderBy: { displayOrder: "asc" } },
      _count: { select: { products: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.02em]">Categories & Subcategories</h1>
        <p className="mt-1 text-sm text-ink/55">Organize your catalog taxonomy and visibility.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <CreateCategoryForm />
        <CreateSubcategoryForm categories={categories.map((c) => ({ id: c.id, name: c.name }))} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {categories.map((cat) => (
          <div key={cat.id} className="rounded-2xl border border-ink/8 bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-semibold text-ink">{cat.name}</h3>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${cat.isActive ? "bg-emerald-50 text-emerald-700" : "bg-chalk text-ink/45"}`}>
                    {cat.isActive ? "ACTIVE" : "HIDDEN"}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-ink/45">/{cat.slug} · {cat._count.products} products</p>
              </div>
              <div className="flex items-center gap-1">
                <form action={toggleCategoryActiveAction}>
                  <input type="hidden" name="id" value={cat.id} />
                  <input type="hidden" name="next" value={String(!cat.isActive)} />
                  <button type="submit" className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-ink/10 text-ink/70 hover:bg-chalk" title="Toggle visibility">
                    {cat.isActive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </form>
                {cat._count.products === 0 ? (
                  <form action={deleteCategoryAction}>
                    <input type="hidden" name="id" value={cat.id} />
                    <button type="submit" className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#b42318] hover:bg-[#fdf4f3]" title="Delete empty category">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </form>
                ) : null}
              </div>
            </div>

            {cat.subcategories.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-ink/8 pt-3">
                {cat.subcategories.map((sub) => (
                  <form key={sub.id} action={deleteSubcategoryAction} className="inline-flex items-center gap-1 rounded-full border border-ink/10 bg-chalk/70 px-2.5 py-1 text-xs text-ink/75">
                    <span>{sub.name}</span>
                    <input type="hidden" name="id" value={sub.id} />
                    <button type="submit" className="text-ink/40 hover:text-[#b42318]" title="Remove subcategory">
                      ×
                    </button>
                  </form>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-xs text-ink/40">No subcategories yet.</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
