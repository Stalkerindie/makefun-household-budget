// NestLedger pages: overview, transactions, budget, goals and
// calculators. Each render function returns HTML for one hash route and
// its wire function attaches the controls on that page.

import { CATEGORIES, MONTH_LABEL } from './data.js';
import {
  addGoalContribution,
  addTransaction,
  categoryName,
  deleteTransaction,
  essentialMonthlySpend,
  monthTotals,
  needsWantsSplit,
  setLimit,
  sixMonthTrend,
  sortedTransactions,
  spendingByCategory,
  state,
  updateTransaction,
  weeklySummary,
} from './store.js';
import { donutChart, donutLegend, money, progressBar, progressClass, trendChart } from './charts.js';

export const uiState = {
  filterType: 'all',
  filterCategory: 'all',
  query: '',
  editingId: null,
  message: '',
  messageError: false,
};

function esc(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function fmtDate(iso) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const parts = String(iso).split('-');
  if (parts.length !== 3) return iso;
  return `${Number(parts[2])} ${months[Number(parts[1]) - 1] || ''}`;
}

function signedAmount(t) {
  if (t.type === 'income') return `+${money(t.amount)}`;
  if (t.type === 'savings') return money(t.amount);
  return `-${money(t.amount)}`;
}

function amountClass(t) {
  if (t.type === 'income') return 'in';
  if (t.type === 'savings') return 'save';
  return '';
}

function tagClass(t) {
  if (t.type === 'income') return 'tag income';
  if (t.type === 'savings') return 'tag savings';
  return 'tag';
}

function healthBadge() {
  const totals = monthTotals();
  const over = spendingByCategory().filter((r) => r.limit > 0 && r.spent > r.limit);
  const rate = totals.income > 0 ? Math.round((totals.saved / totals.income) * 100) : 0;
  if (over.length > 0) {
    return `<span class="health warn">${over.length} ${over.length === 1 ? 'category' : 'categories'} over budget · saving ${rate}% of income</span>`;
  }
  return `<span class="health">On track · saving ${rate}% of income</span>`;
}

function budgetRow(row, withLimitForm) {
  const pct = row.limit > 0 ? (row.spent / row.limit) * 100 : 0;
  const remaining = row.limit - row.spent;
  const note = remaining >= 0
    ? `${money(remaining)} left · ${Math.round(pct)}% used`
    : `Over by ${money(-remaining)} · ${Math.round(pct)}% used`;
  const form = withLimitForm
    ? `<form class="limit-form" data-limit-form="${row.id}">
        <label for="limit-${row.id}">Monthly limit</label>
        <input id="limit-${row.id}" name="limit" type="number" min="0" step="1" value="${row.limit}">
        <button class="btn btn-small" type="submit">Save limit</button>
      </form>`
    : '';
  return `<div class="budget-row">
    <div class="budget-top"><span class="cat">${esc(row.name)}</span><span class="figs"><strong>${money(row.spent)}</strong> of ${money(row.limit)}</span></div>
    ${progressBar(row.spent, row.limit)}
    <div class="budget-note${remaining < 0 ? ' over' : ''}">${note}</div>
    ${form}
  </div>`;
}

