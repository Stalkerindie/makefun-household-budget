// NestLedger state: loads the household from local storage (or the demo
// seed), keeps every edit, and computes the figures the pages show.

import { CATEGORIES, HISTORY, SEED_GOALS, SEED_TRANSACTIONS } from './data.js';

const STORAGE_KEY = 'nestledger-v1';

function seedState() {
  return {
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    limits: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.limit])),
    goals: SEED_GOALS.map((g) => ({ ...g })),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || !parsed.limits || !Array.isArray(parsed.goals)) {
      return seedState();
    }
    return parsed;
  } catch {
    return seedState();
  }
}

export const state = loadState();

export function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be unavailable (private mode); the page still works.
  }
}

export function resetState() {
  const fresh = seedState();
  state.transactions = fresh.transactions;
  state.limits = fresh.limits;
  state.goals = fresh.goals;
  saveState();
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || null;
}

export function categoryName(id) {
  if (id === 'income') return 'Income';
  if (id === 'savings') return 'Savings';
  const found = categoryById(id);
  return found ? found.name : id;
}

export function addTransaction(entry) {
  const id = `t${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
  state.transactions.push({ id, ...entry });
  saveState();
  return id;
}

export function updateTransaction(id, entry) {
  const index = state.transactions.findIndex((t) => t.id === id);
  if (index === -1) return false;
  state.transactions[index] = { id, ...entry };
  saveState();
  return true;
}

export function deleteTransaction(id) {
  const before = state.transactions.length;
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState();
  return state.transactions.length < before;
}

export function setLimit(categoryId, limit) {
  state.limits[categoryId] = limit;
  saveState();
}

export function addGoalContribution(goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return false;
  goal.saved = Math.min(goal.target, goal.saved + amount);
  saveState();
  return true;
}

export function monthTotals() {
  let income = 0;
  let spent = 0;
  let saved = 0;
  for (const t of state.transactions) {
    if (t.type === 'income') income += t.amount;
    else if (t.type === 'savings') saved += t.amount;
    else spent += t.amount;
  }
  return { income, spent, saved, left: income - spent - saved };
}

export function spendingByCategory() {
  const totals = new Map(CATEGORIES.map((c) => [c.id, 0]));
  for (const t of state.transactions) {
    if (t.type === 'expense' && totals.has(t.category)) {
      totals.set(t.category, totals.get(t.category) + t.amount);
    }
  }
  return CATEGORIES.map((c) => ({
    ...c,
    spent: totals.get(c.id),
    limit: state.limits[c.id] ?? c.limit,
  })).sort((a, b) => b.spent - a.spent);
}

// The month split into four weeks (1–7, 8–14, 15–21, 22–end), each with
// its income, spending, saving, what is left, how many transactions it
// holds and its biggest spending category. Derived live from the same
// transactions as monthTotals, so the four weeks always add up to it.
export function weeklySummary() {
  const ranges = [
    { label: '1–7 Nov', from: 1, to: 7 },
    { label: '8–14 Nov', from: 8, to: 14 },
    { label: '15–21 Nov', from: 15, to: 21 },
    { label: '22–30 Nov', from: 22, to: 31 },
  ];
  return ranges.map((range) => {
    let income = 0;
    let spent = 0;
    let saved = 0;
    let count = 0;
    const byCategory = new Map();
    for (const t of state.transactions) {
      const day = Number(String(t.date).slice(8, 10));
      if (!Number.isFinite(day) || day < range.from || day > range.to) continue;
      count += 1;
      if (t.type === 'income') income += t.amount;
      else if (t.type === 'savings') saved += t.amount;
      else {
        spent += t.amount;
        byCategory.set(t.category, (byCategory.get(t.category) || 0) + t.amount);
      }
    }
    let top = null;
    for (const [id, amount] of byCategory) {
      if (!top || amount > top.amount) top = { id, name: categoryName(id), amount };
    }
    return { label: range.label, income, spent, saved, left: income - spent - saved, count, top };
  });
}

export function sixMonthTrend() {
  const now = monthTotals();
  return [
    ...HISTORY.map((h) => ({ ...h })),
    { label: 'Nov', income: now.income, spent: now.spent, saved: now.saved },
  ];
}

export function needsWantsSplit() {
  const totals = monthTotals();
  let needs = 0;
  let wants = 0;
  for (const row of spendingByCategory()) {
    if (row.group === 'needs') needs += row.spent;
    else wants += row.spent;
  }
  return { needs, wants, saved: totals.saved, income: totals.income };
}

export function essentialMonthlySpend() {
  let total = 0;
  for (const row of spendingByCategory()) {
    if (row.group === 'needs') total += row.spent;
  }
  return total;
}

export function sortedTransactions() {
  return [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}
