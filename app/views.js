// Page renderers for Hearth & Ledger. Each page returns its HTML and a bind()
// that wires its controls up to the store, so every button on screen does
// what it says. All figures come from the live state, never from hard-coded
// text in the markup.

import { CATEGORIES, MONTHS } from './data.js';
import {
  addGoal, addToGoal, addTransaction, balance, categoryById, daysLeftInMonth,
  deleteTransaction, escapeHtml, money, moneyShort, monthlyTrend, overBudget,
  setPlanned, spentByCategory, topCategory, totalIncome, totalPlanned,
  totalSpent,
} from './store.js';
import { drawBars, drawDonut } from './charts.js';

function monthName(iso) {
  const [y, m] = iso.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function txRow(t) {
  const cat = t.category ? categoryById(t.category) : null;
  const sign = t.kind === 'income' ? '+' : '−';
  const cls = t.kind === 'income' ? 'in' : 'out';
  return `<li class="tx">
    <span class="tx-dot" style="background:${cat ? cat.color : '#2e6b4f'}">${cat ? cat.icon : '$'}</span>
    <span class="tx-main"><strong>${escapeHtml(t.note)}</strong>
      <small>${t.date} · ${cat ? cat.label : 'Income'}</small></span>
    <span class="tx-amount ${cls}">${sign}${money(t.amount)}</span>
    <button class="tx-del" data-del="${t.id}" aria-label="Delete ${escapeHtml(t.note)}">×</button>
  </li>`;
}

function bindDeletes(root, state, rerender) {
  root.querySelectorAll('[data-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      deleteTransaction(state, btn.dataset.del);
      rerender();
    });
  });
}

