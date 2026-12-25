"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X, ChevronDown } from "lucide-react";
import { Select } from "@/components/ui/Input";
import { cn } from "@/lib/cn";

export type FilterOptions = {
  formats: string[];
  software: string[];
  types: string[];
  min: number;
  max: number;
};

export type CatalogFilters = {
  q?: string;
  category?: string;
  subcategory?: string;
  priceMin?: string;
  priceMax?: string;
  format?: string;
  software?: string;
  productType?: string;
  rating?: string;
  sort?: string;
};

export function ProductFilters({
  categories,
  subcategories,
  options,
  filters,
}: {
  categories: { slug: string; name: string }[];
  subcategories: { slug: string; name: string }[];
  options: FilterOptions;
  filters: CatalogFilters;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const params = new URLSearchParams(searchParams.toString());

  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    next.delete("page");
    if (value && value !== "all") next.set(key, value);
    else next.delete(key);
    router.push(`${pathname}${next.size ? `?${next.toString()}` : ""}`, { scroll: false });
  }

  function clearAll() {
    const next = new URLSearchParams();
    if (filters.q) next.set("q", filters.q);
    router.push(`${pathname}${next.size ? `?${next.toString()}` : ""}`, { scroll: false });
  }

  const active = [
    filters.category && filters.category !== "all" ? { key: "category", label: categories.find((c) => c.slug === filters.category)?.name ?? filters.category } : null,
    filters.subcategory ? { key: "subcategory", label: subcategories.find((s) => s.slug === filters.subcategory)?.name ?? filters.subcategory } : null,
    filters.format ? { key: "format", label: filters.format } : null,
    filters.software ? { key: "software", label: filters.software } : null,
    filters.productType ? { key: "productType", label: filters.productType } : null,
    filters.rating ? { key: "rating", label: `${filters.rating}★ & up` } : null,
    filters.priceMin ? { key: "priceMin", label: `From $${filters.priceMin}` } : null,
    filters.priceMax ? { key: "priceMax", label: `To $${filters.priceMax}` } : null,
  ].filter(Boolean) as { key: string; label: string }[];

  return (
    <div>
      <details className="group rounded-2xl border border-ink/8 bg-white lg:hidden">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between px-4 py-2.5 text-sm font-medium [&::-webkit-details-marker]:hidden">
          <span className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4" /> Filters
            {active.length > 0 ? <span className="rounded-full bg-ink px-1.5 py-0.5 text-[10px] text-white">{active.length}</span> : null}
          </span>
          <ChevronDown className="h-4 w-4 text-ink/40 transition-transform duration-200 group-open:rotate-180" />
        </summary>
        <div className="border-t border-ink/8 p-4">
          <FilterForm categories={categories} subcategories={subcategories} options={options} filters={filters} update={update} />
        </div>
      </details>

      <div className="hidden lg:block">
        <FilterForm
          categories={categories}
          subcategories={subcategories}
          options={options}
          filters={filters}
          update={update}
          stacked
        />
      </div>

      {active.length > 0 ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {active.map((item) => (
            <button
              key={item.key}
              onClick={() => update(item.key, "")}
              className="inline-flex items-center gap-1 rounded-full border border-ink/12 bg-chalk px-2.5 py-1 text-[11px] font-medium text-ink/65 transition-colors hover:border-ink/25 hover:text-ink"
            >
              {item.label} <X className="h-3 w-3" />
            </button>
          ))}
          <button onClick={clearAll} className="text-[11px] font-medium text-ink/45 underline-offset-2 hover:text-ink hover:underline">
            Clear all
          </button>
        </div>
      ) : null}
    </div>
  );
}

