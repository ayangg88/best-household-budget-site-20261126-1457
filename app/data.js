export const STORAGE_KEY = 'nestegg.household.v1';

export const categories = [
  { id: 'groceries', name: 'Groceries', color: '#7f9a79', icon: 'basket', limit: 650 },
  { id: 'home', name: 'Rent and Utilities', color: '#214e40', icon: 'home', limit: 1720 },
  { id: 'transport', name: 'Transport', color: '#b9bd8b', icon: 'car', limit: 250 },
  { id: 'dining', name: 'Dining Out', color: '#c87f62', icon: 'dining', limit: 200 },
  { id: 'entertainment', name: 'Entertainment', color: '#e3bca0', icon: 'play', limit: 120 },
  { id: 'health', name: 'Health', color: '#7b9fa0', icon: 'health', limit: 120 },
  { id: 'education', name: 'Education', color: '#aaa1bb', icon: 'book', limit: 100 },
  { id: 'savings', name: 'Savings', color: '#b49758', icon: 'leaf', limit: 600 },
  { id: 'household', name: 'Home & Garden', color: '#a6b6a5', icon: 'plant', limit: 160 },
  { id: 'personal', name: 'Personal Care', color: '#bca393', icon: 'sun', limit: 100 },
  { id: 'gifts', name: 'Gifts & Giving', color: '#cf9a9c', icon: 'gift', limit: 100 },
  { id: 'pets', name: 'Pets', color: '#8a998b', icon: 'paw', limit: 80 }
];

export function seedData() {
  const transactions = [];
  const add = (date, description, category, dollars, type = 'expense') => transactions.push({ id: `demo-${transactions.length + 1}`, date, description, category, amount: Math.round(dollars * 100), type });
  const earlier = [
    ['06', 1425, 564, 192, 176, 100, 63, 95, 500],
    ['07', 1440, 602, 218, 249, 148, 82, 40, 500],
    ['08', 1440, 548, 164, 189, 85, 110, 165, 400],
    ['09', 1450, 631, 234, 215, 112, 74, 169, 600],
    ['10', 1450, 612, 203, 182, 104, 95, 84, 650]
  ];
  for (const [m, rent, grocery, transport, dining, fun, health, education, savings] of earlier) {
    add(`2026-${m}-01`, 'Jordan Rivera · Design studio', 'salary', 3450, 'income');
    add(`2026-${m}-15`, 'Alex Rivera · Community school', 'salary', 2950, 'income');
    add(`2026-${m}-02`, 'Maple Street · rent & utilities', 'home', rent + 255);
    add(`2026-${m}-08`, 'Family grocery shops', 'groceries', grocery);
    add(`2026-${m}-11`, 'Fuel & transit passes', 'transport', transport);
    add(`2026-${m}-16`, 'Meals out with the family', 'dining', dining);
    add(`2026-${m}-19`, 'Movies, music & days out', 'entertainment', fun);
    add(`2026-${m}-21`, 'Family health & school supplies', 'health', health + education);
    add(`2026-${m}-25`, 'Monthly savings transfer', 'savings', savings);
  }
  [
    ['01', 'Jordan Rivera · Design studio', 'salary', 3450, 'income'],
    ['01', 'Maple Street · November rent', 'home', 1450],
    ['02', 'Green Basket Market', 'groceries', 82.45],
    ['03', 'City transit · monthly pass', 'transport', 48],
    ['04', 'Bright Energy · electricity', 'home', 118],
    ['04', 'Luca & Mia · school lunches', 'education', 54],
    ['05', 'The Corner Table', 'dining', 68.5],
    ['06', 'Freshfields · weekly shop', 'groceries', 96.8],
    ['07', 'Family movie afternoon', 'entertainment', 48],
    ['08', 'Maple Pharmacy', 'health', 26.4],
    ['09', 'Green Basket Market', 'groceries', 74.32],
    ['10', 'Clearwater · water bill', 'home', 44],
    ['10', 'Oak Street · fuel', 'transport', 64.2],
    ['11', 'Little Olive · family dinner', 'dining', 54.2],
    ['12', 'Fiber Home · internet', 'home', 65],
    ['13', 'Freshfields · pantry stock-up', 'groceries', 158.65],
    ['14', 'Monthly savings transfer', 'savings', 600],
    ['15', 'Alex Rivera · Community school', 'salary', 2950, 'income'],
    ['15', 'Family mobile plan', 'home', 78],
    ['16', 'Neighborhood bookstore', 'education', 34.5],
    ['17', 'Family dental checkup', 'health', 65],
    ['18', 'Green Basket Market', 'groceries', 63.48],
    ['18', 'Streamtime · family plan', 'entertainment', 18.99],
    ['19', 'Pizza & board game night', 'dining', 42.8],
    ['20', 'Oak Street · fuel', 'transport', 58.4],
    ['21', 'Freshfields · weekly shop', 'groceries', 89.72],
    ['22', 'Botanical museum · family tickets', 'entertainment', 32],
    ['23', 'Home goods & winter seedlings', 'household', 122.8],
    ['24', 'Jordan · haircut', 'personal', 48],
    ['24', 'Birthday gift for Grandma', 'gifts', 58],
    ['25', 'Green Basket Market', 'groceries', 71.58],
    ['25', 'Sunday brunch at Juniper', 'dining', 39.6],
    ['26', 'Milo · food & treats', 'pets', 42.5]
  ].forEach(([day, description, category, amount, type]) => add(`2026-11-${day}`, description, category, amount, type));
  return { version: 1, selectedMonth: '2026-11', transactions, limits: Object.fromEntries(categories.map(c => [c.id, c.limit * 100])), monthlyLimits: {}, goals: [{ id: 'emergency', name: 'A little peace of mind', subtitle: 'Emergency fund', target: 1000000, saved: 680000, icon: 'home' }, { id: 'holiday', name: 'Summer, somewhere sunny', subtitle: 'Family holiday', target: 400000, saved: 165000, icon: 'sun' }] };
}

export function loadData() {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (s?.version !== 1 || !/^\d{4}-(0[1-9]|1[0-2])$/.test(s.selectedMonth) || !Array.isArray(s.transactions) || !Array.isArray(s.goals) || !s.limits || !s.monthlyLimits) throw new Error('Invalid saved data');
    if (s.transactions.some(t => !Number.isSafeInteger(t.amount) || t.amount <= 0 || !['income', 'expense'].includes(t.type) || typeof t.description !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(t.date) || !['salary', ...categories.map(c => c.id)].includes(t.category))) throw new Error('Invalid transaction');
    if (categories.some(c => !Number.isSafeInteger(s.limits[c.id]) || s.limits[c.id] < 0) || s.goals.some(g => !Number.isSafeInteger(g.saved) || g.saved < 0 || !Number.isSafeInteger(g.target) || g.target <= 0)) throw new Error('Invalid budget');
    return s;
  } catch { return seedData(); }
}

export function saveData(state) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); return true; } catch { return false; }
}