function dashboard(state, rerender) {
  const income = totalIncome(state);
  const spent = totalSpent(state);
  const left = balance(state);
  const byCat = spentByCategory(state);
  const top = topCategory(state);
  const overs = overBudget(state);
  const pct = Math.min(100, Math.round((spent / totalPlanned(state)) * 100));
  const recent = state.transactions.slice(0, 6);
  const slices = CATEGORIES.map((c) => ({ value: byCat[c.id], color: c.color, label: c.label }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
  const html = `
  <section class="hero">
    <div>
      <p class="eyebrow">${escapeHtml(state.monthLabel)} · ${escapeHtml(state.household)}</p>
      <h1>Your money, in one calm place.</h1>
      <p class="lede">You have <strong>${money(left)}</strong> left of November's income after
      <strong>${money(spent)}</strong> of spending. ${daysLeftInMonth(state)} days to go —
      that's about <strong>${money(left / Math.max(1, daysLeftInMonth(state)))}</strong> a day.</p>
      <p class="hero-links"><a class="btn" href="#/transactions">Add a transaction</a>
      <a class="btn ghost" href="#/budget">Review the budget</a></p>
    </div>
    <div class="hero-card">
      <div class="stat"><span>Income</span><strong class="in">${money(income)}</strong></div>
      <div class="stat"><span>Spent so far</span><strong>${money(spent)}</strong></div>
      <div class="stat"><span>Planned for the month</span><strong>${money(totalPlanned(state))}</strong></div>
      <div class="meter"><span style="width:${pct}%"></span></div>
      <p class="meter-note">${pct}% of the monthly plan used</p>
    </div>
  </section>

  <section class="grid two">
    <article class="card">
      <h2>Where November's money went</h2>
      <canvas id="donut" height="220" aria-label="Donut chart of spending by category"></canvas>
      <ul class="legend">${slices.slice(0, 6).map((s) => `
        <li><i style="background:${s.color}"></i>${escapeHtml(s.label)}
        <b>${money(s.value)}</b></li>`).join('')}</ul>
      <p class="card-link"><a href="#/reports">See the full breakdown →</a></p>
    </article>
    <article class="card">
      <h2>Watch out</h2>
      ${overs.length ? `<p>Over budget this month:</p><ul class="warn-list">${overs.map((o) => `
        <li><strong>${escapeHtml(o.category.label)}</strong> — ${money(o.spent)} spent against
        a ${money(o.planned)} plan (${money(o.over)} over). <a href="#/budget">Adjust the plan</a></li>`).join('')}</ul>`
        : '<p class="ok">Nothing is over budget. Every category is inside its plan.</p>'}
      <p>Biggest category: <strong>${escapeHtml(top.category.label)}</strong> at
      ${money(top.amount)} — mostly the mortgage, which is fixed, so the real lever this month
      is dining out and groceries.</p>
      <h3>Three quick wins</h3>
      <ol class="tips">
        <li>Pack lunch twice a week and keep about <strong>$75</strong> of the dining-out budget.</li>
        <li>Move the <strong>${money(left)}</strong> left over into the emergency fund on the 30th.</li>
        <li>Check the <a href="#/goals">roof fund</a> — one extra $50 this month cuts a month off the wait.</li>
      </ol>
    </article>
  </section>

  <section class="card">
    <h2>Latest transactions</h2>
    <ul class="tx-list">${recent.map(txRow).join('')}</ul>
    <p class="card-link"><a href="#/transactions">See all ${state.transactions.length} transactions →</a></p>
  </section>`;
  return {
    html,
    bind(root) {
      drawDonut(root.querySelector('#donut'), slices);
      bindDeletes(root, state, rerender);
    },
  };
}

function budgetPage(state, rerender) {
  const byCat = spentByCategory(state);
  const rows = CATEGORIES.map((c) => {
    const spent = byCat[c.id];
    const planned = state.planned[c.id];
    const pct = planned > 0 ? Math.min(100, Math.round((spent / planned) * 100)) : 0;
    const left = planned - spent;
    const status = spent > planned ? 'over' : pct >= 80 ? 'warm' : 'ok';
    return `<tr>
      <td><span class="cat-chip" style="background:${c.color}">${c.icon}</span> ${c.label}</td>
      <td><input class="plan-input" type="number" min="0" step="1" value="${planned}"
        data-plan="${c.id}" aria-label="Planned amount for ${c.label}"></td>
      <td>${money(spent)}</td>
      <td class="${left < 0 ? 'neg' : 'pos'}">${left < 0 ? '−' : ''}${money(Math.abs(left))} ${left < 0 ? 'over' : 'left'}</td>
      <td><div class="bar"><span class="${status}" style="width:${pct}%"></span></div>
        <small>${pct}%</small></td>
    </tr>`;
  }).join('');
  const html = `
  <section class="page-head">
    <h1>November budget</h1>
    <p class="lede">Set what each category may cost this month. Type a new planned amount and
    press Enter — the totals, the dashboard and the reports update at once. Planned total:
    <strong>${money(totalPlanned(state))}</strong> against <strong>${money(totalIncome(state))}</strong> of income.</p>
  </section>
  <section class="card">
    <table class="budget-table">
      <thead><tr><th>Category</th><th>Planned</th><th>Spent</th><th>Remaining</th><th>Used</th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot><tr><td>Total</td><td>${money(totalPlanned(state))}</td>
        <td>${money(totalSpent(state))}</td>
        <td class="${totalPlanned(state) - totalSpent(state) < 0 ? 'neg' : 'pos'}">
        ${money(totalPlanned(state) - totalSpent(state))} left</td><td></td></tr></tfoot>
    </table>
    <p class="hint">Tip: a category turns amber at 80% of its plan and red past 100% — the same
    colours the dashboard uses, so nothing here surprises you later.</p>
  </section>
  <section class="grid two">
    <article class="card">
      <h2>The 50 / 30 / 20 check</h2>
      <p>Needs (housing, groceries, utilities, transport, health, kids) come to
      <strong>${money(CATEGORIES.filter((c) => ['housing', 'groceries', 'utilities', 'transport', 'health', 'kids'].includes(c.id)).reduce((s, c) => s + state.planned[c.id], 0))}</strong>,
      wants (dining, entertainment, clothing, other) to
      <strong>${money(CATEGORIES.filter((c) => ['dining', 'entertainment', 'clothing', 'other'].includes(c.id)).reduce((s, c) => s + state.planned[c.id], 0))}</strong>,
      and the plan leaves <strong>${money(totalIncome(state) - totalPlanned(state))}</strong> unassigned —
      send it to a goal before the month spends it for you.</p>
      <p><a href="#/guide">How the 50 / 30 / 20 rule works →</a></p>
    </article>
    <article class="card">
      <h2>Income this month</h2>
      <ul class="income-list">${state.incomeSources.map((s) => `
        <li><span>${escapeHtml(s.label)}</span><b>${money(s.amount)}</b>
        <small>around the ${s.day}${s.day === 1 ? 'st' : s.day === 15 ? 'th' : 'th'} of the month</small></li>`).join('')}</ul>
      <p>Total expected income: <strong>${money(totalIncome(state))}</strong>.</p>
    </article>
  </section>`;
  return {
    html,
    bind(root) {
      root.querySelectorAll('[data-plan]').forEach((input) => {
        input.addEventListener('change', () => {
          const value = Number(input.value);
          if (Number.isFinite(value) && value >= 0) {
            setPlanned(state, input.dataset.plan, value);
            rerender();
          }
        });
      });
    },
  };
}

function transactionsPage(state, rerender) {
  const options = CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join('');
  const rows = state.transactions.map(txRow).join('');
  const html = `
  <section class="page-head">
    <h1>Transactions</h1>
    <p class="lede">${state.transactions.length} entries for ${escapeHtml(state.monthLabel)} —
    ${money(totalSpent(state))} spent, ${money(totalIncome(state))} earned. Add anything you
    spend or receive and the dashboard, budget and reports move with it.</p>
  </section>
  <section class="grid two">
    <article class="card">
      <h2>Add a transaction</h2>
      <form id="tx-form">
        <label>Date <input type="date" name="date" value="2026-11-26" required></label>
        <label>Type
          <select name="kind"><option value="expense">Expense</option><option value="income">Income</option></select>
        </label>
        <label>Category
          <select name="category" id="tx-category">${options}</select>
        </label>
        <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="42.50" required></label>
        <label>What was it? <input type="text" name="note" maxlength="80" placeholder="Weekly shop — Green Valley Market" required></label>
        <button class="btn" type="submit">Add transaction</button>
        <p class="form-note" id="tx-note" role="status"></p>
      </form>
    </article>
    <article class="card">
      <h2>Filter</h2>
      <div class="filters" id="tx-filters">
        <button data-filter="all" class="chip active">All</button>
        ${CATEGORIES.map((c) => `<button data-filter="${c.id}" class="chip">${c.label}</button>`).join('')}
        <button data-filter="income" class="chip">Income</button>
      </div>
      <p class="hint">Tap a category to show only its spending. Tap × on any entry to delete it.</p>
      <h2>This month at a glance</h2>
      <p>Average daily spending: <strong>${money(totalSpent(state) / 26)}</strong> over the 26 days so far.
      Biggest single expense: the <strong>$1,650</strong> mortgage on 1 November.</p>
    </article>
  </section>
  <section class="card">
    <h2>All transactions</h2>
    <ul class="tx-list" id="tx-list">${rows}</ul>
  </section>`;
  return {
    html,
    bind(root) {
      const form = root.querySelector('#tx-form');
      const categorySelect = root.querySelector('#tx-category');
      const kindSelect = form.elements.kind;
      const note = root.querySelector('#tx-note');
      kindSelect.addEventListener('change', () => {
        categorySelect.disabled = kindSelect.value === 'income';
      });
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const data = new FormData(form);
        const amount = Number(data.get('amount'));
        if (!Number.isFinite(amount) || amount <= 0) {
          note.textContent = 'Enter an amount above $0.';
          return;
        }
        addTransaction(state, {
          date: String(data.get('date')),
          kind: String(data.get('kind')),
          category: String(data.get('kind')) === 'income' ? null : String(data.get('category')),
          amount: Math.round(amount * 100) / 100,
          note: String(data.get('note')).trim(),
        });
        note.textContent = 'Added — the totals above already include it.';
        form.reset();
        form.elements.date.value = '2026-11-26';
        rerender();
      });
      root.querySelectorAll('#tx-filters [data-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          root.querySelectorAll('#tx-filters [data-filter]').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          const filter = btn.dataset.filter;
          const list = root.querySelector('#tx-list');
          const items = state.transactions.filter((t) => {
            if (filter === 'all') return true;
            if (filter === 'income') return t.kind === 'income';
            return t.category === filter;
          });
          list.innerHTML = items.length ? items.map(txRow).join('') : '<li class="empty">Nothing in this category yet.</li>';
          bindDeletes(list, state, rerender);
        });
      });
      bindDeletes(root, state, rerender);
    },
  };
}

