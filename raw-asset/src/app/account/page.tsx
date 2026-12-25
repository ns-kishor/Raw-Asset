import Link from "next/link";
import { ArrowRight, Download, Heart, Package, ShoppingBag, Sparkles, Wallet } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getDashboardStats, getDownloadHistory, getTotalDownloads } from "@/lib/library";
import { OrderStatusBadge } from "@/components/dashboard/OrderStatusBadge";
import { DownloadButton } from "@/components/dashboard/DownloadButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatDate, formatMoney } from "@/lib/format";
import { db } from "@/lib/db";

export const metadata = { title: "Dashboard" };

export default async function AccountOverviewPage() {
  const user = await requireUser("/account");
  const [stats, totalDownloads, history] = await Promise.all([
    getDashboardStats(user.id),
    getTotalDownloads(user.id),
    getDownloadHistory(user.id, 4),
  ]);

  const recentFiles = await Promise.all(
    stats.recentProducts.map((product) =>
      db.productFile.findFirst({
        where: { product: { slug: product.slug } },
        orderBy: { createdAt: "desc" },
      }),
    ),
  );

  return (
    <div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard icon={Package} label="Purchases" value={String(stats.totalOrders)} note="completed orders" />
        <StatCard icon={Download} label="Downloadable" value={String(stats.downloadableCount)} note="assets in your library" />
        <StatCard icon={Wallet} label="Total spent" value={formatMoney(stats.totalSpent)} note={`${totalDownloads} downloads so far`} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <section aria-labelledby="recent-orders-heading">
          <div className="flex items-center justify-between">
            <h2 id="recent-orders-heading" className="text-base font-semibold tracking-tight">
              Recent orders
            </h2>
            <Link href="/account/purchases" className="group inline-flex items-center gap-1 text-xs font-medium text-ink/55 hover:text-ink">
              All purchases <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          {stats.recentOrders.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                icon={ShoppingBag}
                title="No orders yet"
                description="When you purchase an asset, it appears here with a download button."
                action={{ label: "Explore assets", href: "/explore" }}
                className="py-10"
              />
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-ink/8 rounded-2xl border border-ink/8 bg-white px-4">
              {stats.recentOrders.map((order) => (
                <li key={order.id} className="flex flex-wrap items-center gap-3 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium">Order {order.number}</p>
                    <p className="text-[11px] text-ink/45">
                      {order.items.length} item{order.items.length === 1 ? "" : "s"} · {formatDate(order.placedAt)}
                    </p>
                  </div>
                  <OrderStatusBadge status={order.status} />
                  <span className="w-16 text-right text-[13px] font-semibold">{formatMoney(order.total)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="quick-heading">
          <h2 id="quick-heading" className="text-base font-semibold tracking-tight">
            Quick actions
          </h2>
          <div className="mt-3 grid gap-2.5">
            <QuickLink href="/explore" icon={Sparkles} label="Explore new assets" description="Fresh templates and tools" />
            <QuickLink href="/wishlist" icon={Heart} label="Open wishlist" description="See what you saved" />
            <QuickLink href="/contact" icon={Package} label="Get support" description="Licensing or download help" />
          </div>
        </section>
      </div>

      {stats.recentProducts.length > 0 ? (
        <section className="mt-10" aria-labelledby="recent-products-heading">
          <h2 id="recent-products-heading" className="text-base font-semibold tracking-tight">
            Recently purchased
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {stats.recentProducts.map((product, index) => (
              <div key={`${product.slug}-${index}`} className="overflow-hidden rounded-2xl border border-ink/8 bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={product.image}
                  alt={product.name}
                  width={400}
                  height={300}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="p-3">
                  <p className="line-clamp-1 text-[12.5px] font-medium">{product.name}</p>
                  <p className="mt-0.5 text-[10.5px] text-ink/40">{formatDate(product.purchasedAt)}</p>
                  {recentFiles[index] ? (
                    <DownloadButton
                      fileId={recentFiles[index]!.id}
                      size="sm"
                      variant="outline"
                      className="mt-2 w-full"
                    />
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {history.length > 0 ? (
        <section className="mt-10" aria-labelledby="history-heading">
          <h2 id="history-heading" className="text-base font-semibold tracking-tight">
            Recent downloads
          </h2>
          <ul className="mt-3 divide-y divide-ink/8 rounded-2xl border border-ink/8 bg-white px-4">
            {history.map((entry) => (
              <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-[13px]">
                <span className="truncate text-ink/75">{entry.product.name}</span>
                <span className="text-[11px] text-ink/40">{formatDate(entry.downloadedAt)}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  note,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  value: string;
  note: string;
}) {
  return (
    <div className="rounded-2xl border border-ink/8 bg-white p-3.5 sm:p-4">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/40">{label}</p>
        <Icon className="h-4 w-4 text-ink/35" strokeWidth={1.6} />
      </div>
      <p className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">{value}</p>
      <p className="mt-0.5 text-[11px] text-ink/40">{note}</p>
    </div>
  );
}

function QuickLink({
  href,
  icon: Icon,
  label,
  description,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-3 rounded-2xl border border-ink/8 bg-white p-3.5 transition-colors hover:bg-chalk"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-chalk">
        <Icon className="h-4 w-4 text-ink/60" strokeWidth={1.6} />
      </span>
      <span className="min-w-0">
        <span className="block text-[13px] font-medium">{label}</span>
        <span className="block text-[11px] text-ink/45">{description}</span>
      </span>
      <ArrowRight className="ml-auto h-3.5 w-3.5 text-ink/25 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}
