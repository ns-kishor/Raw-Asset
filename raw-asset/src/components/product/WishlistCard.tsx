"use client";

import { useTransition } from "react";
import { Heart, ShoppingCart } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { moveToCartAction } from "@/app/actions/cart";
import { toggleWishlistAction } from "@/app/actions/wishlist";
import { formatMoney } from "@/lib/format";

export function WishlistCard({
  productId,
  slug,
  name,
  image,
  categoryName,
  price,
  originalPrice,
  inCart,
  available,
}: {
  productId: string;
  slug: string;
  name: string;
  image: string;
  categoryName: string;
  price: number;
  originalPrice: number | null;
  inCart: boolean;
  available: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const toast = useToast();

  return (
    <div className="group flex h-full flex-col">
      <div className="relative">
        <a href={`/product/${slug}`} className="block overflow-hidden rounded-2xl border border-ink/8 bg-linen">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image}
            alt={name}
            width={1200}
            height={900}
            loading="lazy"
            className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </a>
        {!available ? (
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#b42318]">
            Unavailable
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col px-0.5 pt-3.5">
        <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink/40">{categoryName}</p>
        <h3 className="mt-1 line-clamp-2 text-[15px] font-medium leading-snug">
          <a href={`/product/${slug}`} className="hover:text-ink/70">{name}</a>
        </h3>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-[15px] font-semibold">{formatMoney(price)}</span>
          {originalPrice && originalPrice > price ? (
            <span className="text-xs text-ink/40 line-through">{formatMoney(originalPrice)}</span>
          ) : null}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {inCart ? (
            <a
              href="/cart"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-ink px-4 text-[13px] font-medium text-white"
            >
              <ShoppingCart className="h-4 w-4" /> In cart
            </a>
          ) : (
            <button
              type="button"
              disabled={pending || !available}
              onClick={() =>
                startTransition(async () => {
                  const result = await moveToCartAction(productId);
                  toast.push({
                    title: result.ok ? "Moved to cart" : "Could not add to cart",
                    description: result.message,
                    variant: result.ok ? "success" : "error",
                  });
                })
              }
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-ink px-4 text-[13px] font-medium text-white transition-colors hover:bg-ink/88 disabled:opacity-50"
            >
              <ShoppingCart className="h-4 w-4" /> Move to cart
            </button>
          )}
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                const result = await toggleWishlistAction(productId);
                toast.push({ title: "Removed from wishlist", description: result.message });
              })
            }
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-ink/12 bg-white px-4 text-[13px] font-medium text-ink/60 transition-colors hover:border-ink/25 hover:text-ink disabled:opacity-50"
          >
            <Heart className="h-4 w-4" /> Remove
          </button>
        </div>
      </div>
    </div>
  );
}