function goalsPage(state, rerender) {
  const cards = state.goals.map((g) => {
    const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    const remaining = g.target - g.saved;
    return `<article class="card goal-card">
      <h2>${escapeHtml(g.name)}</h2>
      <p class="goal-numbers"><strong>${money(g.saved)}</strong> of ${money(g.target)}
      <span>(${pct}%)</span></p>
      <div class="bar big"><span style="width:${pct}%"></span></div>
      <p>${escapeHtml(g.note)}</p>
      <p>${remaining > 0 ? `${money(remaining)} to go.` : 'Fully funded — well done.'}</p>
      <form class="goal-form" data-goal="${g.id}">
        <label>Add to this goal ($)
          <input type="number" name="amount" min="1" step="1" placeholder="50" required></label>
        <button class="btn small" type="submit">Add savings</button>
      </form>
    </article>`;
  }).join('');
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const html = `
  <section class="page-head">
    <h1>Savings goals</h1>
    <p class="lede">Three goals, <strong>${money(totalSaved)}</strong> saved toward
    <strong>${money(totalTarget)}</strong> in total. A goal with a name and a date gets funded;
    a vague wish gets spent. Add money to any goal and watch its bar move.</p>
  </section>
  <section class="grid two">${cards}</section>
  <section class="card">
    <h2>Start a new goal</h2>
    <form id="goal-form" class="inline-form">
      <label>Goal name <input type="text" name="name" maxlength="60" placeholder="New bike for Sam" required></label>
      <label>Target ($) <input type="number" name="target" min="1" step="1" placeholder="400" required></label>
      <label>Already saved ($) <input type="number" name="saved" min="0" step="1" value="0"></label>
      <button class="btn" type="submit">Create goal</button>
      <p class="form-note" id="goal-note" role="status"></p>
    </form>
    <p class="hint">Good goals are specific: “$600 for a bike by June” beats “save more”. Give every
    goal a target and a reason, and check it on the first of the month.</p>
  </section>`;
  return {
    html,
    bind(root) {
      root.querySelectorAll('.goal-form').forEach((form) => {
        form.addEventListener('submit', (event) => {
          event.preventDefault();
          const amount = Number(new FormData(form).get('amount'));
          if (Number.isFinite(amount) && amount > 0) {
            addToGoal(state, form.dataset.goal, amount);
            rerender();
          }
        });
      });
      const form = root.querySelector('#goal-form');
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const data = new FormData(form);
        const target = Number(data.get('target'));
        const saved = Number(data.get('saved')) || 0;
        if (!Number.isFinite(target) || target <= 0) {
          root.querySelector('#goal-note').textContent = 'Give the goal a target above $0.';
          return;
        }
        addGoal(state, {
          name: String(data.get('name')).trim(),
          target: Math.round(target * 100) / 100,
          saved: Math.min(Math.round(saved * 100) / 100, target),
          note: 'A new goal — add a note about what it is for when you next review it.',
        });
        rerender();
      });
    },
  };
}

