import { notFound } from "next/navigation";
import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import { db } from "@/lib/db";
import { ProductFilters, SortSelect, type CatalogFilters } from "@/components/product/ProductFilters";
import { ProductGrid } from "@/components/product/ProductCard";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { Breadcrumbs, type Crumb } from "@/components/ui/Breadcrumbs";
import { CategoryIcon } from "@/components/product/CategoryIcon";
import { getFilterOptions, listProducts } from "@/lib/catalog";
import { getCurrentUser } from "@/lib/auth";
import { isWishlisted } from "@/lib/cart";
import { buildMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { pluralize } from "@/lib/format";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    page?: string;
    sort?: string;
    subcategory?: string;
    priceMin?: string;
    priceMax?: string;
    format?: string;
    software?: string;
    productType?: string;
    rating?: string;
  }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const category = await db.category.findUnique({ where: { slug } });
  if (!category) return { title: "Category not found" };
  return buildMetadata({
    title: `${category.name} — Digital Assets`,
    description: category.description ?? `Browse ${category.name} assets on Raw Asset.`,
    path: `/categories/${category.slug}`,
  });
}

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page ?? 1));

  const category = await db.category.findUnique({
    where: { slug },
    include: { subcategories: { orderBy: { displayOrder: "asc" } } },
  });

  if (!category || !category.isActive) notFound();

  const validSub = sp.subcategory && category.subcategories.some((sub) => sub.slug === sp.subcategory)
    ? sp.subcategory
    : undefined;

  const [result, options, user] = await Promise.all([
    listProducts({
      category: slug,
      subcategory: validSub,
      page,
      sort: sp.sort,
      priceMin: sp.priceMin ? Number(sp.priceMin) : undefined,
      priceMax: sp.priceMax ? Number(sp.priceMax) : undefined,
      format: sp.format,
      software: sp.software,
      productType: sp.productType,
      rating: sp.rating ? Number(sp.rating) : undefined,
    }),
    getFilterOptions(slug),
    getCurrentUser(),
  ]);

  const wishlisted = user
    ? await isWishlisted(user.id, result.items.map((item) => item.id))
    : new Set<string>();

  const crumbs: Crumb[] = [
    { name: "Categories", path: "/categories" },
    { name: category.name, path: `/categories/${category.slug}` },
  ];

  const filters: CatalogFilters = { ...sp, category: slug };
  const activeSub = category.subcategories.find((sub) => sub.slug === validSub);

  return (
    <div className="container-page pt-6 sm:pt-8">
      <Breadcrumbs items={crumbs} />

      <header className="mt-5 flex flex-wrap items-start gap-4 border-b border-ink/8 pb-6">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-chalk">
          <CategoryIcon name={category.iconName} className="h-6 w-6" />
        </span>
        <div className="max-w-2xl flex-1">
          <h1 className="text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">{category.name}</h1>
          <p className="mt-1.5 text-sm leading-relaxed text-ink/55">{category.description}</p>
          <p className="mt-2 text-xs font-medium text-ink/45">
            {result.total} {pluralize(result.total, "asset")} in this category
          </p>
        </div>
      </header>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="mr-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/40">
          <SlidersHorizontal className="h-3.5 w-3.5" /> Subcategories
        </span>
        <Link
          href={`/categories/${slug}`}
          className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
            !validSub ? "border-ink bg-ink text-white" : "border-ink/12 bg-white text-ink/60 hover:border-ink/25 hover:text-ink"
          }`}
        >
          All
        </Link>
        {category.subcategories.map((sub) => (
          <Link
            key={sub.slug}
            href={`/categories/${slug}?subcategory=${sub.slug}`}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              validSub === sub.slug
                ? "border-ink bg-ink text-white"
                : "border-ink/12 bg-white text-ink/60 hover:border-ink/25 hover:text-ink"
            }`}
          >
            {sub.name}
          </Link>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[228px_minmax(0,1fr)] lg:gap-8">
        <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <ProductFilters
            categories={[]}
            subcategories={category.subcategories.map((sub) => ({ slug: sub.slug, name: sub.name }))}
            options={{
              formats: options.formats,
              software: options.software,
              types: options.types,
              min: options.min,
              max: options.max,
            }}
            filters={filters}
          />
        </aside>

        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[13px] text-ink/55">
              {activeSub ? <span className="font-medium text-ink">{activeSub.name}</span> : "All assets"}
              <span className="text-ink/30"> · </span>
              {result.total} found
            </p>
            <SortSelect value={sp.sort ?? "featured"} />
          </div>

          {result.items.length === 0 ? (
            <EmptyState
              icon={SlidersHorizontal}
              title="Nothing matches those filters"
              description="Remove a filter or try a different subcategory to see more assets."
              action={{ label: "Reset filters", href: `/categories/${slug}` }}
            />
          ) : (
            <>
              <ProductGrid products={result.items} wishlisted={wishlisted} />
              <Pagination
                page={result.page}
                pages={result.pages}
                basePath={`/categories/${slug}`}
                query={{ ...(sp as Record<string, string | undefined>) }}
                className="mt-10"
              />
            </>
          )}
        </div>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([{ name: "Home", path: "/" }, ...crumbs]),
          ),
        }}
      />
    </div>
  );
}
