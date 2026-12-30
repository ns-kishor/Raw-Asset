import Link from "next/link";
import { Plus, Pencil, Trash2, Star, ExternalLink, Search } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { formatMoney } from "@/lib/format";
import {
  deleteProductAction,
  toggleProductFeaturedAction,
  updateProductStatusAction,
} from "@/app/actions/admin";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const status = params.status?.trim() ?? "";

  const products = await db.product.findMany({
    where: {
      deletedAt: null,
      ...(status ? { status } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { slug: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      category: { select: { name: true } },
      images: { where: { isPrimary: true }, take: 1 },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em]">Products ({products.length})</h1>
          <p className="mt-1 text-sm text-ink/55">Create, edit, feature, publish or archive any digital asset.</p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-ink px-4 text-sm font-semibold text-white hover:bg-ink/88"
        >
          <Plus className="h-4 w-4" /> New Product
        </Link>
      </div>

      {/* Filters */}
      <form className="flex flex-wrap gap-2 rounded-2xl border border-ink/8 bg-white p-3">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Search products by name or slug…"
            className="field-input h-10 pl-9"
          />
        </div>
        <select name="status" defaultValue={status} className="field-input h-10 w-auto">
          <option value="">All statuses</option>
          <option value="PUBLISHED">PUBLISHED</option>
          <option value="DRAFT">DRAFT</option>
          <option value="UNPUBLISHED">UNPUBLISHED</option>
          <option value="ARCHIVED">ARCHIVED</option>
        </select>
        <button type="submit" className="h-10 rounded-xl bg-ink px-4 text-sm font-medium text-white hover:bg-ink/88">
          Filter
        </button>
      </form>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-ink/8 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-ink/8 bg-chalk/60 text-[11px] uppercase tracking-wider text-ink/50">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Featured</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/6">
            {products.map((product) => (
              <tr key={product.id} className="hover:bg-chalk/30">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={product.images[0]?.url ?? "/products/placeholder.svg"}
                      alt=""
                      className="h-10 w-14 shrink-0 rounded-lg border border-ink/8 object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-medium text-ink">{product.name}</p>
                      <p className="truncate text-[11px] text-ink/45">/{product.slug} · {product.salesCount} sales</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-ink/70">{product.category.name}</td>
                <td className="px-4 py-3 font-semibold text-ink">{formatMoney(product.price)}</td>
                <td className="px-4 py-3">
                  <form action={updateProductStatusAction} className="inline-flex items-center gap-1">
                    <input type="hidden" name="id" value={product.id} />
                    <select
                      name="status"
                      defaultValue={product.status}
                      className="rounded-lg border border-ink/12 bg-white px-2 py-1 text-xs font-medium text-ink"
                    >
                      <option value="PUBLISHED">PUBLISHED</option>
                      <option value="DRAFT">DRAFT</option>
                      <option value="UNPUBLISHED">UNPUBLISHED</option>
                      <option value="ARCHIVED">ARCHIVED</option>
                    </select>
                    <button type="submit" className="rounded-lg bg-chalk px-2 py-1 text-[11px] font-medium text-ink/75 hover:bg-linen">
                      Set
                    </button>
                  </form>
                </td>
                <td className="px-4 py-3">
                  <form action={toggleProductFeaturedAction}>
                    <input type="hidden" name="id" value={product.id} />
                    <input type="hidden" name="next" value={String(!product.isFeatured)} />
                    <button
                      type="submit"
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        product.isFeatured
                          ? "bg-ink text-white"
                          : "border border-ink/12 bg-white text-ink/55 hover:text-ink"
                      }`}
                    >
                      <Star className="h-3 w-3" />
                      {product.isFeatured ? "Featured" : "Normal"}
                    </button>
                  </form>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1">
                    <Link
                      href={`/product/${product.slug}`}
                      target="_blank"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink/55 hover:bg-chalk hover:text-ink"
                      title="View live"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink/65 hover:bg-chalk hover:text-ink"
                      title="Edit product"
                    >
                      <Pencil className="h-4 w-4" />
                    </Link>
                    <form action={deleteProductAction}>
                      <input type="hidden" name="id" value={product.id} />
                      <button
                        type="submit"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#b42318] hover:bg-[#fdf4f3]"
                        title="Archive product"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
