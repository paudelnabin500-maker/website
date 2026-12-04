import "server-only";
import { createHash, timingSafeEqual } from "crypto";
import { db } from "./db";

/** Constant-time string comparison (hashes first so lengths never leak). */
export function safeEqual(a: string, b: string) {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

/** CSRF defence: the request must come from this same site. */
export function sameOrigin(req: Request) {
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  const src = req.headers.get("origin") ?? req.headers.get("referer");
  if (!host || !src) return false;
  try { return new URL(src).host === host; } catch { return false; }
}

/** Anonymous, salted hash of the visitor's IP (we never store raw IPs). */
export function clientId(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  return createHash("sha256").update(ip + (process.env.SESSION_SECRET || "")).digest("hex").slice(0, 32);
}

/** DB-backed rate limit (works on serverless). Returns true if the caller is over the limit. */
export async function limited(bucket: string, id: string, max: number, windowSec: number) {
  const key = `${bucket}:${id}`;
  const since = new Date(Date.now() - windowSec * 1000);
  const n = await db.rateLimit.count({ where: { key, createdAt: { gte: since } } });
  if (n >= max) return true;
  await db.rateLimit.create({ data: { key } });
  if (Math.random() < 0.02) {
    await db.rateLimit.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - 86_400_000) } } }).catch(() => {});
  }
  return false;
}