function weeklySection() {
  const weeks = weeklySummary();
  const maxSpent = Math.max(...weeks.map((w) => w.spent), 0);
  const heaviest = weeks.reduce((best, w) => (w.spent > (best ? best.spent : 0) ? w : best), null);
  // Average in whole cents, so the figure rounds the way money does.
  const average = Math.round(weeks.reduce((sum, w) => sum + Math.round(w.spent * 100), 0) / weeks.length) / 100;
  const drawingWeeks = weeks.filter((w) => w.left < 0).length;
  const blocks = weeks.map((w) => {
    const width = maxSpent > 0 ? (w.spent / maxSpent) * 100 : 0;
    const topLine = w.top
      ? `Top spend: ${esc(w.top.name)} ${money(w.top.amount)}`
      : 'No spending this week';
    return `<div class="week">
      <div class="week-top"><span class="week-label">${w.label}</span><span class="week-count">${w.count} ${w.count === 1 ? 'transaction' : 'transactions'}</span></div>
      <div class="week-spent">${money(w.spent)} <small>spent</small></div>
      <div class="bar" role="img" aria-label="${w.label} spending ${money(w.spent)}"><span class="${w === heaviest && w.spent > 0 ? 'near' : ''}" style="width:${width.toFixed(1)}%"></span></div>
      <ul class="week-figs">
        <li><span>Income</span><strong>${money(w.income)}</strong></li>
        <li><span>Saved</span><strong>${money(w.saved)}</strong></li>
        <li><span>Left</span><strong class="${w.left < 0 ? 'neg' : ''}">${money(w.left)}</strong></li>
      </ul>
      <p class="week-top-cat">${topLine}</p>
    </div>`;
  }).join('');
  const insight = heaviest && heaviest.spent > 0
    ? `Heaviest week: ${heaviest.label} at ${money(heaviest.spent)} spent${heaviest.top ? `, led by ${esc(heaviest.top.name)} (${money(heaviest.top.amount)})` : ''}. Average weekly spend is ${money(average)}${drawingWeeks > 0 ? `, and ${drawingWeeks} of the ${weeks.length} weeks spend more than they bring in` : ''}.`
    : 'Add a transaction and each week fills in here.';
  return `<section class="card weekly" aria-label="Weekly summary">
      <h2>Week by week</h2>
      <p class="sub">November in four weeks: what came in, what went out, and what each week left. Updates with every transaction.</p>
      <div class="week-grid">${blocks}</div>
      <p class="weekly-note">${insight}</p>
    </section>`;
}

function goalBlock(goal, withForm) {
  const pct = goal.target > 0 ? Math.min(100, (goal.saved / goal.target) * 100) : 0;
  const form = withForm
    ? `<form class="contrib" data-contrib-form="${goal.id}">
        <label for="contrib-${goal.id}">Add to this goal</label>
        <input id="contrib-${goal.id}" name="amount" type="number" min="1" step="1" value="50">
        <button class="btn btn-small" type="submit">Add</button>
      </form>`
    : '';
  return `<div class="goal">
    <div class="goal-top"><span class="gname">${esc(goal.name)}</span><span class="gpct">${Math.round(pct)}%</span></div>
    <div class="bar"><span class="${progressClass(pct)}" style="width:${pct.toFixed(1)}%"></span></div>
    <div class="goal-figs">${money(goal.saved)} saved of ${money(goal.target)} · ${money(goal.target - goal.saved)} to go · ${esc(goal.note)}</div>
    ${form}
  </div>`;
}

