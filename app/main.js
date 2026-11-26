// Hearth & Ledger router: hash routes for the six pages, one shared shell.
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { loadState } from './store.js';
import { pageFor } from './views.js';

const app = document.getElementById('app');
const nav = document.getElementById('main-nav');
const state = loadState();

const TITLES = {
  '/': 'Hearth & Ledger — Household Budget',
  '/budget': 'Budget Planner | Hearth & Ledger',
  '/transactions': 'Transactions | Hearth & Ledger',
  '/goals': 'Savings Goals | Hearth & Ledger',
  '/reports': 'Reports | Hearth & Ledger',
  '/guide': 'Budget Guide | Hearth & Ledger',
};

const NAV = [
  ['#/', 'Dashboard'],
  ['#/budget', 'Budget'],
  ['#/transactions', 'Transactions'],
  ['#/goals', 'Goals'],
  ['#/reports', 'Reports'],
  ['#/guide', 'Guide'],
];

nav.innerHTML = NAV.map(([href, label]) => `<a href="${href}">${label}</a>`).join('');

function currentRoute() {
  const hash = location.hash.replace(/^#/, '') || '/';
  return hash.startsWith('/') ? hash.split('?')[0] : '/';
}

function render() {
  window.__shotReady = false;
  const route = currentRoute();
  const page = pageFor(route, state, render);
  document.title = TITLES[route] || 'Hearth & Ledger — Household Budget';
  app.innerHTML = page.html;
  nav.querySelectorAll('a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === `#${route}`);
  });
  page.bind(app);
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

document.getElementById('reset-data').addEventListener('click', () => {
  localStorage.removeItem('hearth-ledger-v1');
  location.hash = '#/';
  location.reload();
});

window.addEventListener('hashchange', render);
render();
