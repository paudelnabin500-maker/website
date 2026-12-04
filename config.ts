export type Method = { id: string; label: string; account: string };
export function paymentMethods(): Method[] {
  try { return JSON.parse(process.env.PAYMENT_METHODS || "[]"); } catch { return []; }
}
export const PLAYER_RE = /^\.?[A-Za-z0-9_]{3,16}$/;   // Java names, plus Bedrock "." prefix
export const TXN_RE = /^[A-Za-z0-9._-]{4,64}$/;
