import { notFound } from "next/navigation";
import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function OrderPage({ params }: { params: { id: string } }) {
  const o = await db.order.findUnique({ where: { id: params.id }, include: { product: true } });
  if (!o) notFound();
  const msg: Record<string, string> = {
    PROCESSING: "Delivering your items now. Refresh in a few seconds.",
    PENDING: "We're checking your payment. This page updates when you refresh.",
    DELIVERED: "Delivered! Check in-game. If you're offline, relog.",
    FAILED: "Payment accepted, but delivery failed. An admin will retry it.",
    REJECTED: "We couldn't verify this payment. Contact staff with your order ID.",
  };
  return (
    <>
      <h1>Order status</h1>
      <div className="card" style={{ maxWidth: 480 }}>
        <div>Order ID: <code>{o.id}</code></div>
        <div>{o.product.name} for <strong>{o.playerName}</strong></div>
        <div className={o.status}>{o.status}</div>
        <p>{msg[o.status]}</p>
      </div>
    </>
  );
}
