import { redirect } from "next/navigation";
import { AlertTriangle, ArrowLeft, BadgeCheck, Download, Lock, ShieldCheck } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { cartTotals, getCartEntries } from "@/lib/cart";
import { env } from "@/lib/env";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { InfoFlash } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { getSetting } from "@/lib/settings";

export const metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");
  const entries = await getCartEntries(user.id);

  if (entries.length === 0) {
    redirect("/cart");
  }

  const available = entries.filter((entry) => entry.available);
  const totals = cartTotals(available);
  const hasUnavailable = entries.length !== available.length;
  const checkoutNote = await getSetting("checkoutNote");
  const sandbox = env.paymentProvider === "sandbox";

  return (
    <div className="container-page pt-6 sm:pt-8">
      <Breadcrumbs items={[{ name: "Cart", path: "/cart" }, { name: "Checkout", path: "/checkout" }]} />

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-b border-ink/8 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">Checkout</h1>
          <p className="mt-1 text-sm text-ink/55">
            {available.length} item{available.length === 1 ? "" : "s"} · instant delivery
          </p>
        </div>
        <Button href="/cart" variant="ghost" size="sm">
          <ArrowLeft className="h-4 w-4" /> Edit cart
        </Button>
      </div>

      {hasUnavailable ? (
        <div className="mt-4">
          <InfoFlash
            tone="error"
            message="Some items in your cart are no longer available. Remove them from your cart before checkout."
          />
        </div>
      ) : null}

      {!user.emailVerifiedAt ? (
        <div className="mt-4">
          <InfoFlash tone="error" message="Verify your email address before completing a purchase." />
        </div>
      ) : null}

      <div className="mt-7 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <div>
          {hasUnavailable || !user.emailVerifiedAt ? (
            <div className="rounded-2xl border border-ink/8 bg-chalk p-6">
              <p className="text-sm leading-relaxed text-ink/60">
                Checkout is paused until your cart is valid and your email is verified.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {!user.emailVerifiedAt ? (
                  <Button href="/verify-email" size="sm">Verify email</Button>
                ) : null}
                {hasUnavailable ? <Button href="/cart" size="sm" variant="secondary">Review cart</Button> : null}
              </div>
            </div>
          ) : (
            <CheckoutForm
              items={available.map((entry) => ({
                id: entry.item.id,
                name: entry.product.name,
                slug: entry.product.slug,
                licenseName: entry.licenseName,
                price: entry.linePrice,
                image: entry.product.images[0]?.url ?? "/products/placeholder.svg",
              }))}
              subtotal={totals.subtotal}
              discount={totals.discount}
              total={totals.total}
              email={user.email}
              name={user.name}
              sandbox={sandbox}
            />
          )}
        </div>

        <aside className="min-w-0 space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-ink/8 bg-chalk p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <BadgeCheck className="h-4 w-4" /> What happens next
            </h2>
            <ol className="mt-3 space-y-3 text-[13px] leading-relaxed text-ink/60">
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ink text-[10px] font-semibold text-white">1</span>
                Payment is verified by the payment provider.
              </li>
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ink text-[10px] font-semibold text-white">2</span>
                Your order is confirmed and files unlock.
              </li>
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ink text-[10px] font-semibold text-white">3</span>
                Download any time from your library.
              </li>
            </ol>
          </div>

          <div className="rounded-2xl border border-ink/8 bg-white p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <ShieldCheck className="h-4 w-4" /> Secure checkout
            </h2>
            <ul className="mt-3 space-y-2 text-[12.5px] text-ink/55">
              <li className="flex items-start gap-2"><Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink/40" /> Payments are confirmed server-side before files unlock.</li>
              <li className="flex items-start gap-2"><Download className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink/40" /> Download links are signed and expire quickly.</li>
              <li className="flex items-start gap-2"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink/40" /> Digital goods are delivered instantly and are non-refundable once downloaded.</li>
            </ul>
            {checkoutNote ? <p className="mt-3 text-[11.5px] leading-relaxed text-ink/45">{checkoutNote}</p> : null}
          </div>

          <p className="text-center text-xs text-ink/45">
            Need help?{" "}
            <a href="/contact" className="font-medium text-ink/70 underline-offset-2 hover:underline">
              Contact support
            </a>
          </p>
        </aside>
      </div>
    </div>
  );
}
