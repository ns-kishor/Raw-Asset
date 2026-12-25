"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, Download, Heart, Settings, LogOut } from "lucide-react";
import { cn } from "@/lib/cn";
import { logoutAction } from "@/app/actions/auth";

const ITEMS = [
  { href: "/account", label: "Overview", icon: LayoutDashboard },
  { href: "/account/purchases", label: "Purchases", icon: Package },
  { href: "/account/downloads", label: "Downloads", icon: Download },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
  { href: "/account/settings", label: "Settings", icon: Settings },
];

export function AccountNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Account navigation">
      <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-2 [scroll-snap-type:x proximity] lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0 lg:border-b-0">
        {ITEMS.map((item) => {
          const active = item.href === "/account" ? pathname === "/account" : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-11 shrink-0 snap-start items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm transition-colors",
                active
                  ? "bg-chalk font-medium text-ink"
                  : "text-ink/55 hover:bg-chalk/70 hover:text-ink",
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </div>

      <div className="mt-2 hidden lg:block">
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm text-ink/55 transition-colors hover:bg-chalk hover:text-ink"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </form>
      </div>
    </nav>
  );
}
