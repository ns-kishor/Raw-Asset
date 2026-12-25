import "server-only";
import { db } from "./db";

const cache = new Map<string, { value: string; expiresAt: number }>();

const DEFAULTS: Record<string, string> = {
  announcement: "Instant delivery · Lifetime updates · Secure checkout",
  checkoutNote: "This is a digital purchase. Files are available in your account immediately after payment.",
  downloadLimitPerProduct: "10",
  supportHours: "Mon–Fri, 9:00–18:00 (UTC+6)",
};

export async function getSetting(key: string, fallback?: string): Promise<string> {
  const now = Date.now();
  const cached = cache.get(key);
  if (cached && cached.expiresAt > now) return cached.value;

  const row = await db.siteSetting.findUnique({ where: { key } });
  const value = row?.value ?? fallback ?? DEFAULTS[key] ?? "";
  cache.set(key, { value, expiresAt: now + 60_000 });
  return value;
}

export async function clearSettingsCache() {
  cache.clear();
}
