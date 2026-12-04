"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function BuyForm({ productId, methods }: { productId: string; methods: { id: string; label: string; account: string }[] }) {
  const [method, setMethod] = useState(methods[0]?.id ?? "");
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const router = useRouter();
  const m = methods.find(x => x.id === method);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(""); setBusy(true);
    const f = new FormData(e.currentTarget);
    const res = await fetch("/api/orders", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, method, playerName: f.get("playerName"), txnId: f.get("txnId") }),
    });
    const j = await res.json(); setBusy(false);
    if (!res.ok) return setErr(j.error || "Something went wrong");
    router.push(`/order/${j.id}`);
  }

  return (
    <form onSubmit={submit} style={{ maxWidth: 480 }}>
      <label htmlFor="pn">Minecraft username</label>
      <input id="pn" name="playerName" required minLength={3} maxLength={17} placeholder="Steve" />
      <label htmlFor="pm">Payment method</label>
      <select id="pm" value={method} onChange={e => setMethod(e.target.value)}>
        {methods.map(x => <option key={x.id} value={x.id}>{x.label}</option>)}
      </select>
      {m && <p className="card">Send the exact amount to <strong>{m.account}</strong>, then enter the transaction ID below.</p>}
      <label htmlFor="tx">Transaction ID</label>
      <input id="tx" name="txnId" required minLength={4} maxLength={64} />
      {err && <p style={{ color: "var(--bad)" }}>{err}</p>}
      <p><button disabled={busy}>{busy ? "Submitting…" : "Submit order"}</button></p>
    </form>
  );
}
