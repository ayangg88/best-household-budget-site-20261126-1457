import { state, categories, money, compactMoney, monthName, categoryFor, shiftMonth, transactionsFor, summary, breakdown, sixMonths, persist, selectMonth, putTransaction, deleteTransaction, setLimit, addToGoal, resetData } from './budget.js';
import { icon, donut, bars, savingsBars } from './charts.js';

const $ = selector => document.querySelector(selector);
const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
let route = 'dashboard', search = '', filter = '', toastTimer;
const viewInfo = {
  dashboard: ['YOUR HOUSEHOLD, AT A GLANCE', 'Your money, at home.', 'Make room for the things that matter.'],
  transactions: ['THE LITTLE THINGS ADD UP', 'Everyday, accounted for.', 'One place for everything coming in and going out.'],
  budgets: ['A PLAN WITH ROOM TO LIVE', 'Give every dollar a home.', 'Small intentions. More breathing room.'],
  reports: ['LOOK BACK. MOVE FORWARD.', 'A bigger picture.', 'See your progress, one month at a time.']
};
function stat(label, amount, note, symbol, className = '', key = '') {
  return `<article class="stat-card ${className}"><div class="stat-label">${label}<span class="stat-icon">${icon(symbol, 18)}</span></div><div class="stat-value" ${key ? `data-total="${key}" data-cents="${amount}"` : ''}>${money(amount)}</div><div class="stat-note">${note}</div></article>`;
}
function summaryCards() {
  const s = summary(), previous = summary(shiftMonth(state.selectedMonth, -1)), diff = s.expenses - previous.expenses;
  return `<section class="stats-grid" aria-label="Monthly totals">${stat('Total income', s.income, `${transactionsFor().filter(t => t.type === 'income').length} income transactions this month`, 'income', '', 'income')}${stat('Total expenses', s.expenses, previous.expenses ? `${icon(diff <= 0 ? 'down' : 'trend', 13)} ${money(Math.abs(diff))} ${diff <= 0 ? 'less' : 'more'} than last month` : 'Every little thing, accounted for', 'wallet', '', 'expenses')}${stat('Balance left', s.balance, `${s.savingsRate}% of your income kept`, 'leaf', 'featured', 'balance')}${stat('Remaining budget', s.remaining, `of ${money(s.budget)} planned this month`, 'basket', '', 'remaining')}</section>`;
}
function progress(percent, color = '') { return `<div class="progress"><i style="width:${Math.min(100, Math.max(0, percent))}%;${color ? `background:${color}` : ''}"></i></div>`; }
function goals() {
  return `<section class="goals-section"><div class="section-heading"><div><p class="eyebrow">FOR YOUR TOMORROWS</p><h2>Good things take a little saving.</h2></div><span class="quiet">Your family's bigger plans</span></div><div class="goals-grid">${state.goals.map(g => { const pc = Math.round(g.saved / g.target * 100); return `<article class="goal-card"><div class="goal-illustration">${icon(g.icon, 27)}</div><div class="goal-content"><span class="overline">${esc(g.subtitle)}</span><h3>${esc(g.name)}</h3><div class="goal-numbers"><span><strong>${money(g.saved)}</strong> <small>of ${compactMoney(g.target)}</small></span><b>${pc}%</b></div>${progress(pc)}<div class="goal-bottom"><span>${g.saved >= g.target ? 'You did it. Goal reached!' : `${money(g.target - g.saved)} to go · You've got this`}</span><button class="text-button green" data-goal="${g.id}">＋ Add money</button></div></div></article>`; }).join('')}</div></section>`;
}
function transactionRows(tx, compact = false) {
  if (!tx.length) return `<div class="empty-state">${icon('leaf', 30)}<h3>No transactions here yet.</h3><p>${search || filter ? 'Try another search or category.' : 'Start with a paycheck, a grocery shop, or a little treat.'}</p><button class="button secondary" data-add>Add a transaction</button></div>`;
  return tx.map(t => { const c = categoryFor(t.category); return `<div class="transaction-row ${compact ? 'compact' : ''}" data-transaction="${t.id}"><div class="category-icon" style="color:${c.color};background:${c.color}12">${icon(c.icon, 20)}</div><div class="transaction-description"><strong>${esc(t.description)}</strong><small>${compact ? esc(c.name) : new Date(`${t.date}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</small></div>${compact ? '' : `<span class="category-pill"><i style="background:${c.color}"></i>${esc(c.name)}</span>`}<div class="transaction-amount ${t.type === 'income' ? 'income' : ''}">${t.type === 'income' ? '+' : '−'}${money(t.amount)}${compact ? `<small>${new Date(`${t.date}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</small>` : ''}</div>${compact ? '' : `<div class="row-actions"><button class="icon-button" data-edit="${t.id}" aria-label="Edit ${esc(t.description)}">${icon('edit', 16)}</button><button class="icon-button delete" data-delete="${t.id}" aria-label="Delete ${esc(t.description)}">${icon('trash', 16)}</button></div>`}</div>`; }).join('');
}
function dashboard() {
  const s = summary(), cats = breakdown().sort((a, b) => b.spent - a.spent), top = cats.filter(c => c.spent > 0).slice(0, 4), rest = cats.filter(c => c.spent > 0).slice(4).reduce((sum, c) => sum + c.spent, 0), over = cats.filter(c => c.remaining < 0);
  const legend = [...top, ...(rest ? [{ name: 'Everything else', spent: rest, color: '#c9c8b8', share: rest / s.expenses * 100 }] : [])];
  return `${summaryCards()}<div class="dashboard-grid"><section class="panel spending-panel"><div class="panel-heading"><div><h2>Where it all goes</h2><p>Your spending, simply put.</p></div><span class="small-tag">${monthName(state.selectedMonth, true)}</span></div><div class="spending-content">${donut(cats, s.expenses)}<div class="chart-legend">${legend.map(c => `<div class="legend-row"><i style="background:${c.color}"></i><span>${c.name}<small>${c.share.toFixed(1)}% of spending</small></span><strong>${compactMoney(c.spent)}</strong></div>`).join('')}${!s.expenses ? '<p class="quiet">No expenses for this month.</p>' : ''}</div></div><a class="panel-link" href="#reports">Explore your spending ${icon('arrow', 16)}</a></section><section class="panel recent-panel"><div class="panel-heading"><div><h2>The latest little things</h2><p>Recent transactions</p></div><a class="text-button green" href="#transactions">View all ${icon('arrow', 15)}</a></div><div class="recent-transactions">${transactionRows(transactionsFor().slice(0, 5), true)}</div></section></div><div class="alert-strip ${over.length ? '' : 'all-good'}">${icon(over.length ? 'alert' : 'check', 20)}<div><strong>${over.length ? 'A little heads-up' : 'Looking good, household.'}</strong><span>${over.length ? over.map(c => `${c.name} is ${money(-c.remaining)} over budget`).join('; ') + '.' : 'Every category is within its monthly budget.'}</span></div><a href="#budgets">Adjust your plan ${icon('arrow', 16)}</a></div>${goals()}`;
}
function transactions() {
  return `${summaryCards()}<section class="panel transactions-panel"><div class="panel-heading"><div><h2>Your monthly activity <span class="count-tag" id="transaction-count"></span></h2><p>A clear view of the everyday.</p></div><div class="filters"><label class="search-field">${icon('search', 18)}<input type="search" id="transaction-search" placeholder="Search transactions…" aria-label="Search transactions" value="${esc(search)}"></label><select id="category-filter" aria-label="Filter by category"><option value="">All categories</option><option value="salary" ${filter === 'salary' ? 'selected' : ''}>Income</option>${categories.map(c => `<option value="${c.id}" ${filter === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}</select></div></div><div id="filtered-totals" class="filtered-totals"></div><div class="table-heading"><span>TRANSACTION / DATE</span><span>CATEGORY</span><span>AMOUNT</span><span>ACTIONS</span></div><div id="transaction-list"></div></section>`;
}
function filterTransactions() {
  const tx = transactionsFor().filter(t => (!filter || t.category === filter) && `${t.description} ${categoryFor(t.category).name}`.toLowerCase().includes(search.toLowerCase()));
  $('#transaction-list').innerHTML = transactionRows(tx);
  $('#transaction-count').textContent = tx.length;
  const inc = tx.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0), exp = tx.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  $('#filtered-totals').innerHTML = `<span>Showing ${tx.length} of ${transactionsFor().length} transactions</span><span><b class="income">In ${money(inc)}</b><b>Out ${money(exp)}</b></span>`;
}
function budgets() {
  const s = summary(), cats = breakdown(), onTrack = cats.filter(c => c.remaining >= 0).length;
  return `<div class="budget-banner"><div class="banner-icon">${icon('plant', 34)}</div><div><p class="eyebrow">A LITTLE INTENTION GOES A LONG WAY</p><h2>${onTrack} of ${cats.length} categories are on track.</h2><p>Your plan is here to help. Adjust it as life happens.</p></div><div class="banner-amount"><span>LEFT TO SPEND</span><strong data-total="remaining" data-cents="${s.remaining}">${money(s.remaining)}</strong><small>of ${money(s.budget)} budgeted</small></div></div><section class="panel budget-panel"><div class="panel-heading"><div><h2>Your monthly plan</h2><p>Tap a limit to edit. Changes save for ${monthName()}.</p></div><span class="small-tag">${money(s.expenses)} spent</span></div><div class="budget-table-heading"><span>CATEGORY</span><span>MONTHLY LIMIT</span><span>SPENT / PROGRESS</span><span>REMAINING</span></div>${cats.map(c => `<div class="budget-row"><div class="budget-category"><span class="category-icon" style="color:${c.color};background:${c.color}16">${icon(c.icon)}</span><strong>${c.name}</strong></div><label class="limit-field"><span class="sr-only">${c.name} monthly limit</span><span aria-hidden="true">$</span><input type="number" min="0" max="10000000" step="0.01" value="${(c.limit / 100).toFixed(2)}" data-limit="${c.id}" aria-label="${c.name} monthly limit"></label><div class="budget-progress"><div><strong>${money(c.spent)}</strong><small>${c.limit ? `${Math.round(c.percent)}%` : c.spent ? 'Unbudgeted' : '0%'}</small></div>${progress(c.percent, c.remaining < 0 ? '#bf765a' : c.color)}</div><div class="budget-remaining ${c.remaining < 0 ? 'over-budget' : ''}"><strong>${money(Math.abs(c.remaining))}</strong><small>${c.remaining < 0 ? 'Over budget' : 'left to spend'}</small></div></div>`).join('')}<div class="budget-total"><strong>Total monthly plan</strong><span>${money(s.budget)} budgeted</span><span>${money(s.expenses)} spent</span><strong>${money(s.remaining)} left</strong></div></section>${goals()}`;
}
function reports() {
  const months = sixMonths(), s = summary(), cats = breakdown().sort((a, b) => b.spent - a.spent), previous = breakdown(shiftMonth(state.selectedMonth, -1)), growth = cats.map(c => ({ ...c, growth: c.spent - previous.find(p => p.id === c.id).spent })).sort((a, b) => b.growth - a.growth)[0], totalSaved = months.reduce((n, m) => n + m.balance, 0), avg = Math.round(months.reduce((n, m) => n + m.expenses, 0) / 6), best = [...months].sort((a, b) => b.balance - a.balance)[0];
  return `<section class="report-stats">${stat('Balance this month', s.balance, `${s.savingsRate}% of income kept`, 'leaf', 'featured', 'balance')}${stat('Six-month balance', totalSaved, 'Income less expenses, across six months', 'trend')}${stat('Average monthly spending', avg, 'A little perspective on your everyday', 'wallet')}</section><div class="reports-grid"><section class="panel cashflow-panel"><div class="panel-heading"><div><h2>In, out, and in balance.</h2><p>${monthName(months[0].month)} – ${monthName()}</p></div><div class="chart-keys"><span><i></i>Income</span><span><i></i>Expenses</span></div></div>${bars(months)}<div class="chart-caption">Your income gives you options. Your plan gives them purpose.</div></section><section class="panel insight-panel"><p class="eyebrow">THE STORY IN YOUR NUMBERS</p><h2>Little insights.<br>Better decisions.</h2><div class="insight"><span class="insight-symbol">${icon('leaf')}</span><p>You kept <strong>${s.savingsRate}% of your income</strong> this month. That's ${money(s.balance)} of breathing room.</p></div><div class="insight"><span class="insight-symbol">${icon('trend')}</span><p>${growth.growth > 0 ? `<strong>${growth.name}</strong> grew the most, up ${money(growth.growth)} from last month.` : 'No spending category increased compared with last month.'}</p></div><div class="insight"><span class="insight-symbol">${icon('sun')}</span><p><strong>${monthName(best.month, true)} was your strongest month</strong> in this window, with ${money(best.balance)} left after expenses.</p></div></section></div><div class="reports-bottom"><section class="panel breakdown-panel"><div class="panel-heading"><div><h2>A closer look</h2><p>${monthName()} · spending by category</p></div><span class="small-tag">${money(s.expenses)}</span></div>${cats.filter(c => c.spent).map(c => `<div class="breakdown-row"><i style="background:${c.color}"></i><span>${c.name}</span><div class="breakdown-progress">${progress(c.share, c.color)}</div><strong>${money(c.spent)}</strong><small>${c.share.toFixed(1)}%</small></div>`).join('') || '<p class="empty-note">No spending in this month yet.</p>'}</section><section class="panel savings-panel"><div class="panel-heading"><div><h2>Room for tomorrow</h2><p>Your monthly balance, over time</p></div>${icon('plant', 25)}</div><div class="savings-total">${money(totalSaved)}<span>kept across the last six months</span></div>${savingsBars(months)}<p class="chart-caption">Balance = all income − all recorded expenses, including savings transfers.</p></section></div>`;
}
function render() {
  const requested = location.hash.slice(1); route = viewInfo[requested] ? requested : 'dashboard';
  document.title = `NestEgg · ${route[0].toUpperCase() + route.slice(1)}`;
  const [eyebrow, title, subtitle] = viewInfo[route]; $('#page-eyebrow').textContent = eyebrow; $('#page-title').textContent = title; $('#page-subtitle').textContent = subtitle;
  document.querySelectorAll('nav a').forEach(a => { if (a.dataset.route === route) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  $('#month-label').textContent = monthName(); $('#month-picker').value = state.selectedMonth;
  $('#prev-month').disabled = state.selectedMonth === '2000-01'; $('#next-month').disabled = state.selectedMonth === '2099-12';
  $('#view').innerHTML = ({ dashboard, transactions, budgets, reports })[route]();
  if (route === 'transactions') { filterTransactions(); $('#transaction-search').addEventListener('input', e => { search = e.target.value; filterTransactions(); }); $('#category-filter').addEventListener('change', e => { filter = e.target.value; filterTransactions(); }); }
}
function toast(message) { clearTimeout(toastTimer); $('#toast').textContent = message; $('#toast').classList.add('visible'); toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 3600); }
function categoryOptions(selected) {
  const form = $('#transaction-form'), type = form.elements.type.value;
  form.elements.category.innerHTML = type === 'income' ? '<option value="salary">Income</option>' : categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  if ([...form.elements.category.options].some(o => o.value === selected)) form.elements.category.value = selected;
}
let opener;
function showDialog(id) { opener = document.activeElement; $(`#${id}`).showModal(); }
function closeDialog(id) { $(`#${id}`).close(); if (opener?.isConnected) opener.focus(); }
function openTransaction(id) {
  const form = $('#transaction-form'); form.reset();
  const t = state.transactions.find(t => t.id === id); $('#transaction-title').textContent = t ? 'Edit transaction' : 'Add a transaction';
  form.elements.id.value = t?.id || ''; form.elements.type.value = t?.type || 'expense'; categoryOptions(t?.category);
  form.elements.date.value = t?.date || `${state.selectedMonth}-${state.selectedMonth === '2026-11' ? '26' : '01'}`;
  form.elements.description.value = t?.description || ''; form.elements.amount.value = t ? (t.amount / 100).toFixed(2) : '';
  showDialog('transaction-dialog'); form.elements.description.focus();
}
function confirmAction(title, message, label, callback) { $('#confirm-title').textContent = title; $('#confirm-message').textContent = message; $('#confirm-action').textContent = label; $('#confirm-action').onclick = () => { closeDialog('confirm-dialog'); callback(); }; showDialog('confirm-dialog'); }
document.addEventListener('click', e => {
  const close = e.target.closest('[data-close]'); if (close) closeDialog(close.dataset.close);
  const add = e.target.closest('[data-add]'); if (add) openTransaction();
  const edit = e.target.closest('[data-edit]'); if (edit) openTransaction(edit.dataset.edit);
  const del = e.target.closest('[data-delete]'); if (del) { const t = state.transactions.find(t => t.id === del.dataset.delete); confirmAction('Delete this transaction?', `${t.description} · ${money(t.amount)}. This will update your monthly totals.`, 'Delete transaction', () => { deleteTransaction(t.id); toast('Transaction deleted. Your totals are up to date.'); }); }
  const goalButton = e.target.closest('[data-goal]'); if (goalButton) { const goal = state.goals.find(g => g.id === goalButton.dataset.goal), f = $('#goal-form'); f.reset(); f.elements.id.value = goal.id; $('#goal-title').textContent = goal.subtitle; showDialog('goal-dialog'); f.elements.amount.focus(); }
});
document.addEventListener('change', e => {
  if (e.target.matches('[data-limit]')) { const input = e.target; if (!input.checkValidity() || input.value === '') { input.reportValidity(); input.value = (breakdown().find(c => c.id === input.dataset.limit).limit / 100).toFixed(2); return; } setLimit(input.dataset.limit, Math.round(Number(input.value) * 100)); toast(`Budget saved for ${monthName()}.`); }
});
$('#add-transaction').onclick = () => openTransaction();
$('#prev-month').onclick = () => selectMonth(shiftMonth(state.selectedMonth, -1)); $('#next-month').onclick = () => selectMonth(shiftMonth(state.selectedMonth, 1));
$('#month-picker').onchange = e => { if (e.target.value && e.target.checkValidity()) selectMonth(e.target.value); else e.target.value = state.selectedMonth; };
$('#transaction-form').addEventListener('change', e => { if (e.target.name === 'type') categoryOptions(); });
$('#transaction-form').onsubmit = e => {
  e.preventDefault(); const f = e.target; if (!f.reportValidity()) return; const description = f.elements.description.value.trim(); if (!description) { f.elements.description.setCustomValidity('Please enter a description.'); f.elements.description.reportValidity(); return; }
  const date = f.elements.date.value, amount = Math.round(Number(f.elements.amount.value) * 100); if (amount <= 0) return;
  putTransaction({ id: f.elements.id.value, date, description, category: f.elements.category.value, amount, type: f.elements.type.value });
  closeDialog('transaction-dialog'); toast(`Transaction saved${date.slice(0, 7) !== state.selectedMonth ? ` to ${monthName(date.slice(0, 7))}` : ''}.`);
};
$('#transaction-form').elements.description.oninput = e => e.target.setCustomValidity('');
$('#goal-form').onsubmit = e => { e.preventDefault(); const f = e.target; if (!f.reportValidity()) return; addToGoal(f.elements.id.value, Math.round(Number(f.elements.amount.value) * 100)); closeDialog('goal-dialog'); toast('A little closer. Your goal has been updated.'); };
$('#reset-demo').onclick = () => confirmAction('Start fresh with the demo?', 'This replaces all your saved transactions, budget limits and goal progress with the Rivera family demo.', 'Reset demo data', () => { search = ''; filter = ''; resetData(); toast('The Rivera family demo has been restored.'); });
document.addEventListener('budget-change', e => { render(); if (!e.detail.saved) toast('Changes are in memory only. Browser storage is unavailable.'); });
window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
let narrow = window.innerWidth < 600; window.addEventListener('resize', () => { const next = window.innerWidth < 600; if (next !== narrow) { narrow = next; render(); } });
render(); persist();
