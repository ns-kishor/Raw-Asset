import { Star } from "lucide-react";
import { cn } from "@/lib/cn";

export function Stars({
  rating,
  className,
  size = 14,
}: {
  rating: number;
  className?: string;
  size?: number;
}) {
  const rounded = Math.round(rating * 2) / 2;
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} aria-hidden>
      {[1, 2, 3, 4, 5].map((index) => {
        const filled = rounded >= index;
        const half = !filled && rounded >= index - 0.5;
        return (
          <span key={index} className="relative inline-flex">
            <Star style={{ width: size, height: size }} className="text-ink/18" strokeWidth={1.6} />
            {(filled || half) && (
              <Star
                style={{ width: size, height: size }}
                className={cn(
                  "absolute inset-0 fill-ink text-ink",
                  half ? "[clip-path:inset(0_50%_0_0)]" : "",
                )}
                strokeWidth={1.6}
              />
            )}
          </span>
        );
      })}
    </span>
  );
}

export function RatingSummary({
  rating,
  count,
  className,
  size = 13,
}: {
  rating: number;
  count: number;
  className?: string;
  size?: number;
}) {
  if (count === 0) {
    return (
      <span className={cn("text-xs text-ink/45", className)}>No reviews yet</span>
    );
  }
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs text-ink/60", className)}>
      <Stars rating={rating} size={size} />
      <span className="font-medium text-ink/80">{rating.toFixed(1)}</span>
      <span>({count})</span>
    </span>
  );
}
