import { Search } from "lucide-react";
import { ProductFilters, SortSelect, type CatalogFilters } from "@/components/product/ProductFilters";
import { ProductGrid } from "@/components/product/ProductCard";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import {
  getCategoriesWithCounts,
  getFeaturedProducts,
  getFilterOptions,
  listProducts,
} from "@/lib/catalog";
import { getCurrentUser } from "@/lib/auth";
import { isWishlisted } from "@/lib/cart";
import { pluralize } from "@/lib/format";

type SearchParams = Promise<{
  q?: string;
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

const POPULAR = ["ui kit", "notion", "prompts", "luts", "figma", "boilerplate", "dashboard"];

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const q = sp.q?.trim();
  if (!q) {
    return {
      title: "Search",
      description: "Search the Raw Asset catalog for templates, UI kits, code and creative resources.",
      robots: { index: false, follow: true },
    };
  }
  return {
    title: `Search: ${q}`,
    description: `Search results for “${q}” on Raw Asset.`,
    robots: { index: false, follow: true },
  };
}

export default async function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const page = Math.max(1, Number(sp.page ?? 1));

  const [categories, options, user, featured] = await Promise.all([
    getCategoriesWithCounts(),
    getFilterOptions(sp.category),
    getCurrentUser(),
    getFeaturedProducts(4),
  ]);

  if (!q) {
    return (
      <div className="container-page pt-10">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/45">Search</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
            Find the right asset
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink/55">
            Search by product name, category, tag or keyword. Try one of these to get started.
          </p>
          <form action="/search" role="search" className="mx-auto mt-6 flex max-w-lg items-center gap-1 rounded-xl border border-ink/10 bg-white p-1 shadow-sm">
            <Search className="ml-2.5 h-4 w-4 text-ink/35" />
            <label htmlFor="search-page" className="sr-only">Search products</label>
            <input
              id="search-page"
              name="q"
              type="search"
              placeholder="Search templates, UI kits, code, graphics…"
              className="h-10 w-full bg-transparent px-1 text-sm outline-none placeholder:text-ink/40"
            />
            <button type="submit" className="h-9 shrink-0 rounded-lg bg-ink px-4 text-sm font-medium text-white transition-colors hover:bg-ink/88">
              Search
            </button>
          </form>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {POPULAR.map((term) => (
              <a key={term} href={`/search?q=${encodeURIComponent(term)}`} className="rounded-full bg-chalk px-3 py-1.5 text-xs text-ink/65 transition-colors hover:bg-linen hover:text-ink">
                {term}
              </a>
            ))}
          </div>
        </div>

        <section className="mx-auto mt-12 max-w-4xl">
          <h2 className="text-sm font-semibold text-ink/70">Browse categories</h2>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {categories.map((category) => (
              <a key={category.slug} href={`/categories/${category.slug}`} className="rounded-xl border border-ink/8 bg-chalk p-3 text-[13px] font-medium transition-colors hover:bg-linen">
                {category.name}
              </a>
            ))}
          </div>
        </section>

        <section className="mx-auto mt-12 max-w-4xl">
          <h2 className="text-sm font-semibold text-ink/70">Popular right now</h2>
          <div className="mt-4">
            <ProductGrid products={featured} className="grid-cols-2 md:grid-cols-4" />
          </div>
        </section>
      </div>
    );
  }

  const result = await listProducts({
    q,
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
  });

  const wishlisted = user
    ? await isWishlisted(user.id, result.items.map((item) => item.id))
    : new Set<string>();

  const filters: CatalogFilters = { ...sp, q };

  return (
    <div className="container-page pt-6 sm:pt-8">
      <Breadcrumbs items={[{ name: `Search: ${q}`, path: `/search?q=${encodeURIComponent(q)}` }]} />

      <header className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
            Results for <span className="text-ink/60">“{q}”</span>
          </h1>
          <p className="mt-1.5 text-[13px] text-ink/50">
            {result.total} {pluralize(result.total, "asset")} found
          </p>
        </div>
        <SortSelect value={sp.sort ?? "featured"} />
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
          {result.items.length === 0 ? (
            <EmptyState
              icon={Search}
              title={`No results for “${q}”`}
              description="Check the spelling, try a broader term, or browse the catalog by category."
              action={{ label: "Explore all assets", href: "/explore" }}
            />
          ) : (
            <>
              <ProductGrid products={result.items} wishlisted={wishlisted} />
              <Pagination
                page={result.page}
                pages={result.pages}
                basePath="/search"
                query={{ ...(sp as Record<string, string | undefined>) }}
                className="mt-10"
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
