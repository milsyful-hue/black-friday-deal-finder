# DealAudit — Real Black Friday Deals, Verified

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/milsyful-hue/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/milsyful-hue/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A static Black Friday / Cyber Monday deal finder. **63 deals, each checked by hand on 28 Nov 2026** — product, store, store link, sale price, usual price, discount, coupon code, end date, renewal terms, and an honest verdict on whether it is really a deal.

## What makes it different

- **Every price was read, not copied.** 17 deals were verified on the store's own pricing page (ScreenSage, Broadcast, Shadcnblocks, Makerkit, TidyCal, BoltAI, Compresto, Paperform, OptinMonster, SendFox); the rest were read in a deals source that names the store. Each card says when the price was checked and where it was read.
- **The discount is arithmetic.** Sale vs usual, computed — so the two numbers always add up. A deal whose renewal eats the saving says so on its card.
- **An honest verdict on every deal.** `TRUE LOW` (deep cut on a pay-once licence), `STRONG DEAL`, `GOOD DEAL`, or `ROUTINE SALE` — a fixed rule, not a feeling, with the evidence written out.
- **Built for shoppers.** Search, filters by category / store / discount / type / verdict, five sorts including a value score, a detail page per deal with the full price math, and a same-product plan comparison where a product has several plans.
- **Fully offline.** Static files under `app/`, no network requests, no tracking, no cookies. Works on desktop and phone.

## Run it

```sh
node serve.ts   # serves app/ at http://localhost:8080
```

Or open `app/index.html` directly in a browser. `main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to `/output` and writes `/output/dossier.json` via the vendored `vendor/makefun-frontend.ts`.

## Entry

Built for the make.fun bounty [Build the best real Black Friday deal finder](https://make.fun/bounty/black-friday-deal-finder-01) ($250, 20 places paid). MIT licensed.
