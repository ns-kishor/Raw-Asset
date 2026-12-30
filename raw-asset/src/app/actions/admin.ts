"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { z } from "zod";
import { db } from "@/lib/db";
import {
  createSession,
  destroySession,
  getCurrentUser,
  requestMeta,
  verifyPassword,
} from "@/lib/auth";
import { getClientIp, normalizeEmail, rateLimit } from "@/lib/security";

export type AdminActionState = {
  error?: string | null;
  success?: string | null;
};

async function assertAdmin() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }
  return user;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function revalidateAllCatalog() {
  revalidatePath("/", "layout");
  revalidatePath("/explore");
  revalidatePath("/categories");
  revalidatePath("/collections");
  revalidatePath("/search");
  revalidatePath("/admin");
}

// ── Exclusive /masterlogin auth ─────────────────────────────

const masterLoginSchema = z.object({
  email: z.string().trim().email("Enter a valid administrator email.").transform(normalizeEmail),
  password: z.string().min(1, "Enter your password."),
  remember: z.boolean().optional(),
});

export async function masterLoginAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const ip = getClientIp(await headers());
  if (!rateLimit(`masterlogin:${ip}`, 5, 60_000).success) {
    return { error: "Too many login attempts. Please wait a minute and try again." };
  }

  const parsed = masterLoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    remember: formData.get("remember") === "on",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check your credentials." };
  }

  const { email, password, remember } = parsed.data;
  const user = await db.user.findUnique({ where: { email } });

  if (!user || user.role !== "ADMIN" || !user.passwordHash) {
    return { error: "Invalid administrator credentials." };
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    return { error: "Invalid administrator credentials." };
  }

  const meta = await requestMeta(await headers());
  await createSession(user.id, Boolean(remember), meta);

  redirect("/admin");
}

export async function adminLogoutAction(): Promise<void> {
  await destroySession();
  redirect("/");
}

// ── Products ────────────────────────────────────────────────

const productSchema = z.object({
  name: z.string().trim().min(2, "Product name is required.").max(120),
  slug: z.string().trim().optional(),
  tagline: z.string().trim().max(220).optional(),
  description: z.string().trim().min(10, "Description must be at least 10 characters."),
  categoryId: z.string().min(1, "Select a category."),
  subcategoryId: z.string().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "UNPUBLISHED", "ARCHIVED"]),
  productType: z.string().trim().min(2).max(40),
  priceDollars: z.coerce.number().min(0, "Price cannot be negative."),
  originalPriceDollars: z.string().optional(),
  formats: z.string().trim().optional(),
  software: z.string().trim().optional(),
  requirements: z.string().trim().optional(),
  versionLabel: z.string().trim().max(30).optional(),
  isFeatured: z.boolean().optional(),
  imageUrl: z.string().trim().optional(),
  featuresText: z.string().optional(),
  includedText: z.string().optional(),
});

function parseLines(raw?: string): string | null {
  if (!raw) return null;
  const list = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  return list.length ? JSON.stringify(list) : null;
}

export async function createProductAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await assertAdmin();

  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug")?.toString(),
    tagline: formData.get("tagline")?.toString(),
    description: formData.get("description"),
    categoryId: formData.get("categoryId"),
    subcategoryId: formData.get("subcategoryId")?.toString() || undefined,
    status: formData.get("status") || "DRAFT",
    productType: formData.get("productType") || "TEMPLATE",
    priceDollars: formData.get("price"),
    originalPriceDollars: formData.get("originalPrice")?.toString(),
    formats: formData.get("formats")?.toString(),
    software: formData.get("software")?.toString(),
    requirements: formData.get("requirements")?.toString(),
    versionLabel: formData.get("versionLabel")?.toString(),
    isFeatured: formData.get("isFeatured") === "on",
    imageUrl: formData.get("imageUrl")?.toString(),
    featuresText: formData.get("features")?.toString(),
    includedText: formData.get("included")?.toString(),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the product fields." };
  }

  const d = parsed.data;
  const slug = slugify(d.slug || d.name);
  if (!slug) return { error: "Could not build a valid slug." };

  const exists = await db.product.findUnique({ where: { slug } });
  if (exists) return { error: `A product with slug "${slug}" already exists.` };

  const price = Math.round(d.priceDollars * 100);
  const origRaw = d.originalPriceDollars?.trim();
  const originalPrice =
    origRaw && Number(origRaw) > 0 ? Math.round(Number(origRaw) * 100) : null;

  const licenses = await db.license.findMany({ orderBy: { displayOrder: "asc" } });
  const imageUrl = d.imageUrl?.trim() || "/products/aurora-saas-dashboard-ui-kit.svg";

  const created = await db.product.create({
    data: {
      name: d.name,
      slug,
      tagline: d.tagline || null,
      description: d.description,
      categoryId: d.categoryId,
      subcategoryId: d.subcategoryId || null,
      status: d.status,
      productType: d.productType.toUpperCase(),
      price,
      originalPrice,
      formats: d.formats || "",
      software: d.software || null,
      requirements: d.requirements || null,
      versionLabel: d.versionLabel || "1.0",
      isFeatured: Boolean(d.isFeatured),
      features: parseLines(d.featuresText),
      included: parseLines(d.includedText),
      publishedAt: d.status === "PUBLISHED" ? new Date() : null,
      images: {
        create: {
          url: imageUrl,
          alt: d.name,
          displayOrder: 0,
          isPrimary: true,
        },
      },
      licenses: {
        create: licenses.map((lic, index) => {
          const multiplier = lic.code === "EXTENDED" ? 3 : lic.code === "COMMERCIAL" ? 1.5 : 1;
          return {
            licenseId: lic.id,
            price: Math.round(price * multiplier),
            isDefault: index === 0,
          };
        }),
      },
    },
  });

  revalidateAllCatalog();
  redirect(`/admin/products/${created.id}?created=1`);
}

