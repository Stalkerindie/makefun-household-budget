# NestLedger — Household Budget

A household budget site that runs entirely in the browser from its own files: this month's income, spending, money left and savings at a glance; transactions you can add, edit, delete and filter; category budgets with limits and progress bars; a spending donut and six-month trend drawn by the site's own code; savings goals; and three calculators (emergency fund, 50/30/20 check, and "can we afford it?"). Demo household data is included, every figure updates live, and edits persist in local storage. Works on desktop and phone with no network requests.

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Stalkerindie/makefun-household-budget/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Stalkerindie/makefun-household-budget/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Bounty: https://make.fun/bounty/best-household-budget-site-20261126-1457

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. Any static server with `app/` at its root works the same.

## Layout

- `app/index.html` — page shell and section navigation
- `app/data.js` — demo household: categories, November transactions, goals, history
- `app/store.js` — local-storage state, transaction editing, all money math
- `app/charts.js` — hand-built SVG donut and trend charts
- `app/views.js` — the five pages and their controls
- `app/main.js` — hash routing
- `main.ts` — hands the site in: copies `app/` and `screenshots/` to the output and writes the dossier
