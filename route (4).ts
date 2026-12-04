import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { sameOrigin } from "@/lib/security";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return new NextResponse("Forbidden", { status: 403 });
  if (!isAdmin()) return new NextResponse("Unauthorized", { status: 401 });

  const f = await req.formData();
  const act = String(f.get("action"));
  if (act === "create") {
    const name = String(f.get("name") ?? "").trim().slice(0, 80);
    const description = String(f.get("description") ?? "").trim().slice(0, 300);
    const price = Number(f.get("priceUsd"));
    const commands = String(f.get("commands") ?? "").trim().slice(0, 2000);
    if (!name || !commands || !Number.isFinite(price) || price <= 0 || price > 10000)
      return new NextResponse("Invalid product", { status: 400 });
    await db.product.create({ data: { name, description, priceUsd: Math.round(price * 100) / 100, commands } });
  } else if (act === "toggle") {
    const p = await db.product.findUnique({ where: { id: String(f.get("id")) } });
    if (p) await db.product.update({ where: { id: p.id }, data: { active: !p.active } });
  }
  return NextResponse.redirect(new URL("/admin", req.url), 303);
}