export async function updateProductAction(
  productId: string,
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await assertAdmin();

  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug")?.toString(),
    tagline: formData.get("tagline")?.toString(),
    description: formData.get("description"),
    categoryId: formData.get("categoryId"),
    subcategoryId: formData.get("subcategoryId")?.toString() || undefined,
    status: formData.get("status") || "DRAFT",
    productType: formData.get("productType") || "TEMPLATE",
    priceDollars: formData.get("price"),
    originalPriceDollars: formData.get("originalPrice")?.toString(),
    formats: formData.get("formats")?.toString(),
    software: formData.get("software")?.toString(),
    requirements: formData.get("requirements")?.toString(),
    versionLabel: formData.get("versionLabel")?.toString(),
    isFeatured: formData.get("isFeatured") === "on",
    imageUrl: formData.get("imageUrl")?.toString(),
    featuresText: formData.get("features")?.toString(),
    includedText: formData.get("included")?.toString(),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the product fields." };
  }

  const d = parsed.data;
  const current = await db.product.findUnique({
    where: { id: productId },
    include: { images: { orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }], take: 1 } },
  });
  if (!current) return { error: "Product not found." };

  const slug = slugify(d.slug || d.name);
  const conflict = await db.product.findFirst({ where: { slug, id: { not: productId } } });
  if (conflict) return { error: `Slug "${slug}" is already used by another product.` };

  const price = Math.round(d.priceDollars * 100);
  const origRaw = d.originalPriceDollars?.trim();
  const originalPrice =
    origRaw && Number(origRaw) > 0 ? Math.round(Number(origRaw) * 100) : null;

  await db.product.update({
    where: { id: productId },
    data: {
      name: d.name,
      slug,
      tagline: d.tagline || null,
      description: d.description,
      categoryId: d.categoryId,
      subcategoryId: d.subcategoryId || null,
      status: d.status,
      productType: d.productType.toUpperCase(),
      price,
      originalPrice,
      formats: d.formats || "",
      software: d.software || null,
      requirements: d.requirements || null,
      versionLabel: d.versionLabel || "1.0",
      isFeatured: Boolean(d.isFeatured),
      features: parseLines(d.featuresText),
      included: parseLines(d.includedText),
      publishedAt:
        d.status === "PUBLISHED" ? (current.publishedAt ?? new Date()) : current.publishedAt,
    },
  });

  const imageUrl = d.imageUrl?.trim();
  if (imageUrl) {
    const primary = current.images[0];
    if (primary) {
      await db.productImage.update({
        where: { id: primary.id },
        data: { url: imageUrl, alt: d.name },
      });
    } else {
      await db.productImage.create({
        data: {
          productId,
          url: imageUrl,
          alt: d.name,
          isPrimary: true,
          displayOrder: 0,
        },
      });
    }
  }

  revalidateAllCatalog();
  revalidatePath(`/product/${slug}`);
  revalidatePath(`/admin/products/${productId}`);
  return { success: "Product updated successfully." };
}

export async function toggleProductFeaturedAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const id = formData.get("id")?.toString();
  const next = formData.get("next") === "true";
  if (!id) return;
  await db.product.update({ where: { id }, data: { isFeatured: next } });
  revalidateAllCatalog();
  revalidatePath("/admin/products");
}

export async function updateProductStatusAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const id = formData.get("id")?.toString();
  const status = formData.get("status")?.toString();
  if (!id || !status || !["DRAFT", "PUBLISHED", "UNPUBLISHED", "ARCHIVED"].includes(status)) return;
  await db.product.update({
    where: { id },
    data: {
      status,
      ...(status === "PUBLISHED" ? { publishedAt: new Date() } : {}),
    },
  });
  revalidateAllCatalog();
  revalidatePath("/admin/products");
}

