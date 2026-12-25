"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, X, Clock, ArrowRight, Package } from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";

type Suggestion = {
  slug: string;
  name: string;
  price: number;
  categoryName: string;
  image: string;
};

type CategorySuggestion = { slug: string; name: string };

const POPULAR = ["ui kit", "notion", "prompts", "luts", "figma", "boilerplate"];

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<Suggestion[]>([]);
  const [categories, setCategories] = useState<CategorySuggestion[]>([]);
  const [recent, setRecent] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(localStorage.getItem("ra_recent_searches") ?? "[]");
    } catch {
      return [];
    }
  });
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!open) return;
    window.setTimeout(() => inputRef.current?.focus(), 80);
  }, [open]);

  useEffect(() => {
    if (!open || query.trim().length < 2) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search/suggest?q=${encodeURIComponent(query.trim())}`);
        if (res.ok) {
          const data = (await res.json()) as { products: Suggestion[]; categories: CategorySuggestion[] };
          setProducts(data.products ?? []);
          setCategories(data.categories ?? []);
        }
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [query, open]);

  function saveRecent(term: string) {
    const cleaned = term.trim();
    if (!cleaned) return;
    const next = [cleaned, ...recent.filter((item) => item !== cleaned)].slice(0, 5);
    localStorage.setItem("ra_recent_searches", JSON.stringify(next));
  }

  function go(path: string) {
    onClose();
    router.push(path);
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!query.trim()) return;
    saveRecent(query);
    go(`/search?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Search Raw Asset"
      description="Templates, UI kits, code, graphics and more."
      size="lg"
    >
      <form onSubmit={submit} role="search">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink/40" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            type="search"
            placeholder="Search templates, UI kits, code, graphics…"
            aria-label="Search products"
            className="field-input h-12 pl-10 text-[15px]"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-ink/40 hover:text-ink"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      </form>

      <div className="mt-4 max-h-[55vh] overflow-y-auto">
        {query.trim().length >= 2 ? (
          loading ? (
            <div className="space-y-2.5 py-3">
              {[0, 1, 2].map((item) => (
                <div key={item} className="skeleton h-12 w-full" />
              ))}
            </div>
          ) : products.length === 0 && categories.length === 0 ? (
            <p className="py-6 text-center text-sm text-ink/50">
              No matches for “{query.trim()}”. Try “ui kit” or “prompts”.
            </p>
          ) : (
            <div className="pb-1">
              {categories.length > 0 ? (
                <div className="mb-3 flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <button
                      key={category.slug}
                      onClick={() => go(`/categories/${category.slug}`)}
                      className="rounded-full border border-ink/12 bg-chalk px-3 py-1.5 text-xs font-medium text-ink/70 transition-colors hover:border-ink/25 hover:text-ink"
                    >
                      {category.name}
                    </button>
                  ))}
                </div>
              ) : null}
              <ul className="divide-y divide-ink/6">
                {products.map((product) => (
                  <li key={product.slug}>
                    <button
                      onClick={() => go(`/product/${product.slug}`)}
                      className="flex w-full items-center gap-3 rounded-xl px-2 py-3 text-left transition-colors hover:bg-chalk"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={product.image}
                        alt=""
                        width={72}
                        height={54}
                        className="h-13 w-[72px] rounded-lg border border-ink/8 object-cover"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-ink">{product.name}</span>
                        <span className="block text-[12px] text-ink/45">{product.categoryName}</span>
                      </span>
                      <span className="text-sm font-semibold text-ink">
                        ${product.price / 100}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            {products.length > 0 ? (
              <button
                onClick={() => {
                  saveRecent(query);
                  go(`/search?q=${encodeURIComponent(query.trim())}`);
                }}
                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-ink/10 bg-chalk py-3 text-[13px] font-medium text-ink/70 transition-colors hover:border-ink/25 hover:text-ink"
              >
                See all results for “{query.trim()}”
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : null}
            </div>
          )
        ) : (
          <div>
            {recent.length > 0 ? (
              <div className="mb-4">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/40">
                    Recent searches
                  </p>
                  <button
                    onClick={() => {
                      localStorage.removeItem("ra_recent_searches");
                      setRecent([]);
                    }}
                    className="text-[11px] text-ink/45 underline-offset-2 hover:text-ink hover:underline"
                  >
                    Clear
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recent.map((term) => (
                    <button
                      key={term}
                      onClick={() => go(`/search?q=${encodeURIComponent(term)}`)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-chalk px-3 py-1.5 text-xs text-ink/70 transition-colors hover:bg-linen hover:text-ink"
                    >
                      <Clock className="h-3 w-3" /> {term}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/40">
              Popular right now
            </p>
            <div className="flex flex-wrap gap-2">
              {POPULAR.map((term) => (
                <button
                  key={term}
                  onClick={() => go(`/search?q=${encodeURIComponent(term)}`)}
                  className="rounded-full border border-ink/12 px-3 py-1.5 text-xs text-ink/65 transition-colors hover:border-ink/25 hover:bg-chalk hover:text-ink"
                >
                  {term}
                </button>
              ))}
            </div>
            <div className="mt-5 rounded-xl border border-ink/8 bg-chalk p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-medium text-ink/60">
                <Package className="h-3.5 w-3.5" /> Browse the full catalog
              </p>
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[13px]">
                <Link href="/explore" onClick={onClose} className="inline-flex items-center gap-1 text-ink/75 hover:text-ink">
                  Explore all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link href="/collections" onClick={onClose} className="inline-flex items-center gap-1 text-ink/75 hover:text-ink">
                  Collections <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </Dialog>
  );
}
