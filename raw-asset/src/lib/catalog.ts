import "server-only";
import { db } from "./db";
import { discountPercent } from "./format";
import type { Prisma, Product } from "@prisma/client";

export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  categoryName: string;
  categorySlug: string;
  subcategoryName: string | null;
  price: number;
  originalPrice: number | null;
  discountPercent: number | null;
  rating: number;
  ratingCount: number;
  image: string;
  imageAlt: string;
  productType: string;
  salesCount: number;
  versionLabel: string;
  publishedAt: string | null;
};

const primaryImage = { images: { where: { isPrimary: true }, take: 1 } } as const;

export type CardSource = Product & {
  images?: { url: string; alt: string }[];
  category?: { name: string; slug: string } | null;
  subcategory?: { name: string } | null;
};

export function toCard(product: CardSource): ProductCardData {
  const image = product.images?.[0]?.url ?? "/products/placeholder.svg";
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    categoryName: product.category?.name ?? "",
    categorySlug: product.category?.slug ?? "",
    subcategoryName: product.subcategory?.name ?? null,
    price: product.price,
    originalPrice: product.originalPrice,
    discountPercent: discountPercent(product.price, product.originalPrice),
    rating: product.ratingAvg,
    ratingCount: product.ratingCount,
    image,
    imageAlt: product.images?.[0]?.alt ?? product.name,
    productType: product.productType,
    salesCount: product.salesCount,
    versionLabel: product.versionLabel,
    publishedAt: product.publishedAt?.toISOString() ?? null,
  };
}

export async function getCategoriesWithCounts() {
  const categories = await db.category.findMany({
    where: { isActive: true },
    orderBy: { displayOrder: "asc" },
    include: {
      subcategories: { orderBy: { displayOrder: "asc" } },
      _count: { select: { products: { where: { status: "PUBLISHED", deletedAt: null } } } },
    },
  });
  return categories;
}

export type ListParams = {
  page?: number;
  perPage?: number;
  sort?: string;
  category?: string;
  subcategory?: string;
  q?: string;
  priceMin?: number;
  priceMax?: number;
  format?: string;
  software?: string;
  productType?: string;
  rating?: number;
  tag?: string;
  featured?: boolean;
  exclude?: string;
};

export async function listProducts(params: ListParams) {
  const page = Math.max(1, params.page ?? 1);
  const perPage = Math.min(48, Math.max(1, params.perPage ?? 12));

  const where: Prisma.ProductWhereInput = {
    status: "PUBLISHED",
    deletedAt: null,
  };

  if (params.category) where.category = { slug: params.category };
  if (params.subcategory) where.subcategory = { slug: params.subcategory };
  if (params.tag) where.tags = { some: { tag: { slug: params.tag } } };
  if (params.featured) where.isFeatured = true;
  if (params.exclude) where.id = { not: params.exclude };
  if (params.priceMin !== undefined || params.priceMax !== undefined) {
    where.price = {};
    if (params.priceMin !== undefined) where.price.gte = params.priceMin;
    if (params.priceMax !== undefined) where.price.lte = params.priceMax;
  }
  if (params.format) where.formats = { contains: params.format, mode: "insensitive" };
  if (params.software) where.software = { contains: params.software, mode: "insensitive" };
  if (params.productType) where.productType = params.productType;
  if (params.rating) where.ratingAvg = { gte: params.rating };

  if (params.q) {
    const query = params.q.trim();
    where.OR = [
      { name: { contains: query, mode: "insensitive" } },
      { tagline: { contains: query, mode: "insensitive" } },
      { description: { contains: query, mode: "insensitive" } },
      { tags: { some: { tag: { name: { contains: query, mode: "insensitive" } } } } },
    ];
  }

  const orderBy: Prisma.ProductOrderByWithRelationInput[] = [];
  switch (params.sort) {
    case "newest":
      orderBy.push({ publishedAt: "desc" });
      break;
    case "bestselling":
      orderBy.push({ salesCount: "desc" });
      break;
    case "rating":
      orderBy.push({ ratingAvg: "desc" });
      break;
    case "price-asc":
      orderBy.push({ price: "asc" });
      break;
    case "price-desc":
      orderBy.push({ price: "desc" });
      break;
    case "featured":
      orderBy.push({ isFeatured: "desc" }, { salesCount: "desc" });
      break;
    default:
      orderBy.push({ isFeatured: "desc" }, { salesCount: "desc" }, { publishedAt: "desc" });
  }
  orderBy.push({ createdAt: "desc" });

  const [total, rows] = await Promise.all([
    db.product.count({ where }),
    db.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * perPage,
      take: perPage,
      include: {
        ...primaryImage,
        category: { select: { name: true, slug: true } },
        subcategory: { select: { name: true } },
      },
    }),
  ]);

  return {
    items: rows.map((row) => toCard(row)),
    total,
    page,
    perPage,
    pages: Math.max(1, Math.ceil(total / perPage)),
  };
}