export async function deleteProductAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const id = formData.get("id")?.toString();
  if (!id) return;
  await db.product.update({
    where: { id },
    data: { deletedAt: new Date(), status: "ARCHIVED" },
  });
  revalidateAllCatalog();
  revalidatePath("/admin/products");
}

// ── Categories & Subcategories ──────────────────────────────

export async function createCategoryAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await assertAdmin();
  const name = formData.get("name")?.toString().trim() ?? "";
  const description = formData.get("description")?.toString().trim() || null;
  const iconName = formData.get("iconName")?.toString().trim() || "Layers";
  const displayOrder = Number(formData.get("displayOrder") ?? 0) || 0;

  if (name.length < 2) return { error: "Category name is required." };
  const slug = slugify(formData.get("slug")?.toString() || name);
  const exists = await db.category.findUnique({ where: { slug } });
  if (exists) return { error: `Category slug "${slug}" already exists.` };

  await db.category.create({
    data: { name, slug, description, iconName, displayOrder, isActive: true },
  });
  revalidateAllCatalog();
  revalidatePath("/admin/categories");
  return { success: `Category "${name}" created.` };
}

export async function toggleCategoryActiveAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const id = formData.get("id")?.toString();
  const next = formData.get("next") === "true";
  if (!id) return;
  await db.category.update({ where: { id }, data: { isActive: next } });
  revalidateAllCatalog();
  revalidatePath("/admin/categories");
}

export async function deleteCategoryAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const id = formData.get("id")?.toString();
  if (!id) return;
  const productCount = await db.product.count({ where: { categoryId: id, deletedAt: null } });
  if (productCount > 0) return; // Prevent deleting category with active products
  await db.category.delete({ where: { id } });
  revalidateAllCatalog();
  revalidatePath("/admin/categories");
}

export async function createSubcategoryAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await assertAdmin();
  const categoryId = formData.get("categoryId")?.toString() ?? "";
  const name = formData.get("name")?.toString().trim() ?? "";
  if (!categoryId || name.length < 2) return { error: "Select a category and enter a name." };
  const slug = slugify(formData.get("slug")?.toString() || name);
  const exists = await db.subcategory.findUnique({ where: { slug } });
  if (exists) return { error: `Subcategory slug "${slug}" already exists.` };

  await db.subcategory.create({
    data: { categoryId, name, slug, displayOrder: 0 },
  });
  revalidateAllCatalog();
  revalidatePath("/admin/categories");
  return { success: `Subcategory "${name}" added.` };
}

export async function deleteSubcategoryAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const id = formData.get("id")?.toString();
  if (!id) return;
  await db.subcategory.delete({ where: { id } });
  revalidateAllCatalog();
  revalidatePath("/admin/categories");
}

// ── Collections ─────────────────────────────────────────────

export async function createCollectionAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await assertAdmin();
  const name = formData.get("name")?.toString().trim() ?? "";
  const description = formData.get("description")?.toString().trim() ?? "";
  const coverUrl =
    formData.get("coverUrl")?.toString().trim() || "/collections/starter-kit.svg";
  const status = formData.get("status")?.toString() || "PUBLISHED";

  if (name.length < 2 || description.length < 5) {
    return { error: "Name and description are required." };
  }
  const slug = slugify(formData.get("slug")?.toString() || name);
  const exists = await db.collection.findUnique({ where: { slug } });
  if (exists) return { error: `Collection slug "${slug}" already exists.` };

  await db.collection.create({
    data: {
      name,
      slug,
      description,
      coverUrl,
      status,
      publishedAt: status === "PUBLISHED" ? new Date() : null,
    },
  });
  revalidateAllCatalog();
  revalidatePath("/admin/collections");
  return { success: `Collection "${name}" created.` };
}

export async function updateCollectionStatusAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const id = formData.get("id")?.toString();
  const status = formData.get("status")?.toString();
  if (!id || !status) return;
  await db.collection.update({
    where: { id },
    data: {
      status,
      ...(status === "PUBLISHED" ? { publishedAt: new Date() } : {}),
    },
  });
  revalidateAllCatalog();
  revalidatePath("/admin/collections");
}

export async function deleteCollectionAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const id = formData.get("id")?.toString();
  if (!id) return;
  await db.collection.delete({ where: { id } });
  revalidateAllCatalog();
  revalidatePath("/admin/collections");
}

