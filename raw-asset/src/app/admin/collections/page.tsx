import { Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import {
  assignCollectionProductAction,
  deleteCollectionAction,
  updateCollectionStatusAction,
} from "@/app/actions/admin";
import { CreateCollectionForm } from "@/components/admin/CollectionForm";

export default async function AdminCollectionsPage() {
  await requireAdmin();

  const [collections, allProducts] = await Promise.all([
    db.collection.findMany({
      orderBy: { displayOrder: "asc" },
      include: {
        products: {
          include: { product: { select: { id: true, name: true } } },
        },
      },
    }),
    db.product.findMany({
      where: { deletedAt: null },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.02em]">Collections</h1>
        <p className="mt-1 text-sm text-ink/55">Create curated bundles and assign or remove products.</p>
      </div>

      <CreateCollectionForm />

      <div className="space-y-4">
        {collections.map((col) => {
          const assignedIds = new Set(col.products.map((cp) => cp.productId));
          const available = allProducts.filter((p) => !assignedIds.has(p.id));
          return (
            <div key={col.id} className="rounded-2xl border border-ink/8 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-ink">{col.name}</h3>
                  <p className="mt-0.5 text-xs text-ink/50">/{col.slug} · {col.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <form action={updateCollectionStatusAction} className="inline-flex items-center gap-1">
                    <input type="hidden" name="id" value={col.id} />
                    <select name="status" defaultValue={col.status} className="rounded-lg border border-ink/12 px-2 py-1 text-xs font-medium">
                      <option value="PUBLISHED">PUBLISHED</option>
                      <option value="DRAFT">DRAFT</option>
                    </select>
                    <button type="submit" className="rounded-lg bg-chalk px-2.5 py-1 text-xs font-medium hover:bg-linen">
                      Save
                    </button>
                  </form>
                  <form action={deleteCollectionAction}>
                    <input type="hidden" name="id" value={col.id} />
                    <button type="submit" className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#b42318] hover:bg-[#fdf4f3]">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </form>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-ink/8 pt-3">
                {col.products.map((cp) => (
                  <form key={cp.productId} action={assignCollectionProductAction} className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-chalk px-3 py-1 text-xs text-ink/80">
                    <input type="hidden" name="collectionId" value={col.id} />
                    <input type="hidden" name="productId" value={cp.productId} />
                    <input type="hidden" name="mode" value="remove" />
                    <span>{cp.product.name}</span>
                    <button type="submit" className="text-ink/40 hover:text-[#b42318]" title="Remove">×</button>
                  </form>
                ))}
              </div>

              {available.length > 0 ? (
                <form action={assignCollectionProductAction} className="mt-3 flex flex-wrap gap-2">
                  <input type="hidden" name="collectionId" value={col.id} />
                  <input type="hidden" name="mode" value="add" />
                  <select name="productId" className="field-input h-9 max-w-xs text-xs">
                    {available.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                  <button type="submit" className="h-9 rounded-lg border border-ink/15 bg-white px-3 text-xs font-semibold text-ink hover:bg-chalk">
                    + Add Product
                  </button>
                </form>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
