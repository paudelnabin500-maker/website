import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { PLAYER_RE, TXN_RE, paymentMethods } from "@/lib/config";
import { clientId, limited, sameOrigin } from "@/lib/security";

const err = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  if (!sameOrigin(req)) return err("Forbidden.", 403);
  if (await limited("order", clientId(req), 5, 600)) return err("Too many orders. Try again in a few minutes.", 429);

  const b = await req.json().catch(() => null);
  if (!b || typeof b !== "object") return err("Bad request.", 400);

  const playerName = typeof b.playerName === "string" ? b.playerName.trim() : "";
  const txnId = typeof b.txnId === "string" ? b.txnId.trim().toUpperCase() : "";
  const method = typeof b.method === "string" ? b.method : "";
  const productId = typeof b.productId === "string" ? b.productId : "";

  if (!PLAYER_RE.test(playerName)) return err("Invalid Minecraft username.", 400);
  if (!TXN_RE.test(txnId)) return err("Transaction ID must be 4–64 letters, numbers, . _ or -.", 400);
  if (!paymentMethods().some(m => m.id === method)) return err("Invalid payment method.", 400);

  const product = await db.product.findUnique({ where: { id: productId } });
  if (!product || !product.active) return err("Product not found.", 404);

  try {
    const order = await db.order.create({ data: { playerName, productId: product.id, method, txnId } });
    return NextResponse.json({ id: order.id });
  } catch {
    return err("This transaction ID was already submitted.", 409);
  }
}
