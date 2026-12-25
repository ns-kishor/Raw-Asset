"use client";

import { useEffect, useState, useActionState } from "react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Input";
import { submitReviewAction, type ReviewActionState } from "@/app/actions/reviews";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/cn";

export function ReviewForm({
  productId,
  orderItemId,
}: {
  productId: string;
  orderItemId: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [state, formAction, pending] = useActionState<ReviewActionState, FormData>(
    submitReviewAction,
    null,
  );
  const submitted = Boolean(state?.success);

  useEffect(() => {
    if (state?.success) {
      toast.push({ title: "Review published", description: state.success });
      router.refresh();
    } else if (state?.error) {
      toast.push({ title: "Could not publish review", description: state.error, variant: "error" });
    }
  }, [state, toast, router]);

  if (submitted) {
    return (
      <div className="rounded-2xl border border-[#cfe6d8] bg-[#f1f8f4] p-4 text-sm text-[#1c6b3c]">
        {state?.success ?? "Thanks — your review is live."}
      </div>
    );
  }

  return (
    <form
      action={formAction}
      className="rounded-2xl border border-ink/8 bg-chalk/60 p-4 sm:p-5"
    >
      <p className="text-sm font-medium">Share your experience</p>
      <p className="mt-0.5 text-xs text-ink/50">Verified purchase · one review per product</p>

      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="orderItemId" value={orderItemId} />

      <div className="mt-4">
        <span className="field-label">Your rating</span>
        <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={rating === value}
              aria-label={`${value} star${value === 1 ? "" : "s"}`}
              onMouseEnter={() => setHover(value)}
              onMouseLeave={() => setHover(0)}
              onClick={() => setRating(value)}
              className="rounded-md p-0.5 transition-transform hover:scale-110"
            >
              <Star
                className={cn(
                  "h-6 w-6 transition-colors",
                  (hover || rating) >= value ? "fill-ink text-ink" : "text-ink/20",
                )}
              />
            </button>
          ))}
        </div>
      </div>

      <input type="hidden" name="rating" value={rating} />

      <div className="mt-4 space-y-3">
        <Field label="Title" htmlFor="review-title" hint="optional">
          <Input id="review-title" name="title" maxLength={80} placeholder="Sum up your experience" />
        </Field>
        <Field label="Review" htmlFor="review-body" error={state?.error ?? undefined}>
          <Textarea
            id="review-body"
            name="body"
            required
            minLength={10}
            maxLength={2000}
            placeholder="What did you build with it? What worked well?"
          />
        </Field>
      </div>

      <div className="mt-4 flex items-center justify-end gap-3">
        <Button type="submit" loading={pending}>
          Publish review
        </Button>
      </div>
    </form>
  );
}
