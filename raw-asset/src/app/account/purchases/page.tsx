import { FileArchive, ShoppingBag } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getUserOrders } from "@/lib/library";
import { db } from "@/lib/db";
import { OrderStatusBadge } from "@/components/dashboard/OrderStatusBadge";
import { DownloadButton } from "@/components/dashboard/DownloadButton";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { formatDate, formatBytes, formatMoney } from "@/lib/format";

export const metadata = { title: "My purchases" };

type SearchParams = Promise<{ page?: string }>;

export default async function PurchasesPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const user = await requireUser("/account/purchases");
  const page = Math.max(1, Number(sp.page ?? 1));
  const { orders, pages, total } = await getUserOrders(user.id, page, 8);

  const files = await Promise.all(
    orders.flatMap((order) =>
      order.items.map((item) =>
        db.productFile.findFirst({
          where: { productId: item.productId },
          orderBy: { createdAt: "desc" },
        }),
      ),
    ),
  );
  const fileMap = new Map<string, (typeof files)[number]>();
  let cursor = 0;
  for (const order of orders) {
    for (const item of order.items) {
      const file = files[cursor++];
      if (file) fileMap.set(`${order.id}:${item.id}`, file);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-ink/8 pb-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">My purchases</h2>
          <p className="mt-0.5 text-sm text-ink/55">
            {total} order{total === 1 ? "" : "s"} · downloads stay available forever
          </p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={ShoppingBag}
            title="No purchases yet"
            description="Everything you buy appears here with a permanent download button."
            action={{ label: "Explore assets", href: "/explore" }}
          />
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {orders.map((order) => (
            <article key={order.id} className="overflow-hidden rounded-2xl border border-ink/8 bg-white">
              <header className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/6 bg-chalk/60 px-4 py-3">
                <div>
                  <p className="text-[13px] font-semibold">Order {order.number}</p>
                  <p className="text-[11px] text-ink/45">
                    Placed {formatDate(order.placedAt)}
                    {order.paidAt ? ` · paid ${formatDate(order.paidAt)}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <OrderStatusBadge status={order.status} />
                  <span className="text-[13px] font-semibold">{formatMoney(order.total)}</span>
                </div>
              </header>

              <ul className="divide-y divide-ink/6">
                {order.items.map((item) => {
                  const file = fileMap.get(`${order.id}:${item.id}`);
                  return (
                    <li key={item.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.product.images[0]?.url ?? "/products/placeholder.svg"}
                        alt=""
                        width={56}
                        height={42}
                        className="h-11 w-[52px] rounded-lg border border-ink/8 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium">{item.productName}</p>
                        <p className="text-[11px] text-ink/45">
                          {item.licenseName ?? "Personal License"}
                          {file ? ` · ${file.format} · ${formatBytes(file.sizeBytes)}` : ""}
                        </p>
                      </div>
                      <span className="text-[12.5px] font-medium">{formatMoney(item.price)}</span>
                      {order.status === "PAID" && file ? (
                        <DownloadButton fileId={file.id} orderId={order.id} size="sm" variant="outline" />
                      ) : null}
                    </li>
                  );
                })}
              </ul>

              {order.status === "FAILED" ? (
                <p className="border-t border-ink/6 bg-[#fdf8f7] px-4 py-2.5 text-[11.5px] text-[#b42318]">
                  This payment failed. No files were unlocked.
                </p>
              ) : null}
              {order.status === "PAID" ? (
                <p className="flex items-center gap-1.5 border-t border-ink/6 px-4 py-2.5 text-[11px] text-ink/45">
                  <FileArchive className="h-3.5 w-3.5" /> A receipt and download links were emailed to you.
                </p>
              ) : null}
            </article>
          ))}

          <Pagination page={page} pages={pages} basePath="/account/purchases" className="pt-4" />
        </div>
      )}
    </div>
  );
}
