"use server";

import { getCurrentUser } from "@/lib/auth";
import { getDownloadUrl } from "@/lib/downloads";

export async function requestDownloadAction(
  fileId: string,
  orderId?: string,
): Promise<{ url?: string; error?: string }> {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in to download files." };
  return getDownloadUrl(user.id, fileId, orderId);
}
