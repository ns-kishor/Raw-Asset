import Link from "next/link";
import { ArrowRight, Lock, ShoppingBag, Trash2 } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { cartTotals, getCartEntries } from "@/lib/cart";
import { clearCartFormAction } from "@/app/actions/cart";
import { CartItemRow } from "@/components/cart/CartItemRow";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { InfoFlash } from "@/components/ui/Toast";
import { formatMoney, pluralize } from "@/lib/format";

export const metadata = {
  title: "Your cart",
  robots: { index: false, follow: false },
};

export default async function CartPage() {
  const user = await requireUser("/cart");
  const entries = await getCartEntries(user.id);
  const totals = cartTotals(entries);

  if (entries.length === 0) {
    return (
      <div className="container-page pt-8 sm:pt-10">
        <Breadcrumbs items={[{ name: "Cart", path: "/cart" }]} />
        <div className="mx-auto mt-10 max-w-xl">
          <EmptyState
            icon={ShoppingBag}
            title="Your cart is waiting for something great."
            description="Add a template, UI kit or resource and it will be waiting here when you come back."
            action={{ label: "Explore Products", href: "/explore" }}
          />
          <p className="mt-4 text-center text-xs text-ink/45">
            Looking for something you saved? <Link href="/wishlist" className="font-medium text-ink/70 underline-offset-2 hover:underline">Open your wishlist</Link>
          </p>
        </div>
      </div>
    );
  }

  const unavailableCount = entries.filter((entry) => !entry.available).length;

  return (
    <div className="container-page pt-6 sm:pt-8">
      <Breadcrumbs items={[{ name: "Cart", path: "/cart" }]} />

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-b border-ink/8 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">Your cart</h1>
          <p className="mt-1 text-sm text-ink/55">
            {totals.count} {pluralize(totals.count, "digital asset")} · instant delivery after checkout
          </p>
        </div>
        <form action={clearCartFormAction}>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium text-ink/45 transition-colors hover:bg-chalk hover:text-[#b42318]"
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear cart
          </button>
        </form>
      </div>

      {unavailableCount > 0 ? (
        <div className="mt-4">
          <InfoFlash
            tone="error"
            message={`${unavailableCount} item${unavailableCount === 1 ? " is" : "s are"} no longer available. Remove ${unavailableCount === 1 ? "it" : "them"} to continue to checkout.`}
          />
        </div>
      ) : null}

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:gap-12">
        <div className="divide-y divide-ink/8">
          {entries.map((entry) => (
            <CartItemRow
              key={entry.item.id}
              itemId={entry.item.id}
              name={entry.product.name}
              slug={entry.product.slug}
              image={entry.product.images[0]?.url ?? "/products/placeholder.svg"}
              price={entry.linePrice}
              originalPrice={entry.lineOriginalPrice}
              licenseName={entry.licenseName}
              licenses={entry.licenses}
              selectedLicenseId={entry.item.licenseId}
              available={entry.available}
            />
          ))}
        </div>

        <aside className="min-w-0">
          <div className="rounded-2xl border border-ink/8 bg-white p-5 lg:sticky lg:top-24">
            <h2 className="text-sm font-semibold">Order summary</h2>
            <dl className="mt-3 space-y-2 text-[13px]">
              <div className="flex justify-between text-ink/55">
                <dt>Subtotal</dt>
                <dd>{formatMoney(totals.subtotal)}</dd>
              </div>
              {totals.discount > 0 ? (
                <div className="flex justify-between text-[#1c6b3c]">
                  <dt>Discount</dt>
                  <dd>−{formatMoney(totals.discount)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between border-t border-ink/8 pt-2.5 text-[15px] font-semibold">
                <dt>Total</dt>
                <dd>{formatMoney(totals.total)}</dd>
              </div>
            </dl>

            {unavailableCount > 0 ? (
              <div className="mt-4 rounded-xl border border-[#f0cdc9] bg-[#fdf4f3] p-3 text-xs leading-relaxed text-[#b42318]">
                Remove unavailable items to continue.
              </div>
            ) : (
              <Button href="/checkout" size="lg" className="mt-5 w-full">
                <Lock className="h-4 w-4" /> Proceed to Checkout
              </Button>
            )}

            <Link
              href="/explore"
              className="mt-3 flex items-center justify-center gap-1 text-xs font-medium text-ink/55 transition-colors hover:text-ink"
            >
              Continue shopping <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            <div className="mt-4 space-y-1.5 border-t border-ink/8 pt-4 text-[11px] text-ink/45">
              <p>Prices include all applicable taxes.</p>
              <p>Files unlock in your account after payment is verified.</p>
              <p>Secure checkout · payments verified server-side.</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
