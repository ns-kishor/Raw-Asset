"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Layers,
  ShoppingBag,
  Users,
  Star,
  FileKey2,
  Mail,
  Settings,
  LogOut,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import { adminLogoutAction } from "@/app/actions/admin";
import { cn } from "@/lib/cn";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/collections", label: "Collections", icon: Layers },
  { href: "/admin/orders", label: "Orders & Payments", icon: ShoppingBag },
  { href: "/admin/users", label: "Users & Roles", icon: Users },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/licenses", label: "Licenses", icon: FileKey2 },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/settings", label: "Site Settings", icon: Settings },
];

export function AdminSidebar({
  adminName,
  adminEmail,
  newMessagesCount,
}: {
  adminName: string;
  adminEmail: string;
  newMessagesCount: number;
}) {
  const pathname = usePathname();

  return (
    <aside className="flex flex-col gap-4 rounded-2xl border border-ink/8 bg-white p-4 lg:sticky lg:top-24 lg:h-[calc(100dvh-7.5rem)]">
      <div className="flex items-center gap-2.5 border-b border-ink/8 pb-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ink text-white">
          <ShieldCheck className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">Master Panel</p>
          <p className="truncate text-[11px] text-ink/50">{adminEmail}</p>
        </div>
      </div>

      <nav aria-label="Admin navigation" className="flex gap-1 overflow-x-auto pb-1 lg:flex-1 lg:flex-col lg:overflow-y-auto lg:pb-0">
        {NAV_ITEMS.map((item) => {
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex shrink-0 items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors",
                active
                  ? "bg-ink text-white"
                  : "text-ink/70 hover:bg-chalk hover:text-ink",
              )}
            >
              <span className="flex items-center gap-2.5 whitespace-nowrap">
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </span>
              {item.href === "/admin/messages" && newMessagesCount > 0 ? (
                <span
                  className={cn(
                    "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-semibold",
                    active ? "bg-white text-ink" : "bg-ink text-white",
                  )}
                >
                  {newMessagesCount}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="hidden flex-col gap-1 border-t border-ink/8 pt-3 lg:flex">
        <p className="px-3 pb-1 text-[11px] font-medium text-ink/45">
          Signed in as <span className="text-ink/80">{adminName}</span>
        </p>
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-ink/70 transition-colors hover:bg-chalk hover:text-ink"
        >
          <ExternalLink className="h-4 w-4" />
          View Storefront
        </Link>
        <form action={adminLogoutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium text-[#b42318] transition-colors hover:bg-[#fdf4f3]"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
