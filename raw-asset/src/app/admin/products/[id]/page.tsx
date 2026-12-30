import { notFound } from "next/navigation";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { updateProductAction } from "@/app/actions/admin";
import { ProductEditorForm } from "@/components/admin/ProductEditorForm";

function jsonLines(raw: string | null): string {
  if (!raw) return "";
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.join("\n") : "";
  } catch {
    return "";
  }
}

export default async function AdminEditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const query = await searchParams;

  const [product, categories] = await Promise.all([
    db.product.findUnique({
      where: { id },
      include: { images: { orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }], take: 1 } },
    }),
    db.category.findMany({
      orderBy: { displayOrder: "asc" },
      include: { subcategories: { orderBy: { displayOrder: "asc" } } },
    }),
  ]);

  if (!product) notFound();

  const boundAction = updateProductAction.bind(null, product.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em]">Edit Product</h1>
          <p className="mt-1 text-sm text-ink/55">{product.name}</p>
        </div>
        <Link
          href={`/product/${product.slug}`}
          target="_blank"
          className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-ink/12 bg-white px-4 text-sm font-medium text-ink/80 hover:bg-chalk"
        >
          <ExternalLink className="h-4 w-4" /> View Live
        </Link>
      </div>

      {query.created ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          Product created successfully! You can review or continue editing below.
        </div>
      ) : null}

      <ProductEditorForm
        action={boundAction}
        categories={categories}
        submitLabel="Save Changes"
        initialValues={{
          name: product.name,
          slug: product.slug,
          tagline: product.tagline ?? "",
          description: product.description,
          categoryId: product.categoryId,
          subcategoryId: product.subcategoryId ?? "",
          status: product.status,
          productType: product.productType,
          price: (product.price / 100).toFixed(2),
          originalPrice: product.originalPrice ? (product.originalPrice / 100).toFixed(2) : "",
          formats: product.formats,
          software: product.software ?? "",
          requirements: product.requirements ?? "",
          versionLabel: product.versionLabel,
          isFeatured: product.isFeatured,
          imageUrl: product.images[0]?.url ?? "",
          features: jsonLines(product.features),
          included: jsonLines(product.included),
        }}
      />
    </div>
  );
}
