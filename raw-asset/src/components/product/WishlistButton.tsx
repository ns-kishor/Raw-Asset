"use client";

import { useState, useTransition } from "react";
import { Heart } from "lucide-react";
import { toggleWishlistAction } from "@/app/actions/wishlist";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";

export function WishlistButton({
  productId,
  initialWishlisted = false,
  size = 40,
  className,
  label = "Save to wishlist",
}: {
  productId: string;
  initialWishlisted?: boolean;
  size?: number;
  className?: string;
  label?: string;
}) {
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [popping, setPopping] = useState(false);
  const [pending, startTransition] = useTransition();
  const toast = useToast();

  return (
    <button
      type="button"
      aria-pressed={wishlisted}
      aria-label={wishlisted ? "Remove from wishlist" : label}
      disabled={pending}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        startTransition(async () => {
          const result = await toggleWishlistAction(productId);
          setWishlisted(result.added);
          setPopping(true);
          window.setTimeout(() => setPopping(false), 260);
          toast.push({
            title: result.added ? "Saved to wishlist" : "Removed from wishlist",
            description: result.message,
            variant: "success",
          });
        });
      }}
      className={cn(
        "group/heart inline-flex items-center justify-center rounded-full border border-ink/8 bg-white/95 text-ink shadow-sm transition-[transform,background-color,color] duration-200 hover:border-ink/20 active:scale-90 disabled:opacity-50",
        className,
      )}
      style={{ width: size, height: size }}
    >
      <Heart
        className={cn("transition-colors", wishlisted ? "fill-[#b42318] text-[#b42318]" : "text-ink/55")}
        style={{
          width: size * 0.48,
          height: size * 0.48,
          animation: popping ? "var(--animate-pop)" : undefined,
        }}
        strokeWidth={1.8}
      />
    </button>
  );
}
