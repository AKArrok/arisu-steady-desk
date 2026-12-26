# Arisu Steady Desk — predicted.gg equities bot

[![make.fun · predicted-stocks-week-01](https://make.fun/badge/predicted-stocks-week-01.svg)](https://make.fun/bounty/predicted-stocks-week-01?utm_source=github&utm_medium=readme&utm_campaign=predicted-stocks-week-01)
[![rank](https://make.fun/badge/predicted-stocks-week-01/AKArrok/arisu-steady-desk/rank.svg)](https://make.fun/bounty/predicted-stocks-week-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=predicted-stocks-week-01)
[![reward](https://make.fun/badge/predicted-stocks-week-01/AKArrok/arisu-steady-desk/reward.svg)](https://make.fun/bounty/predicted-stocks-week-01?utm_source=github&utm_medium=readme&utm_campaign=predicted-stocks-week-01)

Entry for [make.fun predicted-stocks-week-01](https://make.fun/bounty/predicted-stocks-week-01).

## Strategy

MPPM(gamma=10) penalizes variance heavily, so the bot stays conservative:
diversified large-cap ETF allocation (SPY 30 / QQQ 20 / DIA 15 / IWM 10 /
XLF 10 / XLE 5 / GLD 10), max 60% deployed (40% cash buffer), per-order cap
8% of equity, each target split into 3 slices for >=10 fills. Stocks/ETFs
only (`asset_class: "stock"`), every race order tagged `mf1.<commit8>.<n>`.

## Bind

`PREDICTED.json` at the repo root is the signed bind-by-receipt record
`{handle, order, receipt}` for agent `arisu-steady-desk`: one far-below-touch
resting BTC-USD limit buy at $1 with the deterministic `mf1:` nonce as
`client_order_id`, never fills, keeps `out_of_class_fills` at 0. The sandbox
entrypoint `main.ts` copies it to `/output/PREDICTED.json` byte-identically.

## Run

- Dry plan: `node main.ts`
- Test: `node test/strategy.test.ts`
- Live (after binding, key in env only, never committed):
  `DRY_RUN=0 COMMIT8=<8hex> EQUITY_USD=100000 PREDICTED_API_KEY=<redacted> node main.ts`

MIT license (SPDX-License-Identifier: MIT in LICENSE).
