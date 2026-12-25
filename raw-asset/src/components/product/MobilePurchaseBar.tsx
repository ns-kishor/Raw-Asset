"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Download, ShoppingBag } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { addToCartAction } from "@/app/actions/cart";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/cn";

/**
 * Sticky bottom bar shown on phones while the main purchase panel is scrolled
 * out of view. Keeps the price and primary action one tap away at all times.
 */
export function MobilePurchaseBar({
  productId,
  price,
  originalPrice,
  licenseId,
  owned,
  anchorRef,
}: {
  productId: string;
  price: number;
  originalPrice: number | null;
  licenseId: string | null;
  owned: boolean;
  anchorRef: React.RefObject<HTMLElement | null>;
}) {
  const toast = useToast();
  const [visible, setVisible] = useState(false);
  const [pending, setPending] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      // Show the bar once the purchase panel has scrolled above the viewport.
      const rect = anchor.getBoundingClientRect();
      setVisible(rect.bottom < 16);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [anchorRef]);

  if (owned) {
    return (
      <div
        ref={barRef}
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 border-t border-ink/8 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur transition-transform duration-300 lg:hidden",
          visible ? "translate-y-0" : "invisible translate-y-full",
        )}
      >
        <div className="container-page flex items-center gap-3 py-3">
          <p className="min-w-0 flex-1 truncate text-[13px] font-medium">Already in your library</p>
          <a
            href="/account/downloads"
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-ink px-4 text-[13px] font-medium text-white"
          >
            <Download className="h-4 w-4" /> Downloads
          </a>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={barRef}
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-ink/8 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-16px_rgba(10,10,10,0.25)] backdrop-blur transition-transform duration-300 lg:hidden",
        visible ? "translate-y-0" : "invisible translate-y-full",
      )}
    >
      <div className="container-page flex items-center gap-3 py-3">
        <div className="min-w-0">
          <p className="text-[15px] font-semibold tabular-nums">
            {formatMoney(price)}
            {originalPrice && originalPrice > price ? (
              <span className="ml-1.5 text-xs font-normal text-ink/40 line-through">
                {formatMoney(originalPrice)}
              </span>
            ) : null}
          </p>
          <p className="text-[10.5px] text-ink/45">Instant download</p>
        </div>
        <button
          type="button"
          disabled={pending}
          onClick={async () => {
            setPending(true);
            try {
              const result = await addToCartAction(productId, licenseId, "cart");
              if (!result.ok) {
                toast.push({ title: "Could not add to cart", description: result.message, variant: "error" });
              } else {
                toast.push({ title: "Added to cart", description: result.message });
              }
            } finally {
              setPending(false);
            }
          }}
          className="ml-auto inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-ink px-5 text-sm font-medium text-white transition-colors hover:bg-ink/88 active:scale-[0.98] disabled:opacity-60"
        >
          {pending ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
          {pending ? "Adding…" : "Add to Cart"}
        </button>
      </div>
    </div>
  );
}
