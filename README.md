# NestEgg

A little clarity for the place you call home. NestEgg is a private household budget planner for the fictional Rivera family: Jordan and Alex, their children Luca and Mia, and Milo the cat. Warm paper, forest green, and small, thoughtful details turn the monthly money check-in into something gentler.

[![Competition](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/ayangg88/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/ayangg88/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

Referral code: ye9vf8mj

## Run locally

From this repository, run `python3 -m http.server 8000 --directory app` and open `http://localhost:8000`. Any plain static server works. No installation, build step, account, or internet connection is needed. The app uses standard browser modules and system fonts; its icons and charts are original SVG drawings.

- **Dashboard** — monthly income, spending, balance, remaining budget, category donut, recent activity, budget alerts, and two savings goals.
- **Transactions** — add, edit, and delete income or expenses; search and filter live with matching subtotals.
- **Budgets** — twelve household categories with editable monthly limits, progress, remaining amounts, and explicit overspending warnings.
- **Reports** — six-month income and expense bars, category shares, monthly balances, and insights calculated from the ledger.

November 2026 opens with 33 transactions, $6,400.00 in income, $3,917.89 in expenses, and a $4,200.00 budget. June through October each contain nine transactions. All money calculations use integer cents. Savings transfers count as expenses in this planner; goal contributions track money already set aside and do not duplicate those expenses. Budget edits apply only to the selected month. Goal balances are cumulative, independent of the month picker.

All state stays in local storage under `nestegg.household.v1`. The footer's reset control restores the original demo after confirmation. A visible message warns if browser storage is unavailable. There are no analytics, requests to external services, cookies, or dependencies.

## Entry output

Run `MAKEFUN_OUTPUT_DIR=/tmp/nestegg-output node main.ts` with Node 22.18 or later. The entry copies the static app and four genuine Chromium screenshots, then writes the dossier with the kit's unchanged frontend utility. `shots.json` records each screenshot's route and viewport. The source is split by responsibility into data/persistence, budget math, SVG charts, views/events, structure, and styling.
