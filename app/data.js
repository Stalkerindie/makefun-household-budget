// Demo household data for NestLedger: one family's November 2026, the
// category limits they budget against, their savings goals, and the five
// months before November for the trend chart. Everything is editable in
// the site; this file is only the starting point.

export const MONTH_LABEL = 'November 2026';

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#0f766e', limit: 1450, group: 'needs' },
  { id: 'groceries', name: 'Groceries', color: '#65a30d', limit: 650, group: 'needs' },
  { id: 'utilities', name: 'Utilities', color: '#0284c7', limit: 280, group: 'needs' },
  { id: 'transport', name: 'Transport', color: '#7c3aed', limit: 320, group: 'needs' },
  { id: 'kids', name: 'Kids & school', color: '#db2777', limit: 260, group: 'needs' },
  { id: 'health', name: 'Health', color: '#0891b2', limit: 180, group: 'needs' },
  { id: 'household', name: 'Household supplies', color: '#b45309', limit: 150, group: 'needs' },
  { id: 'dining', name: 'Dining out', color: '#ea580c', limit: 90, group: 'wants' },
  { id: 'fun', name: 'Fun & streaming', color: '#ca8a04', limit: 120, group: 'wants' },
];

export const SEED_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', type: 'income', category: 'income', description: 'Salary — Northwind Studio', amount: 4850 },
  { id: 't02', date: '2026-11-01', type: 'expense', category: 'housing', description: 'Rent', amount: 1450 },
  { id: 't03', date: '2026-11-02', type: 'savings', category: 'savings', description: 'Transfer to savings', amount: 400 },
  { id: 't04', date: '2026-11-02', type: 'expense', category: 'groceries', description: 'Groceries — Market Basket', amount: 86.2 },
  { id: 't05', date: '2026-11-03', type: 'expense', category: 'utilities', description: 'Electricity bill', amount: 94.6 },
  { id: 't06', date: '2026-11-04', type: 'expense', category: 'transport', description: 'Fuel', amount: 42 },
  { id: 't07', date: '2026-11-05', type: 'expense', category: 'groceries', description: 'Groceries — weekly shop', amount: 64.85 },
  { id: 't08', date: '2026-11-06', type: 'expense', category: 'fun', description: 'Streaming subscription', amount: 15.99 },
  { id: 't09', date: '2026-11-07', type: 'expense', category: 'health', description: 'Pharmacy', amount: 28.4 },
  { id: 't10', date: '2026-11-08', type: 'expense', category: 'kids', description: 'School lunch top-up', amount: 45 },
  { id: 't11', date: '2026-11-09', type: 'expense', category: 'groceries', description: 'Groceries — Market Basket', amount: 92.1 },
  { id: 't12', date: '2026-11-10', type: 'expense', category: 'utilities', description: 'Internet', amount: 59.99 },
  { id: 't13', date: '2026-11-11', type: 'expense', category: 'dining', description: 'Coffee and lunch out', amount: 23.5 },
  { id: 't14', date: '2026-11-12', type: 'income', category: 'income', description: 'Freelance design work', amount: 620 },
  { id: 't15', date: '2026-11-12', type: 'expense', category: 'transport', description: 'Bus passes (2)', amount: 50 },
  { id: 't16', date: '2026-11-13', type: 'expense', category: 'household', description: 'Cleaning supplies', amount: 31.75 },
  { id: 't17', date: '2026-11-14', type: 'expense', category: 'groceries', description: 'Groceries — weekly shop', amount: 78.4 },
  { id: 't18', date: '2026-11-15', type: 'expense', category: 'health', description: 'Dentist copay', amount: 60 },
  { id: 't19', date: '2026-11-16', type: 'savings', category: 'savings', description: 'Extra savings top-up', amount: 150 },
  { id: 't20', date: '2026-11-16', type: 'expense', category: 'dining', description: 'Pizza night', amount: 34.2 },
  { id: 't21', date: '2026-11-17', type: 'expense', category: 'utilities', description: 'Water bill', amount: 38.25 },
  { id: 't22', date: '2026-11-18', type: 'expense', category: 'groceries', description: 'Groceries — Market Basket', amount: 88.95 },
  { id: 't23', date: '2026-11-19', type: 'expense', category: 'kids', description: 'Kids\u2019 shoes', amount: 54.99 },
  { id: 't24', date: '2026-11-20', type: 'income', category: 'income', description: 'Savings interest', amount: 18.4 },
  { id: 't25', date: '2026-11-20', type: 'expense', category: 'transport', description: 'Fuel', amount: 39.6 },
  { id: 't26', date: '2026-11-21', type: 'expense', category: 'groceries', description: 'Groceries — weekly shop', amount: 71.3 },
  { id: 't27', date: '2026-11-22', type: 'expense', category: 'fun', description: 'Movie rental', amount: 6.99 },
  { id: 't28', date: '2026-11-23', type: 'expense', category: 'household', description: 'Light bulbs and batteries', amount: 19.85 },
  { id: 't29', date: '2026-11-24', type: 'expense', category: 'groceries', description: 'Groceries — Market Basket', amount: 83.6 },
  { id: 't30', date: '2026-11-25', type: 'expense', category: 'utilities', description: 'Mobile phones (2)', amount: 45 },
  { id: 't31', date: '2026-11-26', type: 'expense', category: 'dining', description: 'Takeout — noodle bar', amount: 41.75 },
];

export const SEED_GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 9000, saved: 5400, note: 'Six months of essential bills' },
  { id: 'g2', name: 'Family coast weekend', target: 1800, saved: 1240, note: 'Trip planned for spring' },
  { id: 'g3', name: 'New washing machine', target: 750, saved: 610, note: 'Replace before it gives up' },
  { id: 'g4', name: 'Kids\u2019 school fund', target: 2400, saved: 900, note: 'Books, trips and fees' },
];

// The five finished months before November; November itself is computed
// live from the transactions above.
export const HISTORY = [
  { label: 'Jun', income: 5290, spent: 3010, saved: 420 },
  { label: 'Jul', income: 5310, spent: 3185, saved: 380 },
  { label: 'Aug', income: 5450, spent: 2890, saved: 500 },
  { label: 'Sep', income: 5488, spent: 3055, saved: 450 },
  { label: 'Oct', income: 5360, spent: 2975, saved: 520 },
];
