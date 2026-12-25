"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, Heart, ShoppingBag, Menu, LogOut, LayoutDashboard, Package, Download, Settings, ChevronRight } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { Sheet } from "@/components/ui/Sheet";
import { SearchDialog } from "@/components/search/SearchDialog";
import { DropdownMenu, DropdownItem } from "@/components/ui/DropdownMenu";
import { logoutAction } from "@/app/actions/auth";

type HeaderProps = {
  user: { name: string; email: string } | null;
  cartCount: number;
  wishlistCount: number;
  categories: { slug: string; name: string }[];
};

function CountBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <span className="absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-ink px-1 text-[10px] font-semibold text-white">
      {count > 9 ? "9+" : count}
    </span>
  );
}

export function Header({ user, cartCount, wishlistCount, categories }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((value) => !value);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-ink/8 bg-white/85 backdrop-blur-md">
        <div className="container-page flex h-16 items-center gap-3 lg:h-[72px]">
          <Logo />

          <nav aria-label="Main navigation" className="ml-8 hidden items-center gap-1 lg:flex">
            <Link
              href="/explore"
              className="rounded-lg px-3 py-2 text-sm font-medium text-ink/70 transition-colors hover:bg-chalk hover:text-ink"
            >
              Explore
            </Link>
            <DropdownMenu
              align="left"
              ariaLabel="Categories"
              trigger={
                <button
                  type="button"
                  className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-ink/70 transition-colors hover:bg-chalk hover:text-ink"
                >
                  Categories
                </button>
              }
            >
              <div className="grid grid-cols-2 gap-0.5">
                {categories.map((category) => (
                  <Link
                    key={category.slug}
                    href={`/categories/${category.slug}`}
                    className="rounded-lg px-3 py-2 text-[13px] text-ink/75 transition-colors hover:bg-chalk hover:text-ink"
                  >
                    {category.name}
                  </Link>
                ))}
              </div>
              <Link
                href="/categories"
                className="mt-1 flex items-center gap-1 rounded-lg border-t border-ink/8 px-3 py-2.5 text-[13px] font-medium text-ink/70 transition-colors hover:bg-chalk hover:text-ink"
              >
                All categories <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </DropdownMenu>
            <Link
              href="/collections"
              className="rounded-lg px-3 py-2 text-sm font-medium text-ink/70 transition-colors hover:bg-chalk hover:text-ink"
            >
              Collections
            </Link>
          </nav>

          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex h-11 items-center gap-2 rounded-xl px-2.5 text-ink/70 transition-colors hover:bg-chalk hover:text-ink sm:h-10 sm:px-3"
              aria-label="Search"
            >
              <Search className="h-[18px] w-[18px]" />
              <span className="hidden text-[13px] xl:inline">Search</span>
              <kbd className="hidden rounded border border-ink/10 bg-chalk px-1 py-0.5 text-[10px] text-ink/45 xl:inline">
                ⌘K
              </kbd>
            </button>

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

      <SearchDialog key={searchOpen ? "search-open" : "search-closed"} open={searchOpen} onClose={() => setSearchOpen(false)} />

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
