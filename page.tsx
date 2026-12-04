import { isAdmin, secretsOk } from "@/lib/auth";
import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

const errors: Record<string, string> = {
  "1": "Wrong password.",
  limit: "Too many attempts. Wait 15 minutes.",
  config: "Server is not configured: ADMIN_PASSWORD needs 12+ characters and SESSION_SECRET 32+.",
};

export default async function Admin({ searchParams }: { searchParams: { error?: string } }) {
  if (!isAdmin()) {
    return (
      <form method="POST" action="/api/admin/login" style={{ maxWidth: 360 }}>
        <h1>Admin</h1>
        <label htmlFor="pw">Password</label>
        <input id="pw" name="password" type="password" required autoComplete="current-password" />
        {searchParams.error && <p style={{ color: "var(--bad)" }}>{errors[searchParams.error] ?? "Login failed."}</p>}
        {!secretsOk() && <p style={{ color: "var(--bad)" }}>{errors.config}</p>}
        <p><button>Log in</button></p>
      </form>
    );
  }
  const [orders, products] = await Promise.all([
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 100, include: { product: true } }),
    db.product.findMany({ orderBy: { createdAt: "desc" } }),
  ]);
  return (
    <>
      <form method="POST" action="/api/admin/logout" style={{ float: "right" }}><button className="alt">Log out</button></form>
      <h1>Orders</h1>
      <div style={{ overflowX: "auto" }}>
        <table>
          <thead><tr><th>Player</th><th>Item</th><th>Payment</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {orders.map(o => (
              <tr key={o.id}>
                <td>{o.playerName}<br /><small>{o.createdAt.toISOString().slice(0, 16).replace("T", " ")}</small></td>
                <td>{o.product.name}<br />${o.product.priceUsd}</td>
                <td>{o.method}<br /><code>{o.txnId}</code></td>
                <td><span className={`tag ${o.status}`}>{o.status}</span>{o.log && <pre>{o.log}</pre>}</td>
                <td>
                  <form method="POST" action={`/api/admin/orders/${o.id}`} style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {o.status === "PENDING" && <><button name="action" value="approve">Approve &amp; deliver</button><button className="danger" name="action" value="reject">Reject</button></>}
                    {o.status === "FAILED" && <button name="action" value="retry">Retry delivery</button>}
                    {o.status === "PROCESSING" && <button className="alt" name="action" value="reset">Reset stuck order</button>}
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h1>Products</h1>
      <table>
        <tbody>
          {products.map(p => (
            <tr key={p.id}>
              <td>{p.name}</td><td>${p.priceUsd}</td><td>{p.active ? "Active" : "Hidden"}</td>
              <td><form method="POST" action="/api/admin/products"><input type="hidden" name="id" value={p.id} />
                <button className="alt" name="action" value="toggle">{p.active ? "Hide" : "Show"}</button></form></td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Add product</h2>
      <form method="POST" action="/api/admin/products" style={{ maxWidth: 480 }}>
        <input type="hidden" name="action" value="create" />
        <label>Name</label><input name="name" required maxLength={80} />
        <label>Description</label><input name="description" maxLength={300} />
        <label>Price (USD)</label><input name="priceUsd" type="number" step="0.01" min="0.01" max="10000" required />
        <label>Console commands (one per line, use {"{player}"})</label>
        <textarea name="commands" rows={4} required maxLength={2000} placeholder={"lp user {player} parent add vip"} />
        <p><button>Create product</button></p>
      </form>
    </>
  );
}
