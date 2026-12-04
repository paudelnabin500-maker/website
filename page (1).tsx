import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { paymentMethods } from "@/lib/config";
import BuyForm from "./BuyForm";
export const dynamic = "force-dynamic";

export default async function Buy({ params }: { params: { id: string } }) {
  const p = await db.product.findUnique({ where: { id: params.id } });
  if (!p || !p.active) notFound();
  return (
    <>
      <h1>{p.name} <span className="price">${p.priceUsd.toFixed(2)}</span></h1>
      <p style={{ color: "var(--mute)" }}>{p.description}</p>
      <BuyForm productId={p.id} methods={paymentMethods()} />
    </>
  );
}
