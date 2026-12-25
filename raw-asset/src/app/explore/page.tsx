import { Search } from "lucide-react";
import { ProductFilters, SortSelect, type CatalogFilters } from "@/components/product/ProductFilters";
import { ProductGrid } from "@/components/product/ProductCard";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { getCategoriesWithCounts, getFilterOptions, listProducts } from "@/lib/catalog";
import { getCurrentUser } from "@/lib/auth";
import { isWishlisted } from "@/lib/cart";
import { buildMetadata } from "@/lib/seo";
import { pluralize } from "@/lib/format";

export const metadata = buildMetadata({
  title: "Explore All Digital Assets",
  description:
    "Browse every asset in the Raw Asset catalog — filter by category, format, software compatibility and price.",
  path: "/explore",
});

type SearchParams = Promise<{
  page?: string;
  sort?: string;
  category?: string;
  subcategory?: string;
  priceMin?: string;
  priceMax?: string;
  format?: string;
  software?: string;
  productType?: string;
  rating?: string;
}>;

export default async function ExplorePage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page ?? 1));

  const [result, categories, options, user] = await Promise.all([
    listProducts({
      page,
      sort: sp.sort,
      category: sp.category,
      subcategory: sp.subcategory,
      priceMin: sp.priceMin ? Number(sp.priceMin) : undefined,
      priceMax: sp.priceMax ? Number(sp.priceMax) : undefined,
      format: sp.format,
      software: sp.software,
      productType: sp.productType,
      rating: sp.rating ? Number(sp.rating) : undefined,
    }),
    getCategoriesWithCounts(),
    getFilterOptions(sp.category),
    getCurrentUser(),
  ]);

  const wishlisted = user
    ? await isWishlisted(user.id, result.items.map((item) => item.id))
    : new Set<string>();

  const filters: CatalogFilters = { ...sp, q: undefined };
  const queryForPagination = { ...(sp as Record<string, string | undefined>) };

  return (
    <div className="container-page pt-8 sm:pt-10">
      <header className="flex flex-col gap-4 border-b border-ink/8 pb-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/45">The catalog</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">Explore all assets</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink/55">
            Every template, kit and resource in one place. Filter by format, software and price, or search for something specific.
          </p>
        </div>
        <form action="/search" role="search" className="flex max-w-md items-center gap-1 rounded-xl border border-ink/10 bg-white p-1">
          <Search className="ml-2.5 h-4 w-4 text-ink/35" />
          <label htmlFor="explore-search" className="sr-only">Search the catalog</label>
          <input id="explore-search" name="q" type="search" placeholder="Search assets…" className="h-9 w-full bg-transparent px-1 text-sm outline-none placeholder:text-ink/40" />
        </form>
      </header>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[228px_minmax(0,1fr)] lg:gap-8">
        <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <ProductFilters
            categories={categories.map((category) => ({ slug: category.slug, name: category.name }))}
            subcategories={categories.find((category) => category.slug === sp.category)?.subcategories.map((sub) => ({ slug: sub.slug, name: sub.name })) ?? []}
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
              <span className="font-semibold text-ink">{result.total}</span>{" "}
              {pluralize(result.total, "asset")} found
            </p>
            <SortSelect value={sp.sort ?? "featured"} />
          </div>

          {result.items.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No assets match those filters"
              description="Try removing a filter or searching for a broader term. The catalog is updated regularly."
              action={{ label: "Browse everything", href: "/explore" }}
            />
          ) : (
            <>
              <ProductGrid products={result.items} wishlisted={wishlisted} />
              <Pagination
                page={result.page}
                pages={result.pages}
                basePath="/explore"
                query={queryForPagination}
                className="mt-10"
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
