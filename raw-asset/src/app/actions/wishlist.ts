"use server";

import { revalidatePath } from "next/cache";
import { toggleWishlist } from "@/lib/cart";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";

export type WishlistActionState = { ok: boolean; added: boolean; message: string };

export async function toggleWishlistAction(productId: string): Promise<WishlistActionState> {
  const user = await getCurrentUser();
  const product = await db.product.findUnique({
    where: { id: productId },
    select: { slug: true },
  });

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/product/${product?.slug ?? ""}?action=wishlist`)}`);
  }

  const result = await toggleWishlist(user.id, productId);
  revalidatePath("/", "layout");
  revalidatePath("/wishlist");
  return { ok: true, added: result.added, message: result.message };
}
