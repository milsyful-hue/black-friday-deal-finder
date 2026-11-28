// filters.js — search, filters and sorting for the deal board, plus the
// board's state in the URL hash so any filtered view is a real address
// (and so a screenshot of a filtered board is a real render of the site).

import { discountPct, saving, valueScore } from './verdict.js';

export const SORTS = {
  value: 'Best value',
  discount: 'Biggest discount',
  saving: 'Biggest saving ($)',
  price: 'Lowest price',
  name: 'Name A–Z',
};

export function defaultState() {
  return { q: '', cat: '', store: '', min: 0, type: '', verdict: '', sort: 'value' };
}

// Read the board state from location.hash, e.g. #/?q=mail&cat=Email&min=50&sort=discount
export function stateFromHash(hash) {
  const state = defaultState();
  const m = /^#\/\?(.*)$/.exec(hash || '');
  if (!m) return state;
  const params = new URLSearchParams(m[1]);
  if (params.get('q')) state.q = params.get('q');
  if (params.get('cat')) state.cat = params.get('cat');
  if (params.get('store')) state.store = params.get('store');
  const min = parseInt(params.get('min') || '0', 10);
  if (!Number.isNaN(min)) state.min = min;
  if (params.get('type')) state.type = params.get('type');
  if (params.get('verdict')) state.verdict = params.get('verdict');
  if (params.get('sort') && SORTS[params.get('sort')]) state.sort = params.get('sort');
  return state;
}

export function stateToHash(state) {
  const params = new URLSearchParams();
  if (state.q) params.set('q', state.q);
  if (state.cat) params.set('cat', state.cat);
  if (state.store) params.set('store', state.store);
  if (state.min) params.set('min', String(state.min));
  if (state.type) params.set('type', state.type);
  if (state.verdict) params.set('verdict', state.verdict);
  if (state.sort && state.sort !== 'value') params.set('sort', state.sort);
  const qs = params.toString();
  return qs ? '#/?' + qs : '#/';
}

export function dealType(deal) {
  if (deal.unit === 'one-time' || deal.unit === '12 months') return 'once';
  if (deal.unit === 'first year' || deal.unit === 'first 3 months') return 'first';
  return 'recurring';
}

export const TYPES = {
  '': 'Any type',
  once: 'Pay once',
  first: 'First period only',
  recurring: 'Subscription',
};

export const VERDICTS = {
  '': 'Any verdict',
  'TRUE LOW': 'True low',
  'STRONG DEAL': 'Strong deal',
  'GOOD DEAL': 'Good deal',
  'ROUTINE SALE': 'Routine sale',
};

export function applyFilters(deals, state, verdictOf) {
  const q = state.q.trim().toLowerCase();
  let out = deals.filter((d) => {
    if (q) {
      const hay = `${d.product} ${d.store} ${d.category} ${d.plan} ${d.blurb}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (state.cat && d.category !== state.cat) return false;
    if (state.store && d.store !== state.store) return false;
    if (state.min && discountPct(d) < state.min) return false;
    if (state.type && dealType(d) !== state.type) return false;
    if (state.verdict && verdictOf(d).label !== state.verdict) return false;
    return true;
  });
  const by = {
    value: (a, b) => valueScore(b) - valueScore(a) || saving(b) - saving(a),
    discount: (a, b) => discountPct(b) - discountPct(a) || saving(b) - saving(a),
    saving: (a, b) => saving(b) - saving(a) || discountPct(b) - discountPct(a),
    price: (a, b) => a.sale - b.sale || discountPct(b) - discountPct(a),
    name: (a, b) => a.product.localeCompare(b.product),
  };
  out = [...out].sort(by[state.sort] || by.value);
  return out;
}

export function storeOptions(deals) {
  const counts = new Map();
  for (const d of deals) counts.set(d.store, (counts.get(d.store) || 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
