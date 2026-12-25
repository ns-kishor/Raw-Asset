"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { submitReview } from "@/lib/library";
import { reviewSchema } from "@/lib/validation";

export type ReviewActionState = { error: string | null; success?: string; productId?: string } | null;

export async function submitReviewAction(
  _prev: ReviewActionState,
  formData: FormData,
): Promise<ReviewActionState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const productId = String(formData.get("productId") ?? "");
  const orderItemId = String(formData.get("orderItemId") ?? "");

  const parsed = reviewSchema.safeParse({
    rating: formData.get("rating"),
    title: formData.get("title") || undefined,
    body: formData.get("body"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please check your review.", productId };
  }

  const result = await submitReview({
    userId: user.id,
    orderItemId,
    rating: parsed.data.rating,
    title: parsed.data.title,
    body: parsed.data.body,
  });

  if (!result.ok) return { error: result.message, productId };

  revalidatePath("/", "layout");
  if (productId) revalidatePath(`/product/${productId}`);
  return { error: null, success: result.message, productId };
}
