import { Trash2, Star } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { deleteReviewAction } from "@/app/actions/admin";

export default async function AdminReviewsPage() {
  await requireAdmin();

  const reviews = await db.review.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      product: { select: { name: true, slug: true } },
      user: { select: { name: true, email: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.02em]">Reviews ({reviews.length})</h1>
        <p className="mt-1 text-sm text-ink/55">Moderate verified customer reviews. Deleting updates product rating averages automatically.</p>
      </div>

      <div className="space-y-3">
        {reviews.map((review) => (
          <div key={review.id} className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-ink/8 bg-white p-5">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-ink px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  <Star className="h-3 w-3 fill-white" /> {review.rating}/5
                </span>
                <span className="text-sm font-semibold text-ink">{review.product.name}</span>
                <span className="text-xs text-ink/45">· {formatDate(review.createdAt)}</span>
              </div>
              {review.title ? <p className="mt-2 text-sm font-medium text-ink">{review.title}</p> : null}
              <p className="mt-1 text-sm leading-relaxed text-ink/70">{review.body}</p>
              <p className="mt-2 text-xs text-ink/45">
                By {review.user.name} ({review.user.email})
              </p>
            </div>
            <form action={deleteReviewAction}>
              <input type="hidden" name="id" value={review.id} />
              <button type="submit" className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#f2c6c2] bg-[#fdf4f3] px-3 text-xs font-semibold text-[#b42318] hover:bg-[#fae6e4]">
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </form>
          </div>
        ))}
        {reviews.length === 0 ? (
          <div className="rounded-2xl border border-ink/8 bg-white p-10 text-center text-sm text-ink/45">
            No reviews yet.
          </div>
        ) : null}
      </div>
    </div>
  );
}
