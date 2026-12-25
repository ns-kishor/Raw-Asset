"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ShoppingBag, ShieldCheck, Download, ArrowRight } from "lucide-react";
import { MobilePurchaseBar } from "@/components/product/MobilePurchaseBar";
import { Button } from "@/components/ui/Button";
import { Price } from "@/components/ui/Price";
import { Badge } from "@/components/ui/Badge";
import { WishlistButton } from "@/components/product/WishlistButton";
import { useToast } from "@/components/ui/Toast";
import { addToCartAction } from "@/app/actions/cart";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/format";

export type LicenseOption = {
  licenseId: string;
  price: number;
  isDefault: boolean;
  license: {
    code: string;
    name: string;
    shortName: string;
    description: string;
    commercialUse: boolean;
  };
};

export function ProductActions({
  productId,
  slug,
  basePrice,
  originalPrice,
  licenses,
  owned,
  wishlisted,
  autoAction,
}: {
  productId: string;
  slug: string;
  basePrice: number;
  originalPrice: number | null;
  licenses: LicenseOption[];
  owned: boolean;
  wishlisted: boolean;
  autoAction: string | null;
}) {
  const router = useRouter();
  const toast = useToast();
  const defaultLicense = licenses.find((entry) => entry.isDefault) ?? licenses[0];
  const [selectedId, setSelectedId] = useState(defaultLicense?.licenseId ?? null);
  const [pending, startTransition] = useTransition();
  const autoRan = useRef(false);
  const actionsRef = useRef<HTMLDivElement>(null);

  const selected = licenses.find((entry) => entry.licenseId === selectedId) ?? defaultLicense;
  const price = selected?.price ?? basePrice;
  const isPersonal = selected?.license.code === "PERSONAL";
  const personalOriginal = isPersonal ? originalPrice : null;

  useEffect(() => {
    if (!autoAction || autoRan.current) return;
    autoRan.current = true;
    startTransition(async () => {
      if (autoAction === "wishlist") {
        const { toggleWishlistAction } = await import("@/app/actions/wishlist");
        const result = await toggleWishlistAction(productId);
        toast.push({ title: result.added ? "Saved to wishlist" : "Removed from wishlist", description: result.message });
        router.replace(`/product/${slug}`);
        return;
      }
      const result = await addToCartAction(productId, selectedId, autoAction === "buy" ? "buy" : "cart");
      if (!result.ok) {
        toast.push({ title: "Could not add to cart", description: result.message, variant: "error" });
      } else {
        toast.push({ title: "Added to cart", description: result.message });
      }
      router.replace(`/product/${slug}`);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (owned) {
    return (
      <>
        <div ref={actionsRef} className="mt-6 rounded-2xl border border-ink/10 bg-chalk p-4">
          <p className="flex items-center gap-2 text-sm font-medium text-ink">
            <ShieldCheck className="h-4.5 w-4.5 text-[#1c6b3c]" /> Already in your library
          </p>
          <p className="mt-1 text-[13px] text-ink/55">
            You own this asset. Download the latest version any time from your account.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button href="/account/downloads" size="md">
              <Download className="h-4 w-4" /> Download
            </Button>
            <WishlistButton productId={productId} initialWishlisted={wishlisted} size={40} />
          </div>
        </div>
        <MobilePurchaseBar
          productId={productId}
          price={price}
          originalPrice={null}
          licenseId={selectedId}
          owned
          anchorRef={actionsRef}
        />
      </>
    );
  }

  return (
    <div>
      <div className="mt-5 flex flex-wrap items-end gap-x-3 gap-y-1">
        <Price price={price} originalPrice={personalOriginal} size="lg" />
        {licenses.length > 1 ? (
          <span className="pb-1 text-xs text-ink/45">{selected?.license.shortName} license</span>
        ) : null}
      </div>

      {licenses.length > 1 ? (
        <fieldset className="mt-5">
          <legend className="text-[13px] font-medium text-ink/70">Choose a license</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {licenses.map((entry) => {
              const inputId = `license-${entry.license.code}`;
              const active = entry.licenseId === selectedId;
              return (
                <label
                  key={entry.licenseId}
                  htmlFor={inputId}
                  className={cn(
                    "flex cursor-pointer flex-col rounded-xl border p-3 transition-[border-color,background-color] duration-200",
                    active ? "border-ink bg-chalk" : "border-ink/12 hover:border-ink/25",
                  )}
                >
                  <input
                    id={inputId}
                    type="radio"
                    name="license"
                    value={entry.licenseId}
                    checked={active}
                    onChange={() => setSelectedId(entry.licenseId)}
                    className="sr-only"
                  />
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-medium">{entry.license.shortName}</span>
                    <span className="text-[13px] font-semibold">{formatMoney(entry.price)}</span>
                  </span>
                  <span className="mt-1 text-[11px] leading-snug text-ink/50">
                    {entry.license.description}
                  </span>
                </label>
              );
            })}
          </div>
          <p className="mt-2 text-[11px] text-ink/40">
            Full license terms are shown below and before purchase.
          </p>
        </fieldset>
      ) : null}

      <div ref={actionsRef} className="mt-6 flex flex-wrap items-center gap-2.5">
        <Button
          size="lg"
          onClick={() =>
            startTransition(async () => {
              const result = await addToCartAction(productId, selectedId, "cart");
              if (!result.ok) {
                toast.push({ title: "Could not add to cart", description: result.message, variant: "error" });
              } else {
                toast.push({ title: "Added to cart", description: result.message });
                router.refresh();
              }
            })
          }
          loading={pending}
          className="flex-1 sm:flex-none"
        >
          <ShoppingBag className="h-4 w-4" /> Add to Cart
        </Button>
        <Button
          size="lg"
          variant="secondary"
          onClick={() =>
            startTransition(async () => {
              const result = await addToCartAction(productId, selectedId, "buy");
              if (!result.ok) {
                toast.push({ title: "Could not start checkout", description: result.message, variant: "error" });
              }
            })
          }
          loading={pending}
          className="flex-1 sm:flex-none"
        >
          Buy Now <ArrowRight className="h-4 w-4" />
        </Button>
        <WishlistButton productId={productId} initialWishlisted={wishlisted} size={48} className="h-12!" />
      </div>

      <div className="mt-5 space-y-2.5 border-t border-ink/8 pt-4 text-[12px] text-ink/55">
        <p className="flex items-center gap-2">
          <Download className="h-4 w-4 shrink-0 text-ink/45" /> Instant download after checkout
        </p>
        <p className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0 text-ink/45" /> Free updates for as long as the product exists
        </p>
        <p className="flex flex-wrap items-center gap-2">
          <Badge variant="linen" className="whitespace-nowrap px-2 py-0.5">Secure checkout</Badge>
          <span>Payments are verified server-side before files unlock.</span>
        </p>
      </div>

      <MobilePurchaseBar
        productId={productId}
        price={price}
        originalPrice={personalOriginal}
        licenseId={selectedId}
        owned={owned}
        anchorRef={actionsRef}
      />
    </div>
  );
}
