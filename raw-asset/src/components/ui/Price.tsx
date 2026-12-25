import { cn } from "@/lib/cn";
import { discountPercent } from "@/lib/format";

export function Price({
  price,
  originalPrice,
  size = "md",
  className,
}: {
  price: number;
  originalPrice?: number | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const sizes = {
    sm: "text-sm",
    md: "text-[15px]",
    lg: "text-2xl",
  };
  const percent = discountPercent(price, originalPrice);
  return (
    <span className={cn("inline-flex flex-wrap items-baseline gap-2", className)}>
      <span className={cn("font-semibold tracking-tight", sizes[size])}>
        {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(price / 100)}
      </span>
      {originalPrice && originalPrice > price ? (
        <>
          <span className={cn("text-ink/40 line-through", size === "lg" ? "text-base" : "text-xs")}>
            {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(originalPrice / 100)}
          </span>
          {percent ? (
            <span className="rounded-full bg-linen px-2 py-0.5 text-[11px] font-medium text-ink/70">
              −{percent}%
            </span>
          ) : null}
        </>
      ) : null}
    </span>
  );
}
