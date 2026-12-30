"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Heart,
  ShoppingBag,
  Menu,
  LogOut,
  LayoutDashboard,
  Package,
  Download,
  Settings,
  ChevronRight,
  ChevronDown,
  X,
  ArrowRight,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { Sheet } from "@/components/ui/Sheet";
import { DropdownMenu, DropdownItem } from "@/components/ui/DropdownMenu";
import { logoutAction } from "@/app/actions/auth";
import { cn } from "@/lib/cn";

type HeaderProps = {
  user: { name: string; email: string } | null;
  cartCount: number;
  wishlistCount: number;
  categories: { slug: string; name: string }[];
};

type SearchSuggestion = {
  slug: string;
  name: string;
  price: number;
  categoryName: string;
  image: string;
};

type CategorySuggestion = { slug: string; name: string };

function CountBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <span className="absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-ink px-1 text-[10px] font-semibold text-white">
      {count > 9 ? "9+" : count}
    </span>
  );
}

export function Header({ user, cartCount, wishlistCount, categories }: HeaderProps) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<SearchSuggestion[]>([]);
  const [suggestedCategories, setSuggestedCategories] = useState<CategorySuggestion[]>([]);
  const [loading, setLoading] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Keyboard shortcuts (Cmd/Ctrl+K toggles inline search, Escape closes menus)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCategoriesOpen(false);
        setSearchOpen(true);
        setTimeout(() => searchInputRef.current?.focus(), 40);
      } else if (event.key === "Escape") {
        setCategoriesOpen(false);
        setSearchOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (categoriesOpen && headerRef.current && !headerRef.current.contains(target)) {
        setCategoriesOpen(false);
      }
      if (searchOpen && searchContainerRef.current && !searchContainerRef.current.contains(target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [categoriesOpen, searchOpen]);

  // Focus input when inline search expands
  useEffect(() => {
    if (searchOpen) {
      const id = window.setTimeout(() => searchInputRef.current?.focus(), 50);
      return () => window.clearTimeout(id);
    }
  }, [searchOpen]);

  // Live inline search suggestions
  useEffect(() => {
    if (!searchOpen) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setProducts([]);
      setSuggestedCategories([]);
      setLoading(false);
      return;
    }

    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search/suggest?q=${encodeURIComponent(trimmed)}`);
        if (res.ok) {
          const data = (await res.json()) as {
            products: SearchSuggestion[];
            categories: CategorySuggestion[];
          };
          setProducts(data.products ?? []);
          setSuggestedCategories(data.categories ?? []);
        }
      } catch {
        setProducts([]);
        setSuggestedCategories([]);
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [query, searchOpen]);

  function handleSearchSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  function closeAndNavigate(href: string) {
    setSearchOpen(false);
    setCategoriesOpen(false);
    router.push(href);
  }

  return (
    <>
      <header ref={headerRef} className="sticky top-0 z-50 border-b border-ink/8 bg-white/90 backdrop-blur-md">
        <div className="container-page flex h-16 items-center gap-3 lg:h-[72px]">
          <Logo />

          <nav aria-label="Main navigation" className="ml-8 hidden items-center gap-1 lg:flex">
            <Link
              href="/explore"
              onClick={() => setCategoriesOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-ink/70 transition-colors hover:bg-chalk hover:text-ink"
            >
              Explore
            </Link>
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setCategoriesOpen((v) => !v);
                  setSearchOpen(false);
                }}
                aria-expanded={categoriesOpen}
                aria-controls="categories-popup-menu"
                className={cn(
                  "inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-chalk hover:text-ink",
                  categoriesOpen ? "bg-chalk text-ink" : "text-ink/70",
                )}
              >
                Categories
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 transition-transform duration-200",
                    categoriesOpen && "rotate-180",
                  )}
                />
              </button>

              {categoriesOpen ? (
                <div
                  id="categories-popup-menu"
                  role="menu"
                  aria-label="Categories"
                  className="absolute left-0 top-full z-50 mt-2.5 w-[560px] max-w-[90vw] animate-fade-up rounded-2xl border border-ink/10 bg-white p-3 shadow-[0_24px_60px_-20px_rgba(10,10,10,0.28)]"
                >
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {categories.map((category) => (
                      <Link
                        key={category.slug}
                        role="menuitem"
                        href={`/categories/${category.slug}`}
                        onClick={() => setCategoriesOpen(false)}
                        className="flex min-h-[48px] items-center justify-center rounded-xl border border-ink/6 bg-chalk/60 px-3 py-2.5 text-center text-[13px] font-medium text-ink/80 transition-colors hover:border-ink/18 hover:bg-chalk hover:text-ink"
                      >
                        {category.name}
                      </Link>
                    ))}
                  </div>
                  <div className="mt-2.5 border-t border-ink/8 pt-2.5">
                    <Link
                      role="menuitem"
                      href="/categories"
                      onClick={() => setCategoriesOpen(false)}
                      className="flex w-full items-center justify-center gap-1 rounded-xl px-3 py-2 text-[13px] font-semibold text-ink/75 transition-colors hover:bg-chalk hover:text-ink"
                    >
                      All categories <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>
            <Link
              href="/collections"
              onClick={() => setCategoriesOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-ink/70 transition-colors hover:bg-chalk hover:text-ink"
            >
              Collections
            </Link>
          </nav>

          <div className="ml-auto flex items-center gap-1">
            {/* Inline expanding search bar */}
            <div ref={searchContainerRef} className="relative flex items-center">
              <form
                onSubmit={handleSearchSubmit}
                role="search"
                className={cn(
                  "flex items-center overflow-hidden rounded-xl border transition-all duration-300 ease-out",
                  searchOpen
                    ? "w-[220px] border-ink/20 bg-white px-2.5 shadow-[0_10px_30px_-18px_rgba(10,10,10,0.3)] sm:w-[290px] lg:w-[340px]"
                    : "w-11 border-transparent bg-transparent sm:w-10 xl:w-auto",
                )}
              >
                {!searchOpen ? (
                  <button
                    type="button"
                    onClick={() => {
                      setCategoriesOpen(false);
                      setSearchOpen(true);
                    }}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl px-2.5 text-ink/70 transition-colors hover:bg-chalk hover:text-ink sm:h-10 sm:px-3"
                    aria-label="Search"
                  >
                    <Search className="h-[18px] w-[18px] shrink-0" />
                    <span className="hidden text-[13px] xl:inline">Search</span>
                    <kbd className="hidden rounded border border-ink/10 bg-chalk px-1 py-0.5 text-[10px] text-ink/45 xl:inline">
                      ⌘K
                    </kbd>
                  </button>
                ) : (
                  <>
                    <Search className="h-4 w-4 shrink-0 text-ink/45" aria-hidden />
                    <input
                      ref={searchInputRef}
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search assets, UI kits, code…"
                      aria-label="Search products"
                      className="h-10 w-full min-w-0 bg-transparent px-2 text-sm text-ink outline-none placeholder:text-ink/40"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        setProducts([]);
                        setSuggestedCategories([]);
                        setSearchOpen(false);
                      }}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-ink/45 transition-colors hover:bg-chalk hover:text-ink"
                      aria-label="Close search"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </>
                )}
              </form>

              {/* Inline live suggestions dropdown anchored under the expanded input */}
              {searchOpen && query.trim().length >= 2 ? (
                <div className="absolute right-0 top-full z-50 mt-2 w-[300px] overflow-hidden rounded-2xl border border-ink/10 bg-white p-2 shadow-[0_24px_60px_-20px_rgba(10,10,10,0.28)] sm:w-[360px]">
                  {loading ? (
                    <div className="space-y-2 p-2">
                      <div className="skeleton h-10 w-full" />
                      <div className="skeleton h-10 w-full" />
                    </div>
                  ) : products.length === 0 && suggestedCategories.length === 0 ? (
                    <p className="px-3 py-4 text-center text-xs text-ink/50">
                      No matches for “{query.trim()}”. Press Enter to search all.
                    </p>
                  ) : (
                    <>
                      {suggestedCategories.length > 0 ? (
                        <div className="mb-2 flex flex-wrap gap-1.5 px-1 pt-1">
                          {suggestedCategories.map((cat) => (
                            <button
                              key={cat.slug}
                              type="button"
                              onClick={() => closeAndNavigate(`/categories/${cat.slug}`)}
                              className="rounded-full border border-ink/12 bg-chalk px-2.5 py-1 text-[11px] font-medium text-ink/70 hover:border-ink/25 hover:text-ink"
                            >
                              {cat.name}
                            </button>
                          ))}
                        </div>
                      ) : null}
                      <ul className="max-h-[300px] divide-y divide-ink/6 overflow-y-auto">
                        {products.map((product) => (
                          <li key={product.slug}>
                            <button
                              type="button"
                              onClick={() => closeAndNavigate(`/product/${product.slug}`)}
                              className="flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition-colors hover:bg-chalk"
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={product.image}
                                alt=""
                                width={56}
                                height={42}
                                className="h-10 w-14 shrink-0 rounded-lg border border-ink/8 object-cover"
                              />
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-medium text-ink">{product.name}</span>
                                <span className="block text-[11px] text-ink/45">{product.categoryName}</span>
                              </span>
                              <span className="text-xs font-semibold text-ink">${product.price / 100}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                      <button
                        type="button"
                        onClick={() => closeAndNavigate(`/search?q=${encodeURIComponent(query.trim())}`)}
                        className="mt-1.5 flex w-full items-center justify-center gap-1.5 rounded-xl border border-ink/10 bg-chalk py-2.5 text-xs font-medium text-ink/75 transition-colors hover:border-ink/25 hover:text-ink"
                      >
                        See all results for “{query.trim()}”
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              ) : null}
            </div>

            <Link
              href="/wishlist"
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-xl text-ink/70 transition-colors hover:bg-chalk hover:text-ink sm:h-10 sm:w-10"
              aria-label={`Wishlist${wishlistCount ? `, ${wishlistCount} items` : ""}`}
            >
              <Heart className="h-[18px] w-[18px]" />
              <CountBadge count={wishlistCount} />
            </Link>

            <Link
              href="/cart"
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-xl text-ink/70 transition-colors hover:bg-chalk hover:text-ink sm:h-10 sm:w-10"
              aria-label={`Cart${cartCount ? `, ${cartCount} items` : ""}`}
            >
              <ShoppingBag className="h-[18px] w-[18px]" />
              <CountBadge count={cartCount} />
            </Link>

            {user ? (
              <div className="hidden sm:block">
                <DropdownMenu
                  align="right"
                  ariaLabel="Account menu"
                  trigger={
                    <button
                      type="button"
                      className="flex h-11 items-center gap-2 rounded-xl px-2.5 text-sm font-medium text-ink/70 transition-colors hover:bg-chalk hover:text-ink sm:h-10"
                    >
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-[11px] font-semibold text-white">
                        {user.name
                          .split(/\s+/)
                          .map((part) => part[0])
                          .slice(0, 2)
                          .join("")
                          .toUpperCase()}
                      </span>
                      <span className="hidden max-w-[110px] truncate md:inline">{user.name.split(" ")[0]}</span>
                    </button>
                  }
                >
                  <DropdownItem href="/account">
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </DropdownItem>
                  <DropdownItem href="/account/purchases">
                    <Package className="h-4 w-4" /> Purchases
                  </DropdownItem>
                  <DropdownItem href="/account/downloads">
                    <Download className="h-4 w-4" /> Downloads
                  </DropdownItem>
                  <DropdownItem href="/wishlist">
                    <Heart className="h-4 w-4" /> Wishlist
                  </DropdownItem>
                  <DropdownItem href="/account/settings">
                    <Settings className="h-4 w-4" /> Settings
                  </DropdownItem>
                  <div className="my-1 border-t border-ink/8" />
                  <form action={logoutAction}>
                    <button
                      type="submit"
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm text-ink/80 transition-colors hover:bg-chalk"
                    >
                      <LogOut className="h-4 w-4" /> Sign out
                    </button>
                  </form>
                </DropdownMenu>
              </div>
            ) : (
              <Link
                href="/login"
                className="hidden h-10 items-center rounded-xl bg-ink px-4 text-sm font-medium text-white transition-colors hover:bg-ink/88 sm:inline-flex"
              >
                Sign in
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-ink/80 transition-colors hover:bg-chalk lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <Sheet open={mobileOpen} onClose={() => setMobileOpen(false)} title="Menu" side="left">
        <div
          onClickCapture={(event) => {
            if ((event.target as HTMLElement).closest("a")) setMobileOpen(false);
          }}
        >
        <nav aria-label="Mobile navigation" className="px-4 py-3">
          <div className="mb-2 flex flex-col">
            <MobileLink href="/explore" label="Explore" />
            <MobileLink href="/categories" label="Categories" />
            <MobileLink href="/collections" label="Collections" />
          </div>

          <p className="mb-1 mt-3 px-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-ink/40">
            Categories
          </p>
          <div className="flex flex-col">
            {categories.map((category) => (
              <Link
                key={category.slug}
                href={`/categories/${category.slug}`}
                className="flex min-h-11 items-center rounded-lg px-3 py-2.5 text-[14px] text-ink/70 transition-colors hover:bg-chalk hover:text-ink"
              >
                {category.name}
              </Link>
            ))}
            <Link
              href="/categories"
              className="flex min-h-11 items-center rounded-lg px-3 py-2.5 text-[14px] font-medium text-ink transition-colors hover:bg-chalk"
            >
              View all categories <ChevronRight className="ml-1 h-4 w-4" />
            </Link>
          </div>

          <div className="mt-4 border-t border-ink/8 pt-4">
            {user ? (
              <div className="flex flex-col">
                <MobileLink href="/account" label="Dashboard" />
                <MobileLink href="/account/purchases" label="Purchases" />
                <MobileLink href="/account/downloads" label="Downloads" />
                <MobileLink href="/wishlist" label="Wishlist" />
                <MobileLink href="/account/settings" label="Settings" />
                <form action={logoutAction} className="mt-2 px-3">
                  <button
                    type="submit"
                    className="flex items-center gap-2 text-sm font-medium text-[#b42318]"
                  >
                    <LogOut className="h-4 w-4" /> Sign out
                  </button>
                </form>
              </div>
            ) : (
              <div className="flex flex-col gap-2 px-3">
                <Link
                  href="/login"
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-ink text-sm font-medium text-white"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-ink/15 text-sm font-medium text-ink"
                >
                  Create account
                </Link>
              </div>
            )}
          </div>
        </nav>
        </div>
      </Sheet>
    </>
  );
}

function MobileLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="flex min-h-11 items-center rounded-lg px-3 py-2.5 text-[15px] font-medium text-ink/80 transition-colors hover:bg-chalk hover:text-ink"
    >
      {label}
    </Link>
  );
}