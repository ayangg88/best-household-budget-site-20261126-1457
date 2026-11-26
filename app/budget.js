import { categories, loadData, saveData, seedData } from './data.js';
export { categories };
export let state = loadData();
export const money = cents => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2, minimumFractionDigits: 2 }).format(cents / 100);
export const compactMoney = cents => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(cents / 100);
export const monthName = (month = state.selectedMonth, short = false) => new Date(`${month}-15T12:00:00`).toLocaleDateString('en-US', { month: short ? 'short' : 'long', ...(short ? {} : { year: 'numeric' }) });
export const categoryFor = id => categories.find(c => c.id === id) || { id: 'salary', name: 'Income', color: '#214e40', icon: 'income' };
export function shiftMonth(month, delta) { const d = new Date(`${month}-15T12:00:00`); d.setMonth(d.getMonth() + delta); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; }
export const transactionsFor = (month = state.selectedMonth) => state.transactions.filter(t => t.date.slice(0, 7) === month).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
export const limitFor = (id, month = state.selectedMonth) => state.monthlyLimits[month]?.[id] ?? state.limits[id];
export function summary(month = state.selectedMonth) {
  const tx = transactionsFor(month), income = tx.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0), expenses = tx.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0), budget = categories.reduce((s, c) => s + limitFor(c.id, month), 0);
  return { income, expenses, balance: income - expenses, budget, remaining: budget - expenses, count: tx.length, savingsRate: income ? Math.round((income - expenses) / income * 100) : 0 };
}
export function breakdown(month = state.selectedMonth) {
  const tx = transactionsFor(month).filter(t => t.type === 'expense'), total = tx.reduce((s, t) => s + t.amount, 0);
  return categories.map(c => { const spent = tx.filter(t => t.category === c.id).reduce((s, t) => s + t.amount, 0), limit = limitFor(c.id, month); return { ...c, spent, limit, remaining: limit - spent, share: total ? spent / total * 100 : 0, percent: limit ? spent / limit * 100 : spent ? 100 : 0 }; });
}
export const sixMonths = () => Array.from({ length: 6 }, (_, i) => { const month = shiftMonth(state.selectedMonth, i - 5); return { month, ...summary(month) }; });
export function persist() { const ok = saveData(state); document.dispatchEvent(new CustomEvent('budget-change', { detail: { saved: ok } })); return ok; }
export function selectMonth(month) { if (!/^(20\d{2})-(0[1-9]|1[0-2])$/.test(month)) return; state.selectedMonth = month; persist(); }
export function putTransaction(t) { const i = state.transactions.findIndex(x => x.id === t.id); if (i < 0) state.transactions.push({ ...t, id: crypto.randomUUID ? crypto.randomUUID() : `tx-${Date.now()}-${state.transactions.length}` }); else state.transactions[i] = t; persist(); }
export function deleteTransaction(id) { state.transactions = state.transactions.filter(t => t.id !== id); persist(); }
export function setLimit(id, cents) { if (!state.monthlyLimits[state.selectedMonth]) state.monthlyLimits[state.selectedMonth] = {}; state.monthlyLimits[state.selectedMonth][id] = cents; persist(); }
export function addToGoal(id, cents) { const goal = state.goals.find(g => g.id === id); if (goal) { goal.saved += cents; persist(); } }
export function resetData() { state = seedData(); persist(); }
