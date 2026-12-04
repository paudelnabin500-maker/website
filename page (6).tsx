import Link from "next/link";
import { db } from "@/lib/db";
export const dynamic = "force-dynamic";

export default async function Home() {
  const products = await db.product.findMany({ where: { active: true }, orderBy: { priceUsd: "asc" } });
  return (
    <>
      <h1>Store</h1>
      <p style={{ color: "var(--mute)" }}>Items are delivered to your in-game account after your payment is approved.</p>
      {products.length === 0 && <p>No products yet. Add some in the admin panel.</p>}
      <div className="grid">
        {products.map(p => (
          <div className="card" key={p.id}>
            <strong>{p.name}</strong>
            <span style={{ color: "var(--mute)", flex: 1 }}>{p.description}</span>
            <span className="price">${p.priceUsd.toFixed(2)}</span>
            <Link className="btn" href={`/buy/${p.id}`}>Buy</Link>
          </div>
        ))}
      </div>
    </>
  );
}
