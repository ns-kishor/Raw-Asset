import { BadgeCheck } from "lucide-react";
import { Stars } from "@/components/ui/Stars";
import { formatDate } from "@/lib/format";

export type ReviewView = {
  id: string;
  rating: number;
  title: string | null;
  body: string;
  verified: boolean;
  createdAt: Date;
  user: { name: string };
};

export function ReviewSummary({
  rating,
  count,
  distribution,
}: {
  rating: number;
  count: number;
  distribution: number[];
}) {
  if (count === 0) {
    return (
      <p className="text-sm text-ink/50">
        No reviews yet. Reviews appear only from customers who purchased this asset.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-8">
      <div className="flex items-center gap-3">
        <span className="text-5xl font-semibold tracking-tight">{rating.toFixed(1)}</span>
        <div>
          <Stars rating={rating} size={16} />
          <p className="mt-1 text-xs text-ink/50">{count} verified review{count === 1 ? "" : "s"}</p>
        </div>
      </div>
      <div className="min-w-0 flex-1 space-y-1.5">
        {distribution
          .map((value, index) => ({ stars: index + 1, count: value }))
          .reverse()
          .map((row) => {
            const percent = count > 0 ? (row.count / count) * 100 : 0;
            return (
              <div key={row.stars} className="flex items-center gap-2 text-[11px] text-ink/55">
                <span className="w-6">{row.stars} ★</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/8">
                  <div className="h-full rounded-full bg-ink/70" style={{ width: `${percent}%` }} />
                </div>
                <span className="w-5 text-right">{row.count}</span>
              </div>
            );
          })}
      </div>
    </div>
  );
}

export function ReviewList({ reviews }: { reviews: ReviewView[] }) {
  if (reviews.length === 0) return null;
  return (
    <div className="divide-y divide-ink/8">
      {reviews.map((review) => (
        <article key={review.id} className="py-5 first:pt-0 last:pb-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Stars rating={review.rating} size={13} />
            {review.verified ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1c6b3c]">
                <BadgeCheck className="h-3.5 w-3.5" /> Verified purchase
              </span>
            ) : null}
            <span className="text-[11px] text-ink/40">{formatDate(review.createdAt)}</span>
          </div>
          {review.title ? <h4 className="mt-2 text-sm font-semibold tracking-tight">{review.title}</h4> : null}
          <p className="mt-1.5 text-sm leading-relaxed text-ink/65">{review.body}</p>
          <p className="mt-2 text-[11px] font-medium text-ink/45">{review.user.name}</p>
        </article>
      ))}
    </div>
  );
}
