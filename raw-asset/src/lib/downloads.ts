import "server-only";
import fs from "node:fs";
import path from "node:path";
import { db } from "./db";
import { env } from "./env";
import { createDownloadToken, verifyDownloadToken, hashToken } from "./security";
import type { ProductFile } from "@prisma/client";

function privateRoot(): string {
  const root = env.privateStorageRoot;
  return path.isAbsolute(root) ? root : path.join(/* turbopackIgnore: true */ process.cwd(), root);
}

export type DownloadableProduct = {
  productId: string;
  slug: string;
  name: string;
  image: string;
  purchasedAt: Date;
  orderNumber: string;
  orderId: string;
  available: boolean;
  statusNote: string | null;
  versionLabel: string;
  releasedAt: Date | null;
  files: {
    id: string;
    fileName: string;
    format: string;
    sizeBytes: number;
    mimeType: string;
  }[];
};

/** Every product the user owns through a PAID order, with its latest files. */
export async function getDownloadableProducts(userId: string): Promise<DownloadableProduct[]> {
  const orders = await db.order.findMany({
    where: { userId, status: "PAID" },
    orderBy: { paidAt: "desc" },
    include: {
      items: {
        include: {
          product: {
            include: {
              images: { where: { isPrimary: true }, take: 1 },
              versions: { orderBy: { releasedAt: "desc" }, take: 1, include: { files: true } },
              files: { take: 1 },
            },
          },
        },
      },
    },
  });

  const seen = new Map<string, DownloadableProduct>();
  for (const order of orders) {
    for (const item of order.items) {
      if (seen.has(item.productId)) continue;
      const product = item.product;
      const latestVersion = product.versions[0];
      const files = latestVersion?.files.length ? latestVersion.files : product.files;
      seen.set(item.productId, {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: product.images[0]?.url ?? "/products/placeholder.svg",
        purchasedAt: order.paidAt ?? order.placedAt,
        orderNumber: order.number,
        orderId: order.id,
        available: !product.deletedAt,
        statusNote: product.deletedAt
          ? "This product has been retired, but your download remains available."
          : product.status !== "PUBLISHED"
            ? "This product is no longer listed. Your download remains available."
            : null,
        versionLabel: latestVersion?.label ?? product.versionLabel,
        releasedAt: latestVersion?.releasedAt ?? null,
        files: files.map((file: ProductFile) => ({
          id: file.id,
          fileName: file.fileName,
          format: file.format,
          sizeBytes: file.sizeBytes,
          mimeType: file.mimeType,
        })),
      });
    }
  }

  return [...seen.values()];
}

export async function getDownloadUrl(
  userId: string,
  fileId: string,
  orderId?: string,
): Promise<{ url: string } | { error: string }> {
  const file = await db.productFile.findUnique({
    where: { id: fileId },
    include: { product: { include: { orderItems: { where: { order: { userId, status: "PAID" } } } } } },
  });

  if (!file || file.product.deletedAt || file.product.orderItems.length === 0) {
    return { error: "You don't have access to this file." };
  }

  if (orderId) {
    const belongs = await db.orderItem.findFirst({
      where: { orderId, productId: file.productId, order: { userId, status: "PAID" } },
    });
    if (!belongs) return { error: "You don't have access to this file." };
  }

  const { token, expiresAt } = createDownloadToken(file.id, 600);
  const params = new URLSearchParams({
    t: token,
    e: String(expiresAt),
    ...(orderId ? { o: orderId } : {}),
  });
  return { url: `/api/downloads/${file.id}?${params.toString()}` };
}

export function verifyDownload(fileId: string, token: string, expiresAt: number): boolean {
  return verifyDownloadToken(fileId, token, expiresAt);
}

export async function getFileWithProduct(fileId: string) {
  return db.productFile.findUnique({
    where: { id: fileId },
    include: {
      product: {
        include: {
          orderItems: { where: { order: { status: "PAID" } }, select: { order: { select: { userId: true } } } },
        },
      },
    },
  });
}

export async function resolvePrivateFile(storageKey: string): Promise<{ absolutePath: string; size: number }> {
  const root = privateRoot();
  const absolutePath = path.resolve(root, storageKey);
  if (!absolutePath.startsWith(path.resolve(root) + path.sep)) {
    throw new Error("Invalid storage path.");
  }
  const stat = await fs.promises.stat(absolutePath);
  return { absolutePath, size: stat.size };
}

export async function logDownload(input: {
  userId: string;
  productId: string;
  fileId: string;
  orderId?: string;
  ip?: string;
  userAgent?: string;
}) {
  await db.downloadLog.create({
    data: {
      userId: input.userId,
      productId: input.productId,
      fileId: input.fileId,
      orderId: input.orderId,
      ip: input.ip,
      userAgent: input.userAgent,
    },
  });
}

export function checksumOf(buffer: Buffer): string {
  return hashToken(buffer.toString("base64")).slice(0, 32);
}

export function publicFileUrl(key: string): string {
  return `/${key.replace(/^\/+/, "")}`;
}
