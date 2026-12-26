import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { planOrders } from "./src/strategy.ts";

// Grader entrypoint: copy PREDICTED.json to /output/PREDICTED.json (no network, no secrets).
try { mkdirSync("/output", { recursive: true }); if (existsSync("PREDICTED.json")) copyFileSync("PREDICTED.json", "/output/PREDICTED.json"); } catch {}

// Live runner (only when explicitly enabled with an API key in env; never committed).
// DRY_RUN=1 (default) prints the plan and places nothing.
const dry = process.env.DRY_RUN !== "0";
const commit8 = (process.env.COMMIT8 ?? "00000000").slice(0, 8);
const equity = Number(process.env.EQUITY_USD ?? 10000);
const prices = JSON.parse(process.env.PRICES_JSON ?? '{"SPY":600,"QQQ":520,"DIA":440,"IWM":220,"XLF":50,"XLE":90,"GLD":250}');
const orders = planOrders(equity, prices, commit8);
console.log(JSON.stringify({ dry_run: dry, orders }, null, 2));
if (!dry) {
  const key = process.env.PREDICTED_API_KEY;
  if (!key) { console.error("PREDICTED_API_KEY missing; refusing live orders"); process.exit(2); }
  for (const o of orders) {
    const r = await fetch("https://predicted.gg/v1/orders", { method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
      body: JSON.stringify(o) });
    console.log(o.client_order_id, r.status, await r.text());
  }
}
