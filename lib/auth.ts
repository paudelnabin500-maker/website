import "server-only";
import { cookies } from "next/headers";
import { createHmac } from "crypto";
import { safeEqual } from "./security";

const TTL_MS = 4 * 60 * 60 * 1000; // 4 hours

export function secretsOk() {
  return (process.env.ADMIN_PASSWORD || "").length >= 12 && (process.env.SESSION_SECRET || "").length >= 32;
}

const sign = (exp: string) =>
  createHmac("sha256", process.env.SESSION_SECRET || "").update(`admin.${exp}`).digest("hex");

export function makeSession() {
  const exp = String(Date.now() + TTL_MS);
  return `${exp}.${sign(exp)}`;
}

export function isAdmin(): boolean {
  if (!secretsOk()) return false;
  const c = cookies().get("admin")?.value;
  if (!c) return false;
  const [exp, sig] = c.split(".");
  if (!exp || !sig || !/^\d+$/.test(exp) || Number(exp) < Date.now()) return false;
  return safeEqual(sig, sign(exp));
}
