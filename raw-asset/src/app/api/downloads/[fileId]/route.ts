import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import fs from "node:fs";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import {
  getClientIp,
  rateLimit,
  verifyDownloadToken,
} from "@/lib/security";
import { logDownload, resolvePrivateFile } from "@/lib/downloads";
import { getSetting } from "@/lib/settings";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ fileId: string }> },
) {
  const { fileId } = await params;
  const token = request.nextUrl.searchParams.get("t") ?? "";
  const expiresAt = Number(request.nextUrl.searchParams.get("e") ?? 0);
  const orderId = request.nextUrl.searchParams.get("o") ?? undefined;

  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent("/account/downloads")}`);

  if (!verifyDownloadToken(fileId, token, expiresAt)) {
    redirect("/account/downloads?error=expired");
  }

  const limit = rateLimit(`download:${user.id}`, 30, 60_000);
  if (!limit.success) {
    redirect("/account/downloads?error=limit");
  }

  const file = await db.productFile.findUnique({
    where: { id: fileId },
    include: { product: true },
  });

  if (!file || file.product.deletedAt) {
    redirect("/account/downloads?error=missing");
  }

  const ownership = await db.orderItem.findFirst({
    where: {
      productId: file.productId,
      order: { userId: user.id, status: "PAID" },
    },
    select: { orderId: true },
  });

  if (!ownership) {
    redirect("/account/downloads?error=unauthorized");
  }

  const limitPerProduct = Number(await getSetting("downloadLimitPerProduct", "10"));
  if (Number.isFinite(limitPerProduct) && limitPerProduct > 0) {
    const recent = await db.downloadLog.count({
      where: {
        userId: user.id,
        productId: file.productId,
        downloadedAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      },
    });
    if (recent >= limitPerProduct) {
      redirect("/account/downloads?error=limit");
    }
  }

  let stream: fs.ReadStream;
  try {
    const { absolutePath } = await resolvePrivateFile(file.storageKey);
    stream = fs.createReadStream(absolutePath);
  } catch {
    redirect("/account/downloads?error=missing");
  }

  const requestHeaders = await headers();
  await logDownload({
    userId: user.id,
    productId: file.productId,
    fileId: file.id,
    orderId,
    ip: getClientIp(requestHeaders),
    userAgent: requestHeaders.get("user-agent") ?? undefined,
  });

  return new NextResponse(stream as unknown as BodyInit, {
    status: 200,
    headers: {
      "Content-Type": file.mimeType || "application/octet-stream",
      "Content-Length": String(file.sizeBytes),
      "Content-Disposition": `attachment; filename="${sanitizeFilename(file.fileName)}"`,
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
}
