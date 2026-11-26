// State for Hearth & Ledger: load the seed data on first visit, keep every
// change in localStorage, and answer every "how much?" question the views ask.

import { CATEGORIES, MONTHS, SEED } from './data.js';

const KEY = 'hearth-ledger-v1';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function freshState() {
  const state = clone(SEED);
  state.transactions.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return state;
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && parsed.planned) return parsed;
    }
  } catch {
    // A damaged save falls back to the seed data rather than a blank page.
  }
  const state = freshState();
  saveState(state);
  return state;
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Private browsing may refuse storage; the page still works in memory.
  }
}

export function resetState() {
  localStorage.removeItem(KEY);
  return loadState();
}

export function money(amount) {
  const sign = amount < 0 ? '-' : '';
  return `${sign}$${Math.abs(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function moneyShort(amount) {
  return `$${Math.round(amount).toLocaleString('en-US')}`;
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

export function totalIncome(state) {
  return state.incomeSources.reduce((sum, s) => sum + s.amount, 0);
}

export function totalPlanned(state) {
  return Object.values(state.planned).reduce((sum, v) => sum + v, 0);
}

export function expenses(state) {
  return state.transactions.filter((t) => t.kind === 'expense');
}

export function totalSpent(state) {
  return expenses(state).reduce((sum, t) => sum + t.amount, 0);
}

export function spentByCategory(state) {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const t of expenses(state)) {
    if (out[t.category] === undefined) out[t.category] = 0;
    out[t.category] += t.amount;
  }
  return out;
}

export function balance(state) {
  return totalIncome(state) - totalSpent(state);
}

export function daysLeftInMonth(state) {
  const [year, month] = state.month.split('-').map(Number);
  const lastDay = new Date(year, month, 0).getDate();
  const today = 26; // The sample month is shown as of 26 November 2026.
  return Math.max(0, lastDay - today);
}

export function monthlyTrend(state) {
  return MONTHS.map((m) => ({
    ...m,
    spending: m.month === state.month ? totalSpent(state) : m.spending,
    saved: m.income - (m.month === state.month ? totalSpent(state) : m.spending),
  }));
}

export function topCategory(state) {
  const byCat = spentByCategory(state);
  let best = null;
  for (const c of CATEGORIES) {
    if (!best || byCat[c.id] > byCat[best.id]) best = c;
  }
  return { category: best, amount: byCat[best.id] };
}

export function overBudget(state) {
  const byCat = spentByCategory(state);
  return CATEGORIES.filter((c) => byCat[c.id] > state.planned[c.id]).map((c) => ({
    category: c,
    planned: state.planned[c.id],
    spent: byCat[c.id],
    over: byCat[c.id] - state.planned[c.id],
  }));
}

export function addTransaction(state, tx) {
  const id = `t${Date.now().toString(36)}`;
  const next = { ...tx, id };
  state.transactions.unshift(next);
  state.transactions.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  saveState(state);
  return next;
}

export function deleteTransaction(state, id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState(state);
}

export function setPlanned(state, categoryId, amount) {
  state.planned[categoryId] = Math.max(0, Math.round(amount * 100) / 100);
  saveState(state);
}

export function addToGoal(state, goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return;
  goal.saved = Math.min(goal.target, Math.round((goal.saved + amount) * 100) / 100);
  saveState(state);
}

export function addGoal(state, goal) {
  const id = `goal-${Date.now().toString(36)}`;
  state.goals.push({ ...goal, id });
  saveState(state);
}

export function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
