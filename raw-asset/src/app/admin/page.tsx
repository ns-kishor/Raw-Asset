import Link from "next/link";
import {
  DollarSign,
  ShoppingBag,
  Package,
  Users,
  Download,
  Mail,
  ArrowRight,
  Star,
} from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { formatMoney, formatDate } from "@/lib/format";

export default async function AdminOverviewPage() {
  await requireAdmin();

  const [
    paidOrdersAgg,
    totalOrders,
    productsCount,
    publishedCount,
    usersCount,
    downloadsCount,
    newMessagesCount,
    reviewsCount,
    recentOrders,
    topProducts,
    recentMessages,
  ] = await Promise.all([
    db.order.aggregate({ where: { status: "PAID" }, _sum: { total: true }, _count: { id: true } }),
    db.order.count(),
    db.product.count({ where: { deletedAt: null } }),
    db.product.count({ where: { status: "PUBLISHED", deletedAt: null } }),
    db.user.count(),
    db.downloadLog.count(),
    db.contactMessage.count({ where: { status: "NEW" } }),
    db.review.count(),
    db.order.findMany({ orderBy: { placedAt: "desc" }, take: 6, include: { items: true } }),
    db.product.findMany({
      where: { deletedAt: null },
      orderBy: { salesCount: "desc" },
      take: 5,
      include: { category: { select: { name: true } } },
    }),
    db.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 4 }),
  ]);

  const revenue = paidOrdersAgg._sum.total ?? 0;

  const stats = [
    { label: "Paid Revenue", value: formatMoney(revenue), sub: `${paidOrdersAgg._count.id} paid orders`, icon: DollarSign },
    { label: "Total Orders", value: String(totalOrders), sub: "All statuses", icon: ShoppingBag },
    { label: "Products", value: String(productsCount), sub: `${publishedCount} published`, icon: Package },
    { label: "Customers & Users", value: String(usersCount), sub: "Registered accounts", icon: Users },
    { label: "Downloads", value: String(downloadsCount), sub: "Logged deliveries", icon: Download },
    { label: "Reviews", value: String(reviewsCount), sub: "Verified feedback", icon: Star },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/45">
            Master Control
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
            Dashboard Overview
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/products/new"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-ink px-4 text-sm font-medium text-white transition-colors hover:bg-ink/88"
          >
            + Add Product
          </Link>
          <Link
            href="/admin/settings"
            className="inline-flex h-10 items-center rounded-xl border border-ink/12 bg-white px-4 text-sm font-medium text-ink/80 hover:bg-chalk"
          >
            Site Settings
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="rounded-2xl border border-ink/8 bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink/45">
                  {stat.label}
                </p>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-chalk text-ink/70">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-semibold tracking-tight text-ink">{stat.value}</p>
              <p className="mt-1 text-xs text-ink/50">{stat.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        {/* Recent Orders */}
        <div className="rounded-2xl border border-ink/8 bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink">Recent Orders</h2>
            <Link href="/admin/orders" className="inline-flex items-center gap-1 text-xs font-medium text-ink/60 hover:text-ink">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-ink/8 text-[11px] uppercase tracking-wider text-ink/45">
                <tr>
                  <th className="pb-2.5 pr-3">Order</th>
                  <th className="pb-2.5 pr-3">Customer</th>
                  <th className="pb-2.5 pr-3">Status</th>
                  <th className="pb-2.5 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/6">
                {recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="py-3 pr-3 font-medium text-ink">
                      {order.number}
                      <span className="block text-[11px] font-normal text-ink/45">{formatDate(order.placedAt)}</span>
                    </td>
                    <td className="py-3 pr-3">
                      <span className="block text-ink/80">{order.customerName}</span>
                      <span className="block text-[11px] text-ink/45">{order.customerEmail}</span>
                    </td>
                    <td className="py-3 pr-3">
                      <span className="inline-flex rounded-full bg-chalk px-2.5 py-0.5 text-[11px] font-semibold text-ink/75">
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 text-right font-semibold text-ink">{formatMoney(order.total)}</td>
                  </tr>
                ))}
                {recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-xs text-ink/45">No orders yet.</td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Products */}
        <div className="rounded-2xl border border-ink/8 bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink">Top Selling Assets</h2>
            <Link href="/admin/products" className="inline-flex items-center gap-1 text-xs font-medium text-ink/60 hover:text-ink">
              Manage <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <ul className="divide-y divide-ink/6">
            {topProducts.map((product) => (
              <li key={product.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <Link href={`/admin/products/${product.id}`} className="block truncate text-sm font-medium text-ink hover:underline">
                    {product.name}
                  </Link>
                  <p className="text-[11px] text-ink/45">{product.category.name} · {product.salesCount} sales</p>
                </div>
                <span className="shrink-0 text-sm font-semibold text-ink">{formatMoney(product.price)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Recent Contact Messages */}
      <div className="rounded-2xl border border-ink/8 bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-semibold text-ink">
            <Mail className="h-4 w-4 text-ink/60" />
            Support Inbox
            {newMessagesCount > 0 ? (
              <span className="rounded-full bg-ink px-2 py-0.5 text-[10px] font-semibold text-white">
                {newMessagesCount} new
              </span>
            ) : null}
          </h2>
          <Link href="/admin/messages" className="inline-flex items-center gap-1 text-xs font-medium text-ink/60 hover:text-ink">
            Open inbox <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {recentMessages.map((msg) => (
            <div key={msg.id} className="rounded-xl border border-ink/8 bg-chalk/50 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-semibold text-ink">{msg.subject}</p>
                <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-ink/70">
                  {msg.status}
                </span>
              </div>
              <p className="mt-1 line-clamp-2 text-xs text-ink/60">{msg.message}</p>
              <p className="mt-2 text-[11px] text-ink/45">
                {msg.name} ({msg.email})
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
