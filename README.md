# Hearth & Ledger — Household Budget Site

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/xiaomei8939/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/xiaomei8939/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)

A calm, working household budget site — built for the
[best-household-budget-site-20261126-1457](https://make.fun/c/best-household-budget-site-20261126-1457)
bounty on make.fun. Plain static files under `app/`, no build step, no network
requests: open `app/index.html` from any static server and it just works.

## What it does

- **Dashboard** — November 2026 at a glance: income vs spending, money left,
  daily allowance, a donut chart of spending by category, over-budget warnings,
  and three quick wins.
- **Budget planner** — set a planned amount per category; totals, the dashboard
  and the reports update at once. Categories turn amber at 80% and red past 100%.
- **Transactions** — add income or expenses, filter by category, delete entries.
  28 sample entries for November 2026 ship with the site.
- **Savings goals** — emergency fund, summer road trip, new roof fund, each with
  a progress bar; add money to a goal or create a new one.
- **Reports** — six months of income vs spending, savings rates, a bar chart,
  and a category breakdown with plain-language insights.
- **Guide** — six habits that keep a household budget working, with the numbers
  behind each one taken from the household's own month.

Everything is computed live in the browser and persists in `localStorage`;
the reset link in the footer restores the sample data.

## Run it

```sh
node serve.ts        # serves app/ at http://localhost:8080
```

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored `vendor/makefun-frontend.ts` library.

## License

MIT — see [LICENSE](LICENSE).
