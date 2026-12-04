import "server-only";
import { Rcon } from "rcon-client";
import { db } from "./db";
import { PLAYER_RE } from "./config";

export async function deliverOrder(orderId: string) {
  // Atomically claim the order so two clicks / two requests can never deliver twice.
  const claim = await db.order.updateMany({
    where: { id: orderId, status: { in: ["PENDING", "FAILED"] } },
    data: { status: "PROCESSING" },
  });
  if (claim.count === 0) return null;

  const order = await db.order.findUnique({ where: { id: orderId }, include: { product: true } });
  if (!order) return null;

  let log = order.log ? order.log + "\n--- retry ---\n" : "";
  try {
    if (!PLAYER_RE.test(order.playerName)) throw new Error("Invalid player name");
    const cmds = order.product.commands.split("\n").map(s => s.trim()).filter(Boolean)
      .map(c => c.replace(/\{player\}/g, order.playerName));
    const rcon = await Rcon.connect({
      host: process.env.RCON_HOST!, port: Number(process.env.RCON_PORT || 25575),
      password: process.env.RCON_PASSWORD!, timeout: 8000,
    });
    try {
      for (const c of cmds) log += `> ${c}\n${await rcon.send(c)}\n`;
    } finally {
      await rcon.end().catch(() => {});
    }
    return await db.order.update({ where: { id: orderId }, data: { status: "DELIVERED", log } });
  } catch (e: any) {
    log += `ERROR: ${e?.message || "unknown"}`;
    return await db.order.update({ where: { id: orderId }, data: { status: "FAILED", log } });
  }
}