export async function assignCollectionProductAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const collectionId = formData.get("collectionId")?.toString();
  const productId = formData.get("productId")?.toString();
  const mode = formData.get("mode")?.toString();
  if (!collectionId || !productId) return;

  if (mode === "remove") {
    await db.collectionProduct.deleteMany({ where: { collectionId, productId } });
  } else {
    await db.collectionProduct.upsert({
      where: { collectionId_productId: { collectionId, productId } },
      update: {},
      create: { collectionId, productId, displayOrder: 0 },
    });
  }
  revalidateAllCatalog();
  revalidatePath("/admin/collections");
}

// ── Orders ──────────────────────────────────────────────────

const ORDER_STATUSES = ["PENDING", "PROCESSING", "PAID", "FAILED", "CANCELLED", "REFUNDED"];

export async function updateOrderStatusAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const id = formData.get("id")?.toString();
  const status = formData.get("status")?.toString();
  if (!id || !status || !ORDER_STATUSES.includes(status)) return;

  await db.order.update({
    where: { id },
    data: {
      status,
      ...(status === "PAID" ? { paidAt: new Date() } : {}),
    },
  });
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath("/account/purchases");
}

// ── Users ───────────────────────────────────────────────────

export async function updateUserRoleAction(formData: FormData): Promise<void> {
  const admin = await assertAdmin();
  const id = formData.get("id")?.toString();
  const role = formData.get("role")?.toString();
  if (!id || !role || !["USER", "ADMIN"].includes(role)) return;
  // Prevent self-demotion lock-out
  if (id === admin.id && role !== "ADMIN") return;
  await db.user.update({ where: { id }, data: { role } });
  revalidatePath("/admin/users");
}

export async function verifyUserEmailAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const id = formData.get("id")?.toString();
  if (!id) return;
  await db.user.update({ where: { id }, data: { emailVerifiedAt: new Date() } });
  revalidatePath("/admin/users");
}

export async function clearUserDeletionAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const id = formData.get("id")?.toString();
  if (!id) return;
  await db.user.update({ where: { id }, data: { deletionRequestedAt: null } });
  revalidatePath("/admin/users");
}

// ── Reviews ─────────────────────────────────────────────────

export async function deleteReviewAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const id = formData.get("id")?.toString();
  if (!id) return;

  const review = await db.review.findUnique({ where: { id } });
  if (!review) return;

  await db.review.delete({ where: { id } });
  const agg = await db.review.aggregate({
    where: { productId: review.productId },
    _avg: { rating: true },
    _count: { rating: true },
  });
  await db.product.update({
    where: { id: review.productId },
    data: {
      ratingAvg: agg._avg.rating ?? 0,
      ratingCount: agg._count.rating,
    },
  });

  revalidateAllCatalog();
  revalidatePath("/admin/reviews");
}

// ── Licenses ────────────────────────────────────────────────

export async function updateLicenseAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await assertAdmin();
  const id = formData.get("id")?.toString();
  const name = formData.get("name")?.toString().trim() ?? "";
  const shortName = formData.get("shortName")?.toString().trim() ?? "";
  const description = formData.get("description")?.toString().trim() ?? "";
  const commercialUse = formData.get("commercialUse") === "on";
  const resaleAllowed = formData.get("resaleAllowed") === "on";

  if (!id || !name || !shortName) return { error: "License name and short name are required." };

  await db.license.update({
    where: { id },
    data: { name, shortName, description, commercialUse, resaleAllowed },
  });
  revalidateAllCatalog();
  revalidatePath("/admin/licenses");
  return { success: `Updated "${name}".` };
}

// ── Contact Messages ────────────────────────────────────────

export async function updateMessageStatusAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const id = formData.get("id")?.toString();
  const status = formData.get("status")?.toString();
  if (!id || !status || !["NEW", "READ", "REPLIED", "ARCHIVED"].includes(status)) return;
  await db.contactMessage.update({ where: { id }, data: { status } });
  revalidatePath("/admin");
  revalidatePath("/admin/messages");
}

export async function deleteMessageAction(formData: FormData): Promise<void> {
  await assertAdmin();
  const id = formData.get("id")?.toString();
  if (!id) return;
  await db.contactMessage.delete({ where: { id } });
  revalidatePath("/admin");
  revalidatePath("/admin/messages");
}

// ── Site Settings ───────────────────────────────────────────

export async function saveSettingsAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await assertAdmin();

  const keys = [
    "site_name",
    "announcement",
    "support_email",
    "currency",
    "hero_cta_text",
    "maintenance_note",
  ];

  await db.$transaction(
    keys.map((key) => {
      const value = formData.get(key)?.toString().trim() ?? "";
      return db.siteSetting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      });
    }),
  );

  revalidatePath("/", "layout");
  revalidatePath("/admin/settings");
  return { success: "Site settings saved and applied live." };
}
