import "server-only";
import { db } from "./db";
import { Prisma } from "@prisma/client";

export async function getUserOrders(userId: string, page = 1, perPage = 10) {
  const where = { userId };
  const [total, orders] = await Promise.all([
    db.order.count({ where }),
    db.order.findMany({
      where,
      orderBy: { placedAt: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
      include: {
        items: {
          include: {
            product: {
              include: {
                images: { where: { isPrimary: true }, take: 1 },
                orderItems: { where: { order: { userId, status: "PAID" } }, select: { id: true } },
              },
            },
          },
        },
        payments: { orderBy: { createdAt: "desc" }, take: 1 },
      },
    }),
  ]);
  return { orders, total, page, pages: Math.max(1, Math.ceil(total / perPage)) };
}

export async function getOrderDetail(orderNumber: string, userId: string) {
  return db.order.findFirst({
    where: { number: orderNumber, userId },
    include: {
      items: {
        include: {
          product: {
            include: {
              images: { where: { isPrimary: true }, take: 1 },
              files: { take: 1 },
            },
          },
        },
      },
      payments: { orderBy: { createdAt: "desc" } },
    },
  });
}

export type DashboardStats = {
  totalOrders: number;
  totalSpent: number;
  downloadableCount: number;
  recentOrders: Awaited<ReturnType<typeof getUserOrders>>["orders"];
  recentProducts: { slug: string; name: string; image: string; purchasedAt: Date }[];
};

export async function getDashboardStats(userId: string): Promise<DashboardStats> {
  const [paidOrders, downloadable, recent] = await Promise.all([
    db.order.findMany({ where: { userId, status: "PAID" } }),
    db.orderItem.groupBy({
      by: ["productId"],
      where: { order: { userId, status: "PAID" } },
    }),
    db.order.findMany({
      where: { userId },
      orderBy: { placedAt: "desc" },
      take: 3,
      include: {
        items: {
          include: {
            product: { include: { images: { where: { isPrimary: true }, take: 1 } } },
          },
        },
        payments: { orderBy: { createdAt: "desc" }, take: 1 },
      },
    }),
  ]);

  const recentProducts = recent
    .filter((order) => order.status === "PAID")
    .flatMap((order) =>
      order.items.map((item) => ({
        slug: item.product.slug,
        name: item.product.name,
        image: item.product.images[0]?.url ?? "/products/placeholder.svg",
        purchasedAt: order.paidAt ?? order.placedAt,
      })),
    )
    .slice(0, 4);

  return {
    totalOrders: paidOrders.length,
    totalSpent: paidOrders.reduce((sum, order) => sum + order.total, 0),
    downloadableCount: downloadable.length,
    recentOrders: recent,
    recentProducts,
  };
}

export async function getUserReviewForProduct(userId: string, productId: string) {
  return db.review.findFirst({
    where: { userId, productId },
    include: { user: { select: { name: true } } },
  });
}

export async function getReviewEligibility(userId: string, productId: string) {
  const orderItem = await db.orderItem.findFirst({
    where: {
      productId,
      order: { userId, status: "PAID" },
      review: null,
    },
    select: { id: true },
  });
  return orderItem;
}

export async function getProductReviews(productId: string) {
  const reviews = await db.review.findMany({
    where: { productId },
    orderBy: { createdAt: "desc" },
    include: { user: { select: { name: true } } },
  });
  return reviews;
}

export async function submitReview(input: {
  userId: string;
  orderItemId: string;
  rating: number;
  title?: string;
  body: string;
}) {
  const orderItem = await db.orderItem.findFirst({
    where: {
      id: input.orderItemId,
      order: { userId: input.userId, status: "PAID" },
      review: null,
    },
  });
  if (!orderItem) {
    return { ok: false, message: "You can review each purchased product once." };
  }

  await db.$transaction(async (tx) => {
    await tx.review.create({
      data: {
        productId: orderItem.productId,
        userId: input.userId,
        orderItemId: orderItem.id,
        rating: input.rating,
        title: input.title?.trim() || null,
        body: input.body.trim(),
        verified: true,
      },
    });
    await tx.product.update({
      where: { id: orderItem.productId },
      data: {
        ratingAvg: 0,
        ratingCount: { increment: 1 },
      },
    });
    const aggregate = await tx.review.aggregate({
      where: { productId: orderItem.productId },
      _avg: { rating: true },
    });
    await tx.product.update({
      where: { id: orderItem.productId },
      data: { ratingAvg: Number(aggregate._avg.rating?.toFixed(2) ?? 0) },
    });
  });

  return { ok: true, message: "Thanks — your review is live." };
}

export async function getReviewsWithProducts(userId: string) {
  return db.review.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { product: { select: { slug: true, name: true } } },
  });
}

export async function getPurchaseCount(userId: string) {
  return db.order.count({ where: { userId, status: "PAID" } });
}

export async function getTotalDownloads(userId: string) {
  return db.downloadLog.count({ where: { userId } });
}

export async function getDownloadHistory(userId: string, limit = 10) {
  return db.downloadLog.findMany({
    where: { userId },
    orderBy: { downloadedAt: "desc" },
    take: limit,
    include: { product: { select: { name: true, slug: true } } },
  });
}

export async function getOwnedOrderItemForProduct(userId: string, productId: string) {
  return db.orderItem.findFirst({
    where: { productId, order: { userId, status: "PAID" } },
    select: { orderId: true, order: { select: { number: true } } },
  });
}

export async function hasVerifiedEmail(userId: string) {
  const user = await db.user.findUnique({ where: { id: userId }, select: { emailVerifiedAt: true } });
  return Boolean(user?.emailVerifiedAt);
}

export async function updatePassword(userId: string, passwordHash: string) {
  await db.user.update({ where: { id: userId }, data: { passwordHash } });
}

export async function revokeOtherSessions(userId: string, currentSessionId: string) {
  await db.session.deleteMany({
    where: { userId, id: { not: currentSessionId } },
  });
}

export type SerializableReview = Prisma.ReviewGetPayload<{ include: { user: { select: { name: true } } } }>;