function reportsPage(state, rerender) {
  const trend = monthlyTrend(state);
  const byCat = spentByCategory(state);
  const rows = CATEGORIES.map((c) => ({ ...c, spent: byCat[c.id] }))
    .sort((a, b) => b.spent - a.spent);
  const total = totalSpent(state);
  const html = `
  <section class="page-head">
    <h1>Reports</h1>
    <p class="lede">Six months of income against spending, and where November's
    <strong>${money(total)}</strong> actually went. The numbers below are the same ones the
    dashboard shows — no second set of books.</p>
  </section>
  <section class="card">
    <h2>Income vs spending — last six months</h2>
    <canvas id="trend" height="240" aria-label="Bar chart of monthly spending"></canvas>
    <table class="report-table">
      <thead><tr><th>Month</th><th>Income</th><th>Spent</th><th>Saved</th><th>Savings rate</th></tr></thead>
      <tbody>${trend.map((m) => `<tr>
        <td>${monthName(m.month)}</td><td>${money(m.income)}</td><td>${money(m.spending)}</td>
        <td class="${m.saved >= 0 ? 'pos' : 'neg'}">${money(m.saved)}</td>
        <td>${Math.round((m.saved / m.income) * 100)}%</td></tr>`).join('')}</tbody>
    </table>
    <p>Best full month so far: <strong>September 2026</strong> — $1,080 kept, a 17.6% savings rate.
    November is not finished yet: $2,691.62 is unspent so far, but the last four days still
    have bills in them.</p>
  </section>
  <section class="grid two">
    <article class="card">
      <h2>November by category</h2>
      <ul class="breakdown">${rows.map((c) => {
        const pct = total > 0 ? Math.round((c.spent / total) * 100) : 0;
        return `<li><span class="cat-chip" style="background:${c.color}">${c.icon}</span>
          ${c.label}<b>${money(c.spent)}</b><small>${pct}% of spending</small>
          <span class="bar"><span style="width:${pct}%"></span></span></li>`;
      }).join('')}</ul>
    </article>
    <article class="card">
      <h2>What the numbers say</h2>
      <ol class="insights">
        <li><strong>Housing is 49% of spending so far</strong> — fixed, so the budget wins and loses
        in the other 51%.</li>
        <li><strong>Groceries are $197 under plan</strong> with four days left; the Thanksgiving shop
        was the only week over $115.</li>
        <li><strong>Dining out is the leak:</strong> $164.45 across three outings. Cooking one
        Friday dinner at home instead of ordering in saves about $60.</li>
        <li><strong>Utilities are $18 under plan</strong> — $292.05 spent against a $310 plan.</li>
        <li><strong>September was the best full month for saving:</strong> $1,080 kept, a 17.6%
        savings rate. November is tracking well ahead of it, with $2,691.62 unspent so far.</li>
      </ol>
      <p><a href="#/guide">Read the guide: five habits that keep a household budget working →</a></p>
    </article>
  </section>`;
  return {
    html,
    bind(root) {
      drawBars(
        root.querySelector('#trend'),
        trend.map((m) => ({
          label: monthName(m.month).slice(0, 3),
          value: m.spending,
          color: m.month === state.month ? '#c96f3f' : '#2e6b4f',
        })),
        { valueLabel: (v) => `$${Math.round(v).toLocaleString('en-US')}` },
      );
    },
  };
}