export function renderDashboard() {
  const totals = monthTotals();
  const byCategory = spendingByCategory();
  const watch = [...byCategory]
    .sort((a, b) => (b.limit ? b.spent / b.limit : 0) - (a.limit ? a.spent / a.limit : 0))
    .slice(0, 4);
  const trend = sixMonthTrend();
  const goals = state.goals.map((g) => goalBlock(g, false)).join('');
  const recent = sortedTransactions().slice(0, 5).map((t) => `<li>
      <span class="when">${fmtDate(t.date)}</span>
      <span class="what">${esc(t.description)}</span>
      <span class="amt ${amountClass(t)}">${signedAmount(t)}</span>
    </li>`).join('');
  return `<div class="page-head">
      <h1>${MONTH_LABEL}</h1>
      <p>Your household money this month, at a glance.</p>
      ${healthBadge()}
    </div>
    <section class="cards" aria-label="Month summary">
      <div class="stat income"><div class="label">Income</div><div class="value">${money(totals.income)}</div><div class="note">Salary, freelance and interest</div></div>
      <div class="stat"><div class="label">Spent</div><div class="value">${money(totals.spent)}</div><div class="note">Across ${byCategory.filter((r) => r.spent > 0).length} categories</div></div>
      <div class="stat left"><div class="label">Left to spend</div><div class="value">${money(totals.left)}</div><div class="note">After spending and saving</div></div>
      <div class="stat saved"><div class="label">Saved</div><div class="value">${money(totals.saved)}</div><div class="note">${totals.income > 0 ? Math.round((totals.saved / totals.income) * 100) : 0}% of income put aside</div></div>
    </section>
    ${weeklySection()}
    <section class="grid-side">
      <div class="card">
        <h2>Where the money went</h2>
        <p class="sub">Spending by category this month.</p>
        <div class="donut-wrap">${donutChart(byCategory)}${donutLegend(byCategory)}</div>
        <p><a class="card-link" href="#/budget">See every category budget &rarr;</a></p>
      </div>
      <div class="card">
        <h2>Budget watch</h2>
        <p class="sub">The categories closest to their monthly limit.</p>
        ${watch.map((r) => budgetRow(r, false)).join('')}
        <p><a class="card-link" href="#/transactions">Add or fix a transaction &rarr;</a></p>
      </div>
    </section>
    <section class="grid-2">
      <div class="card">
        <h2>Six-month trend</h2>
        <p class="sub">Income against spending, June to November. November updates as you edit.</p>
        <div class="trend-legend"><span><span class="swatch" style="background:#0f766e"></span>Income</span><span><span class="swatch" style="background:#ea580c"></span>Spent</span><span>Saved labelled under each month</span></div>
        ${trendChart(trend, 520, 220)}
        <p><a class="card-link" href="#/goals">Goals and the full trend &rarr;</a></p>
      </div>
      <div class="card">
        <h2>Savings goals</h2>
        <p class="sub">Progress toward what the household is saving for.</p>
        ${goals}
        <h2 style="margin-top:16px">Latest activity</h2>
        <ul class="mini-list">${recent}</ul>
      </div>
    </section>`;
}

function categoryOptions(selected) {
  return CATEGORIES.map((c) => `<option value="${c.id}"${c.id === selected ? ' selected' : ''}>${esc(c.name)}</option>`).join('');
}

function filteredTransactions() {
  const query = uiState.query.trim().toLowerCase();
  return sortedTransactions().filter((t) => {
    if (uiState.filterType !== 'all' && t.type !== uiState.filterType) return false;
    if (uiState.filterCategory !== 'all' && t.category !== uiState.filterCategory) return false;
    if (query && !`${t.description} ${categoryName(t.category)}`.toLowerCase().includes(query)) return false;
    return true;
  });
}

