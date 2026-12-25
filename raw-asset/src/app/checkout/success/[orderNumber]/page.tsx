import { notFound, redirect } from "next/navigation";
import { BadgeCheck, ArrowRight, Download, Mail } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getOrderDetail } from "@/lib/library";
import { db } from "@/lib/db";
import { DownloadButton } from "@/components/dashboard/DownloadButton";
import { Button } from "@/components/ui/Button";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { formatBytes, formatMoney, formatOrdinalDate } from "@/lib/format";

export const metadata = {
  title: "Order confirmed",
  robots: { index: false, follow: false },
};

type PageProps = { params: Promise<{ orderNumber: string }> };

export default async function CheckoutSuccessPage({ params }: PageProps) {
  const { orderNumber } = await params;
  const user = await requireUser(`/checkout/success/${orderNumber}`);

  const order = await getOrderDetail(orderNumber, user.id);
  if (!order) notFound();
  if (order.status === "FAILED") redirect(`/checkout/failure/${orderNumber}`);
  if (order.status !== "PAID") redirect(`/checkout/failure/${orderNumber}?pending=1`);

  const files = await Promise.all(
    order.items.map((item) =>
      db.productFile.findFirst({
        where: { productId: item.productId },
        orderBy: { createdAt: "desc" },
      }),
    ),
  );

  const payment = order.payments[0];

  return (
    <div className="container-page pt-10 sm:pt-14">
      <Breadcrumbs items={[{ name: "Checkout", path: "/checkout" }, { name: "Order confirmed", path: `/checkout/success/${order.number}` }]} />

      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#e7f4ec]">
            <BadgeCheck className="h-8 w-8 text-[#1c6b3c]" />
          </span>
          <h1 className="mt-5 text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
            Payment confirmed
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink/55">
            Thank you, {order.customerName.split(" ")[0]}. Your order is complete and the files are
            already in your library.
          </p>
          <p className="mt-3 text-xs font-medium text-ink/45">
            Order {order.number} · {formatOrdinalDate(order.paidAt ?? order.placedAt)}
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-ink/8 bg-white p-5 sm:p-6">
          <h2 className="text-sm font-semibold">Your downloads</h2>
          <ul className="mt-3 divide-y divide-ink/6">
            {order.items.map((item, index) => {
              const file = files[index];
              return (
                <li key={item.id} className="flex flex-wrap items-center gap-3 py-3.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.product.images[0]?.url ?? "/products/placeholder.svg"}
                    alt=""
                    width={64}
                    height={48}
                    className="h-12 w-16 rounded-lg border border-ink/8 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium">{item.productName}</p>
                    <p className="text-[11px] text-ink/45">
                      {item.licenseName ?? "Personal License"}
                      {file ? ` · ${file.format} · ${formatBytes(file.sizeBytes)}` : ""}
                    </p>
                  </div>
                  {file ? (
                    <DownloadButton fileId={file.id} orderId={order.id} size="sm" />
                  ) : null}
                </li>
              );
            })}
          </ul>

          <dl className="mt-3 space-y-1.5 border-t border-ink/8 pt-3 text-[13px]">
            <div className="flex justify-between text-ink/55">
              <dt>Payment method</dt>
              <dd className="capitalize">{payment?.method ?? "card"} · {payment?.provider ?? "sandbox"}</dd>
            </div>
            <div className="flex justify-between font-semibold">
              <dt>Total paid</dt>
              <dd>{formatMoney(order.total)}</dd>
            </div>
          </dl>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <Button href="/account/downloads">
              <Download className="h-4 w-4" /> Go to my downloads
            </Button>
            <Button href="/explore" variant="secondary">
              Continue exploring <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <p className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-ink/45">
          <Mail className="h-3.5 w-3.5" /> A receipt and download links were sent to {order.customerEmail}.
        </p>
      </div>
    </div>
  );
}
