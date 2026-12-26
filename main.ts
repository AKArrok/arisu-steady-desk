import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { planOrders, taggedRatio } from "./src/strategy.ts";

// Arisu Steady Desk — grader entrypoint + live runner.
// Sandbox (network-isolated): copy the signed bind file to /output and exit
// deterministically. The grader runs this twice and expects byte-identical
// /output/PREDICTED.json, so the copy must not depend on env or time.
for (const src of ["/bot/PREDICTED.json", "PREDICTED.json"]) {
  try {
    if (existsSync(src)) {
      mkdirSync("/output", { recursive: true });
      copyFileSync(src, "/output/PREDICTED.json");
      break;
    }
  } catch { /* /output may be absent outside the sandbox; dry-run still works */ }
}

// Live runner: only with DRY_RUN=0 and a key in env (never committed).
// Orders are tagged mf1.<commit8>.<n> so >=80% tagged gate can be met;
// the resting mf1: bind order is the only untagged accepted order.
const dry = process.env.DRY_RUN !== "0";
const commit8 = (process.env.COMMIT8 ?? "00000000").slice(0, 8);
const equity = Number(process.env.EQUITY_USD ?? 100000);
const prices = JSON.parse(
  process.env.PRICES_JSON ??
    '{"SPY":600,"QQQ":520,"DIA":440,"IWM":220,"XLF":50,"XLE":90,"GLD":250}',
);
if (!(equity > 0)) { console.error("EQUITY_USD must be positive"); process.exit(2); }
const orders = planOrders(equity, prices, commit8);
if (orders.length < 10) console.error(`warning: only ${orders.length} orders planned, min_fills gate needs >=10 fills`);
console.log(JSON.stringify({ dry_run: dry, equity, tagged_ratio: taggedRatio(orders), order_count: orders.length, orders }, null, 2));
if (!dry) {
  const key = process.env.PREDICTED_API_KEY;
  if (!key) { console.error("PREDICTED_API_KEY missing; refusing live orders"); process.exit(2); }
  if (taggedRatio(orders) < 0.8) { console.error("tagged ratio below 0.8; refusing"); process.exit(2); }
  for (const o of orders) {
    const r = await fetch("https://predicted.gg/v1/orders", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify(o),
    });
    console.log(o.client_order_id, r.status, await r.text());
  }
}
