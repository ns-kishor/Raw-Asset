import "server-only";
import crypto from "crypto";
import { env } from "./env";

type HeadersLike = { get(name: string): string | null };

const buckets = new Map<string, { count: number; resetAt: number }>();

/** Simple in-memory fixed-window rate limiter (single instance). */
export function rateLimit(key: string, limit: number, windowMs = 60_000) {
  const now = Date.now();
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { success: true, remaining: limit - 1, retryAfter: 0 };
  }
  if (current.count >= limit) {
    return {
      success: false,
      remaining: 0,
      retryAfter: Math.ceil((current.resetAt - now) / 1000),
    };
  }
  current.count += 1;
  return { success: true, remaining: limit - current.count, retryAfter: 0 };
}

export function clearRateLimits() {
  buckets.clear();
}

export function getClientIp(headers: HeadersLike): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return headers.get("x-real-ip") ?? "unknown";
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function generateToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString("base64url");
}

export function generateNumericCode(length = 6): string {
  const max = 10 ** length - 1;
  return String(crypto.randomInt(0, max)).padStart(length, "0");
}

export function generateOrderNumber(): string {
  const stamp = Date.now().toString(36).toUpperCase().slice(-6);
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `RA-${stamp}${rand}`;
}

export function newOrderId(): string {
  return crypto.randomUUID();
}

export function sign(value: string, secret = env.authSecret): string {
  return crypto.createHmac("sha256", secret).update(value).digest("base64url");
}

export function timingSafeEqual(a: string, b: string): boolean {
  const bufferA = Buffer.from(a);
  const bufferB = Buffer.from(b);
  if (bufferA.length !== bufferB.length) return false;
  return crypto.timingSafeEqual(bufferA, bufferB);
}

/** Signed, short-lived download token bound to a file id. */
export function createDownloadToken(fileId: string, ttlSeconds = 600): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + ttlSeconds * 1000;
  const payload = `${fileId}.${expiresAt}`;
  return { token: sign(payload), expiresAt };
}

export function verifyDownloadToken(fileId: string, token: string, expiresAt: number): boolean {
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) return false;
  const expected = sign(`${fileId}.${expiresAt}`);
  return timingSafeEqual(expected, token);
}

/** Allow only same-site relative redirects. */
export function safeNextPath(value: string | null | undefined): string {
  if (!value) return "/account";
  if (!value.startsWith("/") || value.startsWith("//")) return "/account";
  if (value.includes("\\") || value.startsWith("/api/")) return "/account";
  return value;
}

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}
