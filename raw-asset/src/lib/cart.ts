import "server-only";
import { db } from "./db";
import type { CartItem, Product, WishlistItem } from "@prisma/client";

export type CartProduct = Pick<
  Product,
  "id" | "slug" | "name" | "status" | "price" | "originalPrice" | "ratingAvg" | "ratingCount" | "productType" | "categoryId"
> & { images: { url: string; alt: string; isPrimary: boolean }[] };

export type CartLicenseOption = { licenseId: string; name: string; price: number; isDefault: boolean };

export type CartEntry = {
  item: CartItem;
  product: CartProduct;
  licenseName: string | null;
  licensePrice: number | null;
  licenses: CartLicenseOption[];
  available: boolean;
  linePrice: number;
  lineOriginalPrice: number | null;
  discount: number;
};

export async function getCartEntryCount(userId: string): Promise<number> {
  const cart = await db.cart.findUnique({
    where: { userId },
    include: { _count: { select: { items: true } } },
  });
  return cart?._count.items ?? 0;
}

export async function getWishlistCount(userId: string): Promise<number> {
  const wishlist = await db.wishlist.findUnique({
    where: { userId },
    include: { _count: { select: { items: true } } },
  });
  return wishlist?._count.items ?? 0;
}

export async function getCartEntries(userId: string): Promise<CartEntry[]> {
  const cart = await db.cart.findUnique({
    where: { userId },
    include: {
      items: {
        orderBy: { addedAt: "asc" },
        include: {
          product: {
            include: {
              images: { where: { isPrimary: true }, take: 1 },
              licenses: { include: { license: true }, orderBy: { license: { displayOrder: "asc" } } },
            },
          },
        },
      },
    },
  });
  if (!cart) return [];

  const entries: CartEntry[] = [];
  for (const item of cart.items) {
    const product = item.product as Product & {
      images: { url: string; alt: string; isPrimary: boolean }[];
      licenses: { licenseId: string; price: number; isDefault: boolean; license: { name: string } }[];
    };
    const licenses: CartLicenseOption[] = product.licenses.map((entry) => ({
      licenseId: entry.licenseId,
      name: entry.license.name,
      price: entry.price,
      isDefault: entry.isDefault,
    }));
    const chosen = licenses.find((entry) => entry.licenseId === item.licenseId) ?? licenses.find((entry) => entry.isDefault) ?? licenses[0];
    const licenseName = chosen?.name ?? null;
    const licensePrice = chosen?.price ?? null;
    const linePrice = licensePrice ?? product.price;
    const available =
      product.status === "PUBLISHED" && !product.deletedAt && product.price === product.price;

    entries.push({
      item,
      product: {
        id: product.id,
        slug: product.slug,
        name: product.name,
        status: product.status,
        price: product.price,
        originalPrice: product.originalPrice,
        ratingAvg: product.ratingAvg,
        ratingCount: product.ratingCount,
        productType: product.productType,
        categoryId: product.categoryId,
        images: product.images,
      },
      licenseName,
      licensePrice,
      licenses,
      available,
      linePrice,
      lineOriginalPrice: product.originalPrice && product.originalPrice > linePrice ? product.originalPrice : null,
      discount: product.originalPrice && product.originalPrice > linePrice ? product.originalPrice - linePrice : 0,
    });
  }
  return entries;
}

export function cartTotals(entries: CartEntry[]) {
  const valid = entries.filter((entry) => entry.available);
  const total = valid.reduce((sum, entry) => sum + entry.linePrice, 0);
  const subtotal = valid.reduce((sum, entry) => sum + (entry.lineOriginalPrice ?? entry.linePrice), 0);
  const discount = Math.max(0, subtotal - total);
  const count = valid.length;
  return { subtotal, discount, total, count };
}

