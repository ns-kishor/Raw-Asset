import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { formatMoney, formatDate } from "@/lib/format";
import { updateOrderStatusAction } from "@/app/actions/admin";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const status = params.status?.trim() ?? "";

  const orders = await db.order.findMany({
    where: status ? { status } : undefined,
    orderBy: { placedAt: "desc" },
    include: {
      items: true,
      payments: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em]">Orders & Payments ({orders.length})</h1>
          <p className="mt-1 text-sm text-ink/55">Inspect purchases, payment providers and update order statuses.</p>
        </div>
        <form className="flex items-center gap-2">
          <select name="status" defaultValue={status} className="field-input h-10 w-auto">
            <option value="">All statuses</option>
            {["PENDING", "PROCESSING", "PAID", "FAILED", "CANCELLED", "REFUNDED"].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <button type="submit" className="h-10 rounded-xl bg-ink px-4 text-sm font-medium text-white">Filter</button>
        </form>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-ink/8 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-ink/8 bg-chalk/60 text-[11px] uppercase tracking-wider text-ink/50">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status Control</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/6">
            {orders.map((order) => (
              <tr key={order.id} className="align-top hover:bg-chalk/30">
                <td className="px-4 py-3">
                  <p className="font-semibold text-ink">{order.number}</p>
                  <p className="text-[11px] text-ink/45">{formatDate(order.placedAt)}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="text-ink/85">{order.customerName}</p>
                  <p className="text-[11px] text-ink/45">{order.customerEmail}</p>
                </td>
                <td className="px-4 py-3 text-xs text-ink/70">
                  {order.items.map((item) => (
                    <div key={item.id}>{item.productName}</div>
                  ))}
                </td>
                <td className="px-4 py-3 text-xs text-ink/65">
                  {order.payments[0]?.provider ?? order.provider ?? "—"}
                  <span className="block text-[10px] text-ink/45">{order.payments[0]?.status ?? "—"}</span>
                </td>
                <td className="px-4 py-3 font-semibold text-ink">{formatMoney(order.total)}</td>
                <td className="px-4 py-3">
                  <form action={updateOrderStatusAction} className="inline-flex items-center gap-1.5">
                    <input type="hidden" name="id" value={order.id} />
                    <select name="status" defaultValue={order.status} className="rounded-lg border border-ink/12 bg-white px-2 py-1 text-xs font-medium">
                      {["PENDING", "PROCESSING", "PAID", "FAILED", "CANCELLED", "REFUNDED"].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <button type="submit" className="rounded-lg bg-ink px-2.5 py-1 text-xs font-medium text-white hover:bg-ink/88">
                      Save
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
