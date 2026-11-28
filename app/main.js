// main.js — boots DealAudit: renders the board, wires search and filters,
// and routes between the board (#/) and a deal's detail page (#/deal/<id>).
// All state lives in the URL hash, so a filtered board is a real address.

import { DEALS, CATEGORIES, CHECKED_LABEL } from './data.js';
import { verdict } from './verdict.js';
import { SORTS, TYPES, VERDICTS, defaultState, stateFromHash, stateToHash, applyFilters, storeOptions } from './filters.js';
import { cardHTML, boardHTML, detailHTML, statsHTML } from './views.js';

const app = document.getElementById('app');
const controls = document.getElementById('controls');
const stats = document.getElementById('stats');

function option(value, label, selected) {
  return `<option value="${value}"${value === selected ? ' selected' : ''}>${label}</option>`;
}

function escAttr(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderControls(state) {
  const stores = storeOptions(DEALS);
  controls.innerHTML = `
    <div class="controls">
      <label class="search">Search <input id="q" type="search" placeholder="Product, store, or keyword…" value="${escAttr(state.q)}"></label>
      <label>Category <select id="cat">${option('', 'All categories', state.cat)}${CATEGORIES.map((c) => option(c, c, state.cat)).join('')}</select></label>
      <label>Store <select id="store">${option('', 'All stores', state.store)}${stores.map(([s, n]) => option(s, `${s} (${n})`, state.store)).join('')}</select></label>
      <label>Min. discount <select id="min">${option(0, 'Any discount', state.min)}${[30, 50, 70].map((m) => option(m, `${m}% off or more`, state.min)).join('')}</select></label>
      <label>Type <select id="type">${Object.entries(TYPES).map(([v, l]) => option(v, l, state.type)).join('')}</select></label>
      <label>Verdict <select id="verdict">${Object.entries(VERDICTS).map(([v, l]) => option(v, l, state.verdict)).join('')}</select></label>
      <label>Sort <select id="sort">${Object.entries(SORTS).map(([v, l]) => option(v, l, state.sort)).join('')}</select></label>
      <button id="clear" type="button">Clear filters</button>
    </div>`;
  const read = () => ({
    q: document.getElementById('q').value,
    cat: document.getElementById('cat').value,
    store: document.getElementById('store').value,
    min: parseInt(document.getElementById('min').value, 10) || 0,
    type: document.getElementById('type').value,
    verdict: document.getElementById('verdict').value,
    sort: document.getElementById('sort').value,
  });
  const push = () => { location.hash = stateToHash(read()); };
  document.getElementById('q').addEventListener('input', push);
  for (const id of ['cat', 'store', 'min', 'type', 'verdict', 'sort']) {
    document.getElementById(id).addEventListener('change', push);
  }
  document.getElementById('clear').addEventListener('click', () => { location.hash = '#/'; });
}

function renderStats() {
  const s = statsHTML(DEALS);
  stats.innerHTML = `<ul class="stats">
    <li><strong>${s.count}</strong> deals checked</li>
    <li><strong>${s.stores}</strong> stores</li>
    <li><strong>${s.avg}%</strong> average discount</li>
    <li><strong>${s.once}</strong> pay-once deals</li>
    <li><strong>$${Math.round(s.totalSave).toLocaleString('en-US')}</strong> total saving if you bought one of each</li>
  </ul>
  <p class="checked">Every price on this page was read on ${CHECKED_LABEL}, after this competition opened — from the store’s own page, or from a deals source that names the store. The store link is the final word.</p>`;
}

function renderBoard() {
  const state = stateFromHash(location.hash);
  // Rebuilding the controls on every keystroke would drop the caret out of
  // the search box, so remember it and put it back.
  const activeId = document.activeElement && document.activeElement.id;
  const caret = activeId === 'q' && document.getElementById('q') ? document.getElementById('q').selectionStart : null;
  renderControls(state);
  if (activeId === 'q') {
    const q = document.getElementById('q');
    q.focus();
    try { q.setSelectionRange(caret, caret); } catch (_) { /* older browsers */ }
  }
  const shown = applyFilters(DEALS, state, verdict);
  const s = statsHTML(DEALS);
  app.innerHTML = `<p class="count">${shown.length} of ${s.count} deals ${state.q || state.cat || state.store || state.min || state.type || state.verdict ? '· filters on — <a href="#/">clear</a>' : '· sorted by best value'}</p>${boardHTML(shown)}`;
}

function renderDetail(id) {
  const deal = DEALS.find((d) => d.id === id);
  controls.innerHTML = '';
  if (!deal) {
    app.innerHTML = `<div class="empty"><h2>That deal isn’t here.</h2><p><a href="#/">Back to all deals</a></p></div>`;
    return;
  }
  const family = deal.product.split(' ')[0];
  const siblings = DEALS.filter((d) => d.store === deal.store && d.product.split(' ')[0] === family);
  app.innerHTML = detailHTML(deal, siblings, DEALS);
}

function render() {
  const m = /^#\/deal\/([a-z0-9-]+)$/.exec(location.hash || '');
  if (m) {
    renderDetail(m[1]);
  } else {
    renderBoard();
  }
  window.scrollTo(0, 0);
}

renderStats();
render();
window.addEventListener('hashchange', render);