export async function addToCart(
  userId: string,
  productId: string,
  licenseId?: string | null,
): Promise<{ ok: boolean; message: string; duplicate?: boolean }> {
  const product = await db.product.findUnique({
    where: { id: productId },
    include: { licenses: true },
  });

  if (!product || product.status !== "PUBLISHED" || product.deletedAt) {
    return { ok: false, message: "This product is no longer available." };
  }

  const validLicense = licenseId
    ? product.licenses.find((entry) => entry.licenseId === licenseId)
    : product.licenses.find((entry) => entry.isDefault) ?? product.licenses[0];

  const existing = await db.cartItem.findFirst({
    where: { cart: { userId }, productId },
  });
  if (existing) {
    return { ok: true, message: `${product.name} is already in your cart.`, duplicate: true };
  }

  const cart = await db.cart.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });

  await db.cartItem.create({
    data: { cartId: cart.id, productId, licenseId: validLicense?.licenseId ?? null },
  });

  return { ok: true, message: `${product.name} added to cart.` };
}

export async function updateCartItemLicense(
  userId: string,
  itemId: string,
  licenseId: string,
): Promise<{ ok: boolean; message: string }> {
  const item = await db.cartItem.findFirst({
    where: { id: itemId, cart: { userId } },
    include: { product: { include: { licenses: true } } },
  });
  if (!item) return { ok: false, message: "Item not found." };
  const license = item.product.licenses.find((entry) => entry.licenseId === licenseId);
  if (!license) return { ok: false, message: "That license is not available for this product." };
  await db.cartItem.update({ where: { id: itemId }, data: { licenseId } });
  return { ok: true, message: "License updated." };
}

export async function removeFromCart(userId: string, itemId: string): Promise<{ ok: boolean; message: string }> {
  const item = await db.cartItem.findFirst({
    where: { id: itemId, cart: { userId } },
    include: { product: { select: { name: true } } },
  });
  if (!item) return { ok: false, message: "Item not found." };
  await db.cartItem.delete({ where: { id: itemId } });
  return { ok: true, message: `${item.product.name} removed from cart.` };
}

export async function clearCart(userId: string): Promise<void> {
  const cart = await db.cart.findUnique({ where: { userId } });
  if (cart) await db.cartItem.deleteMany({ where: { cartId: cart.id } });
}

export async function toggleWishlist(
  userId: string,
  productId: string,
): Promise<{ added: boolean; message: string }> {
  const product = await db.product.findUnique({
    where: { id: productId },
    select: { id: true, name: true, status: true },
  });
  if (!product || product.status !== "PUBLISHED") {
    return { added: false, message: "This product is not available." };
  }

  const wishlist = await db.wishlist.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });

  const existing = await db.wishlistItem.findUnique({
    where: { wishlistId_productId: { wishlistId: wishlist.id, productId } },
  });

  if (existing) {
    await db.wishlistItem.delete({ where: { id: existing.id } });
    return { added: false, message: `${product.name} removed from wishlist.` };
  }

  await db.wishlistItem.create({ data: { wishlistId: wishlist.id, productId } });
  return { added: true, message: `${product.name} saved to wishlist.` };
}

export async function isWishlisted(userId: string, productIds: string[]): Promise<Set<string>> {
  if (productIds.length === 0) return new Set();
  const wishlist = await db.wishlist.findUnique({
    where: { userId },
    include: { items: { where: { productId: { in: productIds } } } },
  });
  return new Set((wishlist?.items ?? []).map((item: WishlistItem) => item.productId));
}

export type WishlistEntry = {
  item: WishlistItem;
  product: Product & {
    images: { url: string; alt: string; isPrimary: boolean }[];
    category: { name: string; slug: string } | null;
  };
  inCart: boolean;
};

export async function getWishlistEntries(userId: string): Promise<WishlistEntry[]> {
  const wishlist = await db.wishlist.findUnique({
    where: { userId },
    include: {
      items: {
        orderBy: { addedAt: "desc" },
        include: {
          product: {
            include: {
              images: { where: { isPrimary: true }, take: 1 },
              cartItems: { where: { cart: { userId } }, select: { id: true } },
              category: { select: { name: true, slug: true } },
            },
          },
        },
      },
    },
  });
  if (!wishlist) return [];
  return wishlist.items.map((item) => ({
    item,
    product: item.product as WishlistEntry["product"],
    inCart: item.product.cartItems.length > 0,
  }));
}
