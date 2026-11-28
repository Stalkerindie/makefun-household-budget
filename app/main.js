// NestLedger entry point: hash routing between the five sections and
// wiring each page's controls after it renders.
//
//   #/               overview dashboard
//   #/transactions   add, edit, delete and filter transactions
//   #/budget         category limits and progress
//   #/goals          savings goals and the six-month trend
//   #/tools          emergency fund, 50/30/20 and affordability tools
//
// window.__shotReady tells a screenshot script the page is on screen.

import { resetState } from './store.js';
import {
  renderBudget,
  renderDashboard,
  renderGoals,
  renderTools,
  renderTransactions,
  uiState,
  wireBudget,
  wireGoals,
  wireTools,
  wireTransactions,
} from './views.js';

const app = document.getElementById('app');

const ROUTES = {
  dashboard: { title: 'Overview', render: renderDashboard, wire: null },
  transactions: { title: 'Transactions', render: renderTransactions, wire: wireTransactions },
  budget: { title: 'Budget', render: renderBudget, wire: wireBudget },
  goals: { title: 'Goals & trend', render: renderGoals, wire: wireGoals },
  tools: { title: 'Calculators', render: renderTools, wire: wireTools },
};

function routeName() {
  const hash = location.hash.replace(/^#\//, '').split(/[/?]/)[0];
  return Object.hasOwn(ROUTES, hash) ? hash : 'dashboard';
}

function markNav(name) {
  document.querySelectorAll('[data-nav]').forEach((link) => {
    link.classList.toggle('active', link.getAttribute('data-nav') === name);
  });
}

function render() {
  window.__shotReady = false;
  const name = routeName();
  const route = ROUTES[name];
  document.title = `${route.title} | NestLedger — Household Budget`;
  app.innerHTML = route.render();
  markNav(name);
  if (route.wire) route.wire(render);
  window.__shotReady = true;
}

const resetButton = document.getElementById('reset-demo');
if (resetButton) {
  resetButton.addEventListener('click', () => {
    resetState();
    uiState.editingId = null;
    uiState.filterType = 'all';
    uiState.filterCategory = 'all';
    uiState.query = '';
    uiState.message = 'Demo data restored.';
    uiState.messageError = false;
    render();
  });
}

window.addEventListener('hashchange', () => {
  window.scrollTo(0, 0);
  render();
});
render();
