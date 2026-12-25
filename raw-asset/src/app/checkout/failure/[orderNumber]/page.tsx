import { notFound, redirect } from "next/navigation";
import { AlertTriangle, ArrowLeft, RefreshCcw, ShieldAlert } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getOrderDetail } from "@/lib/library";
import { Button } from "@/components/ui/Button";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { formatMoney } from "@/lib/format";

export const metadata = {
  title: "Payment not completed",
  robots: { index: false, follow: false },
};

type PageProps = { params: Promise<{ orderNumber: string }>; searchParams: Promise<{ pending?: string }> };

export default async function CheckoutFailurePage({ params, searchParams }: PageProps) {
  const { orderNumber } = await params;
  const sp = await searchParams;
  const user = await requireUser(`/checkout/failure/${orderNumber}`);

  const order = await getOrderDetail(orderNumber, user.id);
  if (!order) notFound();
  if (order.status === "PAID") redirect(`/checkout/success/${orderNumber}`);

  const payment = order.payments[0];
  const needsAction = sp.pending === "1" && order.status === "PENDING";

  return (
    <div className="container-page pt-10 sm:pt-14">
      <Breadcrumbs
        items={[
          { name: "Checkout", path: "/checkout" },
          { name: "Payment not completed", path: `/checkout/failure/${orderNumber}` },
        ]}
      />

      <div className="mx-auto max-w-2xl">
        <div className="text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#fdf0ee]">
            <AlertTriangle className="h-8 w-8 text-[#b42318]" />
          </span>
          <h1 className="mt-5 text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
            {needsAction ? "Additional authentication needed" : "Payment wasn’t completed"}
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink/55">
            {needsAction
              ? "Your bank requires extra verification before this payment can complete. No money has been taken yet."
              : "Your card was declined or the payment could not be verified. No money was taken and no files were unlocked."}
          </p>
          <p className="mt-3 text-xs font-medium text-ink/45">Order {order.number}</p>
        </div>

        <div className="mt-8 rounded-2xl border border-ink/8 bg-white p-5 sm:p-6">
          <h2 className="text-sm font-semibold">Order summary</h2>
          <ul className="mt-3 divide-y divide-ink/6">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium">{item.productName}</p>
                  {item.licenseName ? <p className="text-[11px] text-ink/45">{item.licenseName}</p> : null}
                </div>
                <span className="text-[13px] font-semibold">{formatMoney(item.price)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex items-center justify-between border-t border-ink/8 pt-3 text-[15px] font-semibold">
            <span>Total</span>
            <span>{formatMoney(order.total)}</span>
          </div>

          {payment?.status === "FAILED" ? (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#f0cdc9] bg-[#fdf4f3] p-3 text-xs leading-relaxed text-[#b42318]">
              <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                The payment provider declined this transaction. Try another card or contact your
                bank if the problem persists.
              </span>
            </div>
          ) : null}

          <div className="mt-5 flex flex-wrap gap-2.5">
            <Button href="/checkout">
              <RefreshCcw className="h-4 w-4" /> Try again
            </Button>
            <Button href="/cart" variant="secondary">
              <ArrowLeft className="h-4 w-4" /> Review cart
            </Button>
            <Button href="/contact" variant="ghost">
              Contact support
            </Button>
          </div>

          <p className="mt-4 text-[11.5px] leading-relaxed text-ink/45">
            Your cart items are still saved. If the payment keeps failing, contact us at{" "}
            {process.env.SUPPORT_EMAIL ?? "support@rawasset.com"} and we&apos;ll help you complete
            the order.
          </p>
        </div>
      </div>
    </div>
  );
}