export function renderTransactions() {
  const editing = uiState.editingId
    ? state.transactions.find((t) => t.id === uiState.editingId)
    : null;
  const rows = filteredTransactions();
  let fIncome = 0;
  let fSpent = 0;
  let fSaved = 0;
  for (const t of rows) {
    if (t.type === 'income') fIncome += t.amount;
    else if (t.type === 'savings') fSaved += t.amount;
    else fSpent += t.amount;
  }
  const body = rows.map((t) => `<tr>
      <td class="date">${fmtDate(t.date)}</td>
      <td>${esc(t.description)}</td>
      <td class="hide-phone"><span class="${tagClass(t)}">${esc(categoryName(t.category))}</span></td>
      <td class="amt ${amountClass(t)}">${signedAmount(t)}</td>
      <td class="row-actions">
        <button class="btn btn-ghost btn-small" type="button" data-edit="${t.id}">Edit</button>
        <button class="btn btn-danger btn-small" type="button" data-delete="${t.id}">Delete</button>
      </td>
    </tr>`).join('');
  const chip = (value, label) => `<button type="button" class="chip${uiState.filterType === value ? ' active' : ''}" data-filter-type="${value}">${label}</button>`;
  return `<div class="page-head">
      <h1>Transactions</h1>
      <p>Every dollar in and out this month. Add, edit or delete — the overview updates at once.</p>
    </div>
    <section class="grid-side">
      <div class="card">
        <h2>${editing ? 'Edit transaction' : 'Add a transaction'}</h2>
        <p class="sub">${editing ? 'Change the details, then save.' : 'Record income, spending or a savings transfer.'}</p>
        <form class="form-grid" id="tx-form">
          <label>Type
            <select name="type" id="tx-type">
              <option value="expense"${!editing || editing.type === 'expense' ? ' selected' : ''}>Expense</option>
              <option value="income"${editing && editing.type === 'income' ? ' selected' : ''}>Income</option>
              <option value="savings"${editing && editing.type === 'savings' ? ' selected' : ''}>Savings transfer</option>
            </select>
          </label>
          <label>Description
            <input name="description" id="tx-description" type="text" required maxlength="80" placeholder="e.g. Groceries — weekly shop" value="${editing ? esc(editing.description) : ''}">
          </label>
          <label id="tx-category-label">Category
            <select name="category" id="tx-category">${categoryOptions(editing ? editing.category : 'groceries')}</select>
            <span>Used for expenses; income and savings file themselves.</span>
          </label>
          <label>Amount ($)
            <input name="amount" id="tx-amount" type="number" required min="0.01" step="0.01" placeholder="0.00" value="${editing ? editing.amount : ''}">
          </label>
          <label>Date
            <input name="date" id="tx-date" type="date" required value="${editing ? editing.date : '2026-11-26'}">
          </label>
          <div class="form-actions">
            <button class="btn" type="submit">${editing ? 'Save changes' : 'Add transaction'}</button>
            ${editing ? '<button class="btn btn-ghost" type="button" id="tx-cancel">Cancel edit</button>' : ''}
          </div>
          <div class="form-msg${uiState.messageError ? ' error' : ''}" id="tx-message">${esc(uiState.message)}</div>
        </form>
      </div>
      <div class="card">
        <h2>${MONTH_LABEL} activity</h2>
        <p class="sub">Filter by kind or category, or search a description.</p>
        <div class="filters">
          ${chip('all', 'All')}${chip('income', 'Income')}${chip('expense', 'Expenses')}${chip('savings', 'Savings')}
          <input type="search" id="tx-search" placeholder="Search transactions" value="${esc(uiState.query)}">
          <select id="tx-filter-category" aria-label="Filter by category">
            <option value="all"${uiState.filterCategory === 'all' ? ' selected' : ''}>All categories</option>
            ${CATEGORIES.map((c) => `<option value="${c.id}"${uiState.filterCategory === c.id ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}
            <option value="income"${uiState.filterCategory === 'income' ? ' selected' : ''}>Income</option>
            <option value="savings"${uiState.filterCategory === 'savings' ? ' selected' : ''}>Savings</option>
          </select>
        </div>
        <table class="tx-table">
          <thead><tr><th>Date</th><th>Description</th><th class="hide-phone">Category</th><th style="text-align:right">Amount</th><th></th></tr></thead>
          <tbody>${body || '<tr><td colspan="5">No transactions match. Clear the search or add one.</td></tr>'}</tbody>
        </table>
        <p class="list-total">Showing ${rows.length} of ${state.transactions.length} transactions · Income ${money(fIncome)} · Spent ${money(fSpent)} · Saved ${money(fSaved)}</p>
      </div>
    </section>`;
}

export function renderBudget() {
  const byCategory = spendingByCategory();
  const totalLimit = byCategory.reduce((sum, r) => sum + r.limit, 0);
  const totalSpent = byCategory.reduce((sum, r) => sum + r.spent, 0);
  const ordered = [...byCategory].sort((a, b) => (b.limit ? b.spent / b.limit : 0) - (a.limit ? a.spent / a.limit : 0));
  return `<div class="page-head">
      <h1>Category budgets</h1>
      <p>A monthly limit for each kind of spending, with progress as the month fills up.</p>
      ${healthBadge()}
    </div>
    <section class="grid-side">
      <div class="card">
        <h2>Spending share</h2>
        <p class="sub">${money(totalSpent)} spent of ${money(totalLimit)} budgeted across ${byCategory.length} categories.</p>
        <div class="donut-wrap">${donutChart(byCategory, 210)}${donutLegend(byCategory)}</div>
        <p><a class="card-link" href="#/transactions">Review the transactions behind these numbers &rarr;</a></p>
      </div>
      <div class="card">
        <h2>Limits and progress</h2>
        <p class="sub">Closest to the limit first. Change any limit and save — progress follows immediately.</p>
        ${ordered.map((r) => budgetRow(r, true)).join('')}
      </div>
    </section>`;
}

export function renderGoals() {
  const trend = sixMonthTrend();
  const essentials = essentialMonthlySpend();
  const emergency = state.goals.find((g) => g.id === 'g1');
  const cover = emergency && essentials > 0 ? (emergency.saved / essentials) : 0;
  const trendRows = trend.map((m) => `<li>
      <span class="when">${m.label}</span>
      <span class="what">Income ${money(m.income)} · Spent ${money(m.spent)}</span>
      <span class="amt">saved ${money(m.saved)}</span>
    </li>`).join('');
  return `<div class="page-head">
      <h1>Goals &amp; trend</h1>
      <p>What the household is saving for, and how the last six months went.</p>
    </div>
    <section class="grid-2">
      <div class="card">
        <h2>Six-month trend</h2>
        <p class="sub">Income against spending each month. November is live from your transactions.</p>
        <div class="trend-legend"><span><span class="swatch" style="background:#0f766e"></span>Income</span><span><span class="swatch" style="background:#ea580c"></span>Spent</span><span>Saved labelled under each month</span></div>
        ${trendChart(trend, 540, 240)}
        <ul class="mini-list">${trendRows}</ul>
      </div>
      <div class="card">
        <h2>Savings goals</h2>
        <p class="sub">Add money to a goal and watch the bar move.</p>
        ${state.goals.map((g) => goalBlock(g, true)).join('')}
        <div class="calc-out">
          <p><strong>Emergency cover: ${cover.toFixed(1)} months</strong></p>
          <p>${emergency ? money(emergency.saved) : '$0'} set aside against ${money(essentials)} of essential spending this month. Six months is a common target — size yours in the <a href="#/tools">emergency fund calculator</a>.</p>
        </div>
      </div>
    </section>`;
}

export function renderTools() {
  const totals = monthTotals();
  const essentials = Math.round(essentialMonthlySpend());
  const emergency = state.goals.find((g) => g.id === 'g1');
  const currentSavings = emergency ? emergency.saved : 0;
  const split = needsWantsSplit();
  const pctOf = (value) => (split.income > 0 ? Math.round((value / split.income) * 100) : 0);
  const splitRow = (name, value, targetPct, color) => {
    const pct = pctOf(value);
    return `<div class="split-row">
      <div class="split-top"><span class="sname">${name}</span><span>${money(value)} · ${pct}% of income</span></div>
      <div class="bar"><span style="width:${Math.min(100, pct)}%;background:${color}"></span></div>
      <div class="budget-note">50/30/20 guide: about ${targetPct}%</div>
    </div>`;
  };
  return `<div class="page-head">
      <h1>Calculators</h1>
      <p>Three quick tools that use this month\u2019s real figures. Change any number and the answer updates.</p>
    </div>
    <section class="grid-2">
      <div class="card">
        <h2>Emergency fund calculator</h2>
        <p class="sub">How much cushion to aim for, and how long it takes to get there.</p>
        <form class="form-grid" id="emergency-form">
          <label>Essential spending per month ($)
            <input id="ef-essentials" type="number" min="0" step="1" value="${essentials}">
            <span>Prefilled from this month\u2019s needs: housing, groceries, utilities, transport, health, kids and household.</span>
          </label>
          <label>Months of cover: <span id="ef-months-label">6</span>
            <input id="ef-months" type="range" min="1" max="12" step="1" value="6">
          </label>
          <label>Already saved ($)
            <input id="ef-saved" type="number" min="0" step="1" value="${currentSavings}">
          </label>
          <label>Saving per month ($)
            <input id="ef-monthly" type="number" min="0" step="1" value="550">
          </label>
        </form>
        <div class="calc-out" id="ef-out"></div>
      </div>
      <div class="card">
        <h2>50/30/20 check</h2>
        <p class="sub">A rough guide: about 50% of income on needs, 30% on wants, 20% saved. Here is this household against it.</p>
        ${splitRow('Needs', split.needs, 50, '#0f766e')}
        ${splitRow('Wants', split.wants, 30, '#ea580c')}
        ${splitRow('Saved', split.saved, 20, '#ca8a04')}
        <div class="calc-out">
          <p><strong>${split.saved >= split.income * 0.2 ? 'Saving at or above the 20% guide.' : `Saving ${pctOf(split.saved)}% — the 20% guide would be ${money(split.income * 0.2)} a month.`}</strong></p>
          <p>Needs and wants come straight from <a href="#/budget">this month\u2019s categories</a>; edit a transaction and this check moves with it.</p>
        </div>
      </div>
    </section>
    <section class="grid-2">
      <div class="card">
        <h2>Can we afford it?</h2>
        <p class="sub">Check a purchase against the ${money(totals.left)} left this month, without touching savings.</p>
        <form class="form-grid" id="afford-form">
          <label>What is it?
            <input id="af-name" type="text" maxlength="60" placeholder="e.g. Weekend train tickets" value="Weekend train tickets">
          </label>
          <label>Price ($)
            <input id="af-price" type="number" min="0" step="1" value="180">
          </label>
        </form>
        <div class="calc-out" id="af-out"></div>
      </div>
      <div class="card">
        <h2>Month-end outlook</h2>
        <p class="sub">Where November lands if spending keeps its current pace.</p>
        <div class="calc-out" id="outlook-out"></div>
        <p><a class="card-link" href="#/">Back to the overview &rarr;</a></p>
      </div>
    </section>`;
}

export function wireTransactions(rerender) {
  const form = document.getElementById('tx-form');
  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const type = document.getElementById('tx-type').value;
      const description = document.getElementById('tx-description').value.trim();
      const amount = Number(document.getElementById('tx-amount').value);
      const date = document.getElementById('tx-date').value;
      const category = type === 'expense' ? document.getElementById('tx-category').value : type;
      if (!description || !(amount > 0) || !date) {
        uiState.message = 'Please add a description, an amount above zero and a date.';
        uiState.messageError = true;
        rerender();
        return;
      }
      const entry = { type, description, category, amount: Math.round(amount * 100) / 100, date };
      if (uiState.editingId) {
        updateTransaction(uiState.editingId, entry);
        uiState.message = `Saved: ${description} (${money(entry.amount)}).`;
        uiState.editingId = null;
      } else {
        addTransaction(entry);
        uiState.message = `Added: ${description} (${money(entry.amount)}). The overview now includes it.`;
      }
      uiState.messageError = false;
      rerender();
    });
  }
  const cancel = document.getElementById('tx-cancel');
  if (cancel) {
    cancel.addEventListener('click', () => {
      uiState.editingId = null;
      uiState.message = 'Edit cancelled.';
      uiState.messageError = false;
      rerender();
    });
  }
  document.querySelectorAll('[data-edit]').forEach((button) => {
    button.addEventListener('click', () => {
      uiState.editingId = button.getAttribute('data-edit');
      uiState.message = 'Editing — the form on the left holds this transaction.';
      uiState.messageError = false;
      rerender();
    });
  });
  document.querySelectorAll('[data-delete]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.getAttribute('data-delete');
      const found = state.transactions.find((t) => t.id === id);
      if (deleteTransaction(id)) {
        if (uiState.editingId === id) uiState.editingId = null;
        uiState.message = found ? `Deleted: ${found.description}.` : 'Transaction deleted.';
        uiState.messageError = false;
      }
      rerender();
    });
  });
  document.querySelectorAll('[data-filter-type]').forEach((button) => {
    button.addEventListener('click', () => {
      uiState.filterType = button.getAttribute('data-filter-type');
      rerender();
    });
  });
  const search = document.getElementById('tx-search');
  if (search) {
    search.addEventListener('input', () => {
      uiState.query = search.value;
      const pos = search.selectionStart;
      rerender();
      const again = document.getElementById('tx-search');
      if (again) {
        again.focus();
        again.setSelectionRange(pos, pos);
      }
    });
  }
  const categoryFilter = document.getElementById('tx-filter-category');
  if (categoryFilter) {
    categoryFilter.addEventListener('change', () => {
      uiState.filterCategory = categoryFilter.value;
      rerender();
    });
  }
}

export function wireBudget(rerender) {
  document.querySelectorAll('[data-limit-form]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const categoryId = form.getAttribute('data-limit-form');
      const value = Number(new FormData(form).get('limit'));
      if (Number.isFinite(value) && value >= 0) {
        setLimit(categoryId, Math.round(value));
      }
      rerender();
    });
  });
}

export function wireGoals(rerender) {
  document.querySelectorAll('[data-contrib-form]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const goalId = form.getAttribute('data-contrib-form');
      const value = Number(new FormData(form).get('amount'));
      if (Number.isFinite(value) && value > 0) {
        addGoalContribution(goalId, Math.round(value * 100) / 100);
      }
      rerender();
    });
  });
}

export function wireTools() {
  const totals = monthTotals();
  const updateEmergency = () => {
    const essentials = Number(document.getElementById('ef-essentials').value) || 0;
    const months = Number(document.getElementById('ef-months').value) || 0;
    const saved = Number(document.getElementById('ef-saved').value) || 0;
    const monthly = Number(document.getElementById('ef-monthly').value) || 0;
    document.getElementById('ef-months-label').textContent = String(months);
    const target = essentials * months;
    const gap = Math.max(0, target - saved);
    const pct = target > 0 ? Math.min(100, (saved / target) * 100) : 100;
    const eta = gap <= 0
      ? 'Target reached — this cushion is fully funded.'
      : monthly > 0
        ? `At ${money(monthly)} a month, the remaining ${money(gap)} takes about ${Math.ceil(gap / monthly)} months.`
        : `Still ${money(gap)} to go — add a monthly saving amount to see the timeline.`;
    document.getElementById('ef-out').innerHTML = `<p><strong>Target: ${money(target)}</strong> for ${months} ${months === 1 ? 'month' : 'months'} of essentials.</p>
      <div class="bar"><span style="width:${pct.toFixed(1)}%"></span></div>
      <p>${money(saved)} saved so far (${Math.round(pct)}%). ${eta}</p>`;
  };
  const updateAfford = () => {
    const name = document.getElementById('af-name').value.trim() || 'That purchase';
    const price = Number(document.getElementById('af-price').value) || 0;
    const after = totals.left - price;
    const verdict = price <= 0
      ? 'Enter a price to check it.'
      : after >= 0
        ? `<span class="afford-yes">Yes — affordable.</span> ${esc(name)} at ${money(price)} leaves ${money(after)} of this month\u2019s ${money(totals.left)} still unspent.`
        : `<span class="afford-no">Not this month.</span> ${esc(name)} at ${money(price)} is ${money(-after)} more than the ${money(totals.left)} left. Waiting, or trimming a category, closes the gap.`;
    document.getElementById('af-out').innerHTML = `<p>${verdict}</p>`;
  };
  const updateOutlook = () => {
    const daysInMonth = 30;
    const dayOfMonth = 26;
    const pace = totals.spent / dayOfMonth;
    const projectedSpent = pace * daysInMonth;
    const projectedLeft = totals.income - projectedSpent - totals.saved;
    document.getElementById('outlook-out').innerHTML = `<p><strong>Projected month-end left: ${money(projectedLeft)}</strong></p>
      <p>Spending so far averages ${money(pace)} a day over ${dayOfMonth} days. Held to month-end that is about ${money(projectedSpent)} spent against ${money(totals.income)} of income and ${money(totals.saved)} saved. Groceries are the category to watch — see <a href="#/budget">budget progress</a>.</p>`;
  };
  ['ef-essentials', 'ef-months', 'ef-saved', 'ef-monthly'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', updateEmergency);
  });
  ['af-name', 'af-price'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', updateAfford);
  });
  updateEmergency();
  updateAfford();
  updateOutlook();
}
