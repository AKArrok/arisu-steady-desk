// Conservative diversified equities strategy for MPPM(gamma=10):
// variance is heavily penalized, so keep gross exposure modest, diversify
// across liquid large-cap ETFs/stocks, rebalance in small slices, and
// require many small fills (>=10) rather than a few large bets.
export interface Target { symbol: string; weight: number }
export const TARGETS: Target[] = [
  { symbol: "SPY", weight: 0.30 },
  { symbol: "QQQ", weight: 0.20 },
  { symbol: "DIA", weight: 0.15 },
  { symbol: "IWM", weight: 0.10 },
  { symbol: "XLF", weight: 0.10 },
  { symbol: "XLE", weight: 0.05 },
  { symbol: "GLD", weight: 0.10 },
]; // sums to 1.00 of deployed capital; deployment capped below
export const MAX_DEPLOY_FRACTION = 0.60; // keep 40% cash buffer vs drawdown
export const MAX_ORDER_FRACTION = 0.08;  // per-order cap of equity
export const SLICES = 3;                 // split each target into slices -> >=10 fills

export function planOrders(equityUsd: number, prices: Record<string, number>, commit8: string) {
  if (!(equityUsd > 0)) throw new Error("equity must be positive");
  if (!/^[0-9a-f]{8}$/i.test(commit8)) throw new Error("commit8 must be 8 hex chars");
  const orders: any[] = []; let n = 0;
  for (const t of TARGETS) {
    const px = prices[t.symbol];
    if (!(px > 0)) continue;
    const totalUsd = equityUsd * MAX_DEPLOY_FRACTION * t.weight;
    for (let s = 0; s < SLICES; s++) {
      const usd = Math.min(totalUsd / SLICES, equityUsd * MAX_ORDER_FRACTION);
      const qty = Math.floor((usd / px) * 10000) / 10000;
      if (qty <= 0) continue;
      orders.push({ symbol: t.symbol, asset_class: "stock", side: "buy", qty: String(qty), type: "market", time_in_force: "gtc",
        client_order_id: `mf1.${commit8.toLowerCase()}.${++n}` });
    }
  }
  return orders;
}
export function taggedRatio(orders: {client_order_id?: string}[]) {
  if (!orders.length) return 0;
  return orders.filter(o => /^mf1\.[0-9a-f]{8}\.\d+$/.test(o.client_order_id ?? "")).length / orders.length;
}