export async function getSearchSuggestions(query: string, limit = 6) {
  const q = query.trim();
  if (q.length < 2) return { products: [], categories: [] };

  const [products, categories] = await Promise.all([
    db.product.findMany({
      where: {
        status: "PUBLISHED",
        deletedAt: null,
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { tags: { some: { tag: { name: { contains: q, mode: "insensitive" } } } } },
        ],
      },
      take: limit,
      select: {
        slug: true,
        name: true,
        price: true,
        originalPrice: true,
        category: { select: { name: true } },
        ...primaryImage,
      },
    }),
    db.category.findMany({
      where: { isActive: true, name: { contains: q, mode: "insensitive" } },
      take: 4,
      select: { slug: true, name: true },
    }),
  ]);

  return {
    products: products.map((product) => ({
      slug: product.slug,
      name: product.name,
      price: product.price,
      originalPrice: product.originalPrice,
      categoryName: product.category.name,
      image: product.images[0]?.url ?? "/products/placeholder.svg",
    })),
    categories,
  };
}

export async function getProductBySlug(slug: string) {
  const product = await db.product.findUnique({
    where: { slug },
    include: {
      ...primaryImage,
      images: { orderBy: { displayOrder: "asc" } },
      category: { select: { name: true, slug: true } },
      subcategory: { select: { name: true, slug: true } },
      tags: { include: { tag: true } },
      licenses: { include: { license: true }, orderBy: { license: { displayOrder: "asc" } } },
      versions: { orderBy: { releasedAt: "desc" }, take: 4, include: { files: true } },
      files: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!product) return null;
  return product;
}

export async function getRelatedProducts(product: { id: string; categoryId: string; subcategoryId: string | null }, limit = 8) {
  const related = await db.product.findMany({
    where: {
      status: "PUBLISHED",
      deletedAt: null,
      id: { not: product.id },
      OR: [
        { subcategoryId: product.subcategoryId ?? undefined },
        { categoryId: product.categoryId },
      ],
    },
    take: limit,
    orderBy: [{ isFeatured: "desc" }, { salesCount: "desc" }],
    include: {
      ...primaryImage,
      category: { select: { name: true, slug: true } },
      subcategory: { select: { name: true } },
    },
  });
  return related.map((row) => toCard(row));
}

export async function getFeaturedProducts(limit = 8) {
  const rows = await db.product.findMany({
    where: { status: "PUBLISHED", deletedAt: null, isFeatured: true },
    take: limit,
    orderBy: [{ salesCount: "desc" }, { publishedAt: "desc" }],
    include: {
      ...primaryImage,
      category: { select: { name: true, slug: true } },
      subcategory: { select: { name: true } },
    },
  });
  return rows.map((row) => toCard(row));
}

export async function getTrendingProducts(limit = 8) {
  const rows = await db.product.findMany({
    where: { status: "PUBLISHED", deletedAt: null, salesCount: { gt: 0 } },
    take: limit,
    orderBy: { salesCount: "desc" },
    include: {
      ...primaryImage,
      category: { select: { name: true, slug: true } },
      subcategory: { select: { name: true } },
    },
  });
  return rows.map((row) => toCard(row));
}

export async function getNewArrivals(limit = 8) {
  const rows = await db.product.findMany({
    where: { status: "PUBLISHED", deletedAt: null },
    take: limit,
    orderBy: { publishedAt: "desc" },
    include: {
      ...primaryImage,
      category: { select: { name: true, slug: true } },
      subcategory: { select: { name: true } },
    },
  });
  return rows.map((row) => toCard(row));
}

export async function getCollections(limit?: number) {
  return db.collection.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { displayOrder: "asc" },
    take: limit,
    include: {
      products: {
        include: {
          product: {
            include: {
              ...primaryImage,
              category: { select: { name: true, slug: true } },
              subcategory: { select: { name: true } },
            },
          },
        },
        orderBy: { displayOrder: "asc" },
      },
    },
  });
}

export async function getCollection(slug: string) {
  return db.collection.findUnique({
    where: { slug },
    include: {
      products: {
        where: { product: { status: "PUBLISHED", deletedAt: null } },
        orderBy: { displayOrder: "asc" },
        include: {
          product: {
            include: {
              ...primaryImage,
              category: { select: { name: true, slug: true } },
              subcategory: { select: { name: true } },
            },
          },
        },
      },
    },
  });
}

export async function getFilterOptions(categorySlug?: string) {
  const products = await db.product.findMany({
    where: {
      status: "PUBLISHED",
      deletedAt: null,
      ...(categorySlug ? { category: { slug: categorySlug } } : {}),
    },
    select: { formats: true, software: true, productType: true, price: true },
  });

  const formats = new Set<string>();
  const software = new Set<string>();
  const types = new Set<string>();
  const prices: number[] = [];

  for (const product of products) {
    product.formats.split(",").forEach((format) => formats.add(format.trim()));
    if (product.software) {
      product.software.split(",").forEach((item) => software.add(item.trim()));
    }
    types.add(product.productType);
    prices.push(product.price);
  }
  prices.sort((a, b) => a - b);
  const min = prices[0] ?? 0;
  const max = prices[prices.length - 1] ?? 0;

  return {
    formats: [...formats].filter(Boolean).sort(),
    software: [...software].filter(Boolean).sort(),
    types: [...types].sort(),
    min,
    max,
  };
}

export async function getAllPublicPaths() {
  const [products, categories, collections] = await Promise.all([
    db.product.findMany({ where: { status: "PUBLISHED", deletedAt: null }, select: { slug: true, updatedAt: true } }),
    db.category.findMany({ where: { isActive: true }, select: { slug: true } }),
    db.collection.findMany({ where: { status: "PUBLISHED" }, select: { slug: true } }),
  ]);
  return { products, categories, collections };
}

export async function getTagSlugs() {
  return db.productTag.findMany({ select: { slug: true, name: true } });
}
