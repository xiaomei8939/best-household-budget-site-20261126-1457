// Seed data for Hearth & Ledger: the November 2026 budget of one household.
// All figures are invented sample figures so the site ships with real-looking
// numbers; the household edits them in the browser and everything persists
// in localStorage. Nothing here is fetched from anywhere.

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#2e6b4f', icon: '⌂' },
  { id: 'groceries', label: 'Groceries', color: '#c96f3f', icon: '◍' },
  { id: 'utilities', label: 'Utilities', color: '#3f7d8c', icon: '◐' },
  { id: 'transport', label: 'Transport', color: '#7a5c9e', icon: '➤' },
  { id: 'dining', label: 'Dining out', color: '#b8455a', icon: '✦' },
  { id: 'entertainment', label: 'Entertainment', color: '#d9a441', icon: '♪' },
  { id: 'health', label: 'Health', color: '#4a90a4', icon: '+' },
  { id: 'clothing', label: 'Clothing', color: '#8a6d4b', icon: '✂' },
  { id: 'kids', label: 'Kids & school', color: '#5b8c5a', icon: '✎' },
  { id: 'other', label: 'Everything else', color: '#9a9a8e', icon: '•' },
];

export const MONTHS = [
  { month: '2026-06', income: 5780, spending: 4920 },
  { month: '2026-07', income: 6010, spending: 5310 },
  { month: '2026-08', income: 5890, spending: 5185 },
  { month: '2026-09', income: 6120, spending: 5040 },
  { month: '2026-10', income: 6050, spending: 5475 },
  { month: '2026-11', income: 6050, spending: 0 }, // November spending is summed live from transactions
];

export const SEED = {
  household: 'The Miller Household',
  month: '2026-11',
  monthLabel: 'November 2026',
  incomeSources: [
    { id: 'inc-salary-a', label: 'Salary — Alex (teacher)', amount: 3400, day: 1 },
    { id: 'inc-salary-j', label: 'Salary — Jordan (nurse)', amount: 2100, day: 15 },
    { id: 'inc-freelance', label: 'Weekend tutoring', amount: 550, day: 20 },
  ],
  planned: {
    housing: 1650,
    groceries: 720,
    utilities: 310,
    transport: 380,
    dining: 240,
    entertainment: 160,
    health: 200,
    clothing: 120,
    kids: 260,
    other: 150,
  },
  goals: [
    { id: 'goal-emergency', name: 'Emergency fund', target: 6000, saved: 4350, note: 'Three months of essentials, kept in a separate savings account.' },
    { id: 'goal-holiday', name: 'Summer road trip', target: 1800, saved: 920, note: 'Two weeks driving the coast next July — fuel, motels, and ice cream.' },
    { id: 'goal-roof', name: 'New roof fund', target: 9000, saved: 2100, note: 'The roofer quoted $9,000. Saving $450 a month gets us there in 16 months.' },
  ],
  transactions: [
    { id: 't01', date: '2026-11-01', kind: 'expense', category: 'housing', amount: 1650, note: 'Mortgage payment' },
    { id: 't02', date: '2026-11-01', kind: 'income', category: null, amount: 3400, note: 'Salary — Alex (teacher)' },
    { id: 't03', date: '2026-11-02', kind: 'expense', category: 'groceries', amount: 96.40, note: 'Weekly shop — Green Valley Market' },
    { id: 't04', date: '2026-11-03', kind: 'expense', category: 'transport', amount: 58.00, note: 'Fuel — Shell, Maple Ave' },
    { id: 't05', date: '2026-11-04', kind: 'expense', category: 'dining', amount: 42.50, note: 'Pizza night with the kids' },
    { id: 't06', date: '2026-11-05', kind: 'expense', category: 'utilities', amount: 128.75, note: 'Electric bill — City Power' },
    { id: 't07', date: '2026-11-06', kind: 'expense', category: 'kids', amount: 85.00, note: 'School field trip — science museum' },
    { id: 't08', date: '2026-11-07', kind: 'expense', category: 'entertainment', amount: 24.99, note: 'Streaming subscription' },
    { id: 't09', date: '2026-11-08', kind: 'expense', category: 'groceries', amount: 112.30, note: 'Weekly shop — Green Valley Market' },
    { id: 't10', date: '2026-11-09', kind: 'expense', category: 'health', amount: 35.00, note: 'Pharmacy — allergy medicine' },
    { id: 't11', date: '2026-11-10', kind: 'expense', category: 'transport', amount: 96.00, note: 'Monthly bus passes × 2' },
    { id: 't12', date: '2026-11-11', kind: 'expense', category: 'dining', amount: 63.20, note: 'Lunch out — Rosa’s Diner' },
    { id: 't13', date: '2026-11-12', kind: 'expense', category: 'clothing', amount: 74.50, note: 'Winter coats for the kids' },
    { id: 't14', date: '2026-11-13', kind: 'expense', category: 'groceries', amount: 88.15, note: 'Weekly shop — Green Valley Market' },
    { id: 't15', date: '2026-11-14', kind: 'expense', category: 'utilities', amount: 74.20, note: 'Water bill' },
    { id: 't16', date: '2026-11-15', kind: 'income', category: null, amount: 2100, note: 'Salary — Jordan (nurse)' },
    { id: 't17', date: '2026-11-15', kind: 'expense', category: 'entertainment', amount: 56.00, note: 'Movie night — four tickets' },
    { id: 't18', date: '2026-11-16', kind: 'expense', category: 'health', amount: 120.00, note: 'Dentist check-up — Alex' },
    { id: 't19', date: '2026-11-17', kind: 'expense', category: 'groceries', amount: 104.60, note: 'Weekly shop + Thanksgiving list' },
    { id: 't20', date: '2026-11-18', kind: 'expense', category: 'transport', amount: 52.40, note: 'Fuel — Shell, Maple Ave' },
    { id: 't21', date: '2026-11-19', kind: 'expense', category: 'other', amount: 38.99, note: 'Birthday gift for Grandma' },
    { id: 't22', date: '2026-11-20', kind: 'income', category: null, amount: 550, note: 'Weekend tutoring' },
    { id: 't23', date: '2026-11-20', kind: 'expense', category: 'kids', amount: 47.25, note: 'School supplies — notebooks & pens' },
    { id: 't24', date: '2026-11-21', kind: 'expense', category: 'dining', amount: 58.75, note: 'Takeout — Thai Palace' },
    { id: 't25', date: '2026-11-22', kind: 'expense', category: 'groceries', amount: 121.80, note: 'Thanksgiving groceries' },
    { id: 't26', date: '2026-11-23', kind: 'expense', category: 'utilities', amount: 89.10, note: 'Internet bill' },
    { id: 't27', date: '2026-11-24', kind: 'expense', category: 'entertainment', amount: 18.00, note: 'Board game — family game night' },
    { id: 't28', date: '2026-11-25', kind: 'expense', category: 'other', amount: 22.50, note: 'Haircut — Jordan' },
  ],
};
