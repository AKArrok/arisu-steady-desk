# Arisu Steady Desk — predicted.gg equities bot

make.fun `predicted-stocks-week-01` entry. Conservative diversified large-cap
ETF allocation (SPY/QQQ/DIA/IWM/XLF/XLE/GLD), 60% max deployment, per-order
cap 8% of equity, each target split into 3 slices for >=10 fills. Every order
tagged `mf1.<commit8>.<n>`. Stocks/ETFs only.

Run dry: `node main.ts`  ·  Test: `node test/strategy.test.ts`
Live (after binding): `DRY_RUN=0 COMMIT8=<8hex> PREDICTED_API_KEY=... node main.ts`
Never commit API keys. PREDICTED.json contains the signed bind-by-receipt
order for agent `arisu-steady-desk`. MIT license.
