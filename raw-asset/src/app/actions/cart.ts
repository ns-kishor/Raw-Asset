"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { addToCart, removeFromCart, updateCartItemLicense, clearCart } from "@/lib/cart";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";

export type CartActionState = { ok: boolean; message: string; redirectTo?: string };

async function requireCartUser(nextPath: string) {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  return user;
}

function refresh() {
  revalidatePath("/", "layout");
  revalidatePath("/cart");
  revalidatePath("/checkout");
}

export async function addToCartAction(
  productId: string,
  licenseId?: string | null,
  mode: "cart" | "buy" = "cart",
): Promise<CartActionState> {
  const product = await db.product.findUnique({
    where: { id: productId },
    select: { slug: true },
  });
  if (!product) return { ok: false, message: "Product not found." };

  const user = await requireCartUser(`/product/${product.slug}?action=${mode}`);
  const result = await addToCart(user.id, productId, licenseId);
  refresh();

  if (!result.ok) return result;

  if (mode === "buy") {
    redirect("/checkout");
  }

  return result;
}

export async function removeFromCartAction(itemId: string): Promise<CartActionState> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Please sign in to edit your cart." };
  const result = await removeFromCart(user.id, itemId);
  refresh();
  return result;
}

export async function updateCartLicenseAction(
  itemId: string,
  licenseId: string,
): Promise<CartActionState> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Please sign in." };
  const result = await updateCartItemLicense(user.id, itemId, licenseId);
  refresh();
  return result;
}

export async function clearCartFormAction(): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;
  await clearCart(user.id);
  refresh();
}

export async function clearCartAction(): Promise<CartActionState> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Please sign in." };
  await clearCart(user.id);
  refresh();
  return { ok: true, message: "Cart cleared." };
}

/** Resume a saved action after login (cart / buy / wishlist). */
export async function resumeProductAction(
  productId: string,
  action: string,
  licenseId?: string | null,
): Promise<CartActionState> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Please sign in." };

  if (action === "wishlist") {
    const result = await toggleWishlistForUser(user.id, productId);
    refresh();
    return { ok: true, message: result.message };
  }

  return addToCartAction(productId, licenseId, action === "buy" ? "buy" : "cart");
}

export async function moveToCartAction(productId: string): Promise<CartActionState> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Please sign in." };
  const result = await addToCart(user.id, productId);
  if (result.ok) {
    await toggleWishlistForUser(user.id, productId);
  }
  refresh();
  return result;
}

async function toggleWishlistForUser(userId: string, productId: string) {
  const { toggleWishlist } = await import("@/lib/cart");
  return toggleWishlist(userId, productId);
}