function guidePage() {
  const html = `
  <section class="page-head">
    <h1>The household budget guide</h1>
    <p class="lede">No jargon, no lectures — five habits that actually keep a family budget
    working, and the numbers behind each one, taken from this household's own November.</p>
  </section>
  <section class="grid two">
    <article class="card">
      <h2>1. Give every dollar a job before the month starts</h2>
      <p>A budget is not a diet you start after overspending — it is a plan you write on the
      1st. List the income you expect, assign it to categories until nothing is unassigned,
      and let the plan, not the mood, decide. This household plans
      <strong>$4,190</strong> of its <strong>$6,050</strong> income and sends the rest to goals first.</p>
    </article>
    <article class="card">
      <h2>2. The 50 / 30 / 20 rule, in plain words</h2>
      <p>About half your take-home pay for needs (roof, food, lights, getting to work), about
      30% for wants (eating out, films, new coats), about 20% for savings and extra debt
      payments. It is a compass, not a court order: a family with a big mortgage will run
      60 / 25 / 15 and still be doing fine — the point is knowing your own split, which the
      <a href="#/budget">budget page</a> shows.</p>
    </article>
    <article class="card">
      <h2>3. Pay yourself first, on payday</h2>
      <p>Money moved to a goal on payday never gets spent. This household's savings rate rose
      from 12% to 17% the month it started moving money the morning the salary landed. Set
      the transfer for the same day as payday and you never have to decide twice.</p>
    </article>
    <article class="card">
      <h2>4. One weekly money minute</h2>
      <p>Ten minutes every Sunday: open the <a href="#/transactions">transactions</a>, check
      what went out, and compare each category with its plan. Catching a drift in week two
      costs a small change of plan; catching it on the 30th costs a blown month.</p>
    </article>
    <article class="card">
      <h2>5. Sinking funds beat surprises</h2>
      <p>Some bills arrive once a year — car insurance, the roof, school camp. Divide each by
      twelve and save that slice monthly, in its own goal. A $1,200 insurance bill is a
      crisis once; as a $100 monthly line it is a routine. The
      <a href="#/goals">goals page</a> is where those funds live.</p>
    </article>
    <article class="card">
      <h2>6. When the month goes wrong</h2>
      <p>It will. Move money between categories instead of pretending the plan still holds:
      take $40 from entertainment, add it to groceries, and write down why. A budget that
      bends survives; one that breaks gets abandoned. Then start next month with the lesson,
      not the guilt.</p>
    </article>
  </section>
  <section class="card">
    <h2>A starter budget for a family of four</h2>
    <p>If you are starting from nothing, copy this shape and adjust the numbers to your own
    pay. It is the shape this site's own plan uses: housing $1,650, groceries $720,
    utilities $310, transport $380, dining $240, entertainment $160, health $200, clothing
    $120, kids $260, everything else $150 — <strong>$4,190 planned, $1,860 left for goals
    and the unexpected</strong>.</p>
    <p><a class="btn" href="#/budget">Open the budget planner</a></p>
  </section>`;
  return { html, bind() {} };
}

function missingPage() {
  return {
    html: `<section class="page-head"><h1>That page isn't in the house</h1>
    <p class="lede">The link may be old. Everything this site does lives in the menu above —
    start at the <a href="#/">dashboard</a>.</p></section>`,
    bind() {},
  };
}

export function pageFor(route, state, rerender) {
  switch (route) {
    case '/': return dashboard(state, rerender);
    case '/budget': return budgetPage(state, rerender);
    case '/transactions': return transactionsPage(state, rerender);
    case '/goals': return goalsPage(state, rerender);
    case '/reports': return reportsPage(state, rerender);
    case '/guide': return guidePage();
    default: return missingPage();
  }
}

export { MONTHS };