function FilterForm({
  categories,
  subcategories,
  options,
  filters,
  update,
  stacked = false,
}: {
  categories: { slug: string; name: string }[];
  subcategories: { slug: string; name: string }[];
  options: FilterOptions;
  filters: CatalogFilters;
  update: (key: string, value: string) => void;
  stacked?: boolean;
}) {
  return (
    <div className={stacked ? "flex flex-col gap-3" : "grid grid-cols-2 gap-3 sm:grid-cols-3"}>
      {categories.length > 0 ? (
        <Select aria-label="Category" value={filters.category ?? "all"} onChange={(event) => update("category", event.target.value === "all" ? "" : event.target.value)}>
          <option value="all">All categories</option>
          {categories.map((category) => (
            <option key={category.slug} value={category.slug}>{category.name}</option>
          ))}
        </Select>
      ) : null}

      {subcategories.length > 0 ? (
        <Select aria-label="Subcategory" value={filters.subcategory ?? "all"} onChange={(event) => update("subcategory", event.target.value === "all" ? "" : event.target.value)}>
          <option value="all">All subcategories</option>
          {subcategories.map((sub) => (
            <option key={sub.slug} value={sub.slug}>{sub.name}</option>
          ))}
        </Select>
      ) : null}

      {options.formats.length > 0 ? (
        <Select aria-label="Format" value={filters.format ?? "all"} onChange={(event) => update("format", event.target.value === "all" ? "" : event.target.value)}>
          <option value="all">All formats</option>
          {options.formats.map((format) => (
            <option key={format} value={format}>{format}</option>
          ))}
        </Select>
      ) : null}

      {options.software.length > 0 ? (
        <Select aria-label="Software" value={filters.software ?? "all"} onChange={(event) => update("software", event.target.value === "all" ? "" : event.target.value)}>
          <option value="all">All software</option>
          {options.software.map((software) => (
            <option key={software} value={software}>{software}</option>
          ))}
        </Select>
      ) : null}

      {options.types.length > 0 ? (
        <Select aria-label="Product type" value={filters.productType ?? "all"} onChange={(event) => update("productType", event.target.value === "all" ? "" : event.target.value)}>
          <option value="all">All types</option>
          {options.types.map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </Select>
      ) : null}

      <Select aria-label="Minimum rating" value={filters.rating ?? "all"} onChange={(event) => update("rating", event.target.value === "all" ? "" : event.target.value)}>
        <option value="all">Any rating</option>
        <option value="4">4★ & up</option>
        <option value="4.5">4.5★ & up</option>
        <option value="5">5★ only</option>
      </Select>

      <div className={stacked ? "grid grid-cols-2 gap-3" : "col-span-2 grid grid-cols-2 gap-3 sm:col-span-3"}>
        <div>
          <label className="field-label" htmlFor="price-min">Min price ($)</label>
          <input
            id="price-min"
            type="number"
            min={0}
            inputMode="numeric"
            defaultValue={filters.priceMin}
            className="field-input"
            onBlur={(event) => update("priceMin", event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") update("priceMin", event.currentTarget.value);
            }}
          />
        </div>
        <div>
          <label className="field-label" htmlFor="price-max">Max price ($)</label>
          <input
            id="price-max"
            type="number"
            min={0}
            inputMode="numeric"
            defaultValue={filters.priceMax}
            className="field-input"
            onBlur={(event) => update("priceMax", event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") update("priceMax", event.currentTarget.value);
            }}
          />
        </div>
      </div>
    </div>
  );
}

export function SortSelect({ value }: { value: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (
    <label className="inline-flex items-center gap-2 text-xs text-ink/55">
      <span className="hidden sm:inline">Sort</span>
      <Select
        aria-label="Sort results"
        value={value}
        onChange={(event) => {
          const next = new URLSearchParams(searchParams.toString());
          next.delete("page");
          if (event.target.value && event.target.value !== "featured") next.set("sort", event.target.value);
          else next.delete("sort");
          router.push(`${pathname}${next.size ? `?${next.toString()}` : ""}`, { scroll: false });
        }}
        className={cn("h-9 w-auto min-w-[168px] text-[13px]")}
      >
        <option value="featured">Recommended</option>
        <option value="newest">Newest</option>
        <option value="bestselling">Best selling</option>
        <option value="rating">Highest rated</option>
        <option value="price-asc">Price: low to high</option>
        <option value="price-desc">Price: high to low</option>
      </Select>
    </label>
  );
}
