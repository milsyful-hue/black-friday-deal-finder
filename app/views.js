// views.js — the board's card and the deal detail page, as HTML strings.
// Every card shows the whole deal: product, store, sale price, usual price,
// discount, saving, code, end date, the verdict and its evidence, when the
// price was checked and where it was read, and the link to the store.

import { CHECKED_LABEL, SOURCES } from './data.js';
import { discountPct, saving, valueScore, verdict, money, endsLabel } from './verdict.js';
import { dealType } from './filters.js';

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function sourceNote(deal) {
  const src = SOURCES[deal.source];
  const name = src ? src.name : deal.source;
  return `Checked ${CHECKED_LABEL} · Source: ${name}`;
}

export function cardHTML(deal, rank) {
  const pct = discountPct(deal);
  const v = verdict(deal);
  const save = saving(deal);
  const top = rank < 8;
  return `<article class="card" data-id="${esc(deal.id)}">
    <div class="card-top">
      <span class="cat">${esc(deal.category)}</span>
      <span class="pct">−${pct}%</span>
    </div>
    <h3><a href="#/deal/${esc(deal.id)}">${esc(deal.product)}</a>${top ? ' <span class="star" title="Top value pick">★ Best value</span>' : ''}</h3>
    <p class="store">${esc(deal.store)} · ${esc(deal.plan)}</p>
    <p class="blurb">${esc(deal.blurb)}</p>
    <div class="prices">
      <span class="sale">${money(deal.sale)}</span>
      <span class="usual">${money(deal.usual)}</span>
      <span class="save">you save ${money(save)}</span>
    </div>
    <p class="unit">${esc(deal.unit)}${deal.renews && deal.renews !== 'never' ? ` · renews at ${esc(deal.renews)}` : ' · no renewal'}</p>
    <p class="verdict v-${v.tone}"><strong>${v.label}</strong> — ${esc(v.evidence)}</p>
    <p class="meta">${deal.code ? `Code <code>${esc(deal.code)}</code> · ` : ''}${esc(endsLabel(deal))}</p>
    <p class="meta">${esc(sourceNote(deal))}${deal.corroborated ? ' · <span class="corro">2 sources agree</span>' : ''}</p>
    <p class="actions"><a class="btn" href="${esc(deal.url)}" target="_blank" rel="noopener">Visit store →</a> <a class="btn ghost" href="#/deal/${esc(deal.id)}">Details</a></p>
  </article>`;
}

export function boardHTML(deals) {
  if (!deals.length) {
    return `<div class="empty"><h2>No deals match those filters.</h2><p>Try clearing the search or lowering the minimum discount.</p></div>`;
  }
  return `<div class="grid">${deals.map((d, i) => cardHTML(d, i)).join('')}</div>`;
}

export function detailHTML(deal, siblings, allDeals) {
  const pct = discountPct(deal);
  const v = verdict(deal);
  const save = saving(deal);
  const score = valueScore(deal);
  const src = SOURCES[deal.source];
  const sibs = siblings.filter((s) => s.id !== deal.id);
  const siblingTable = sibs.length
    ? `<section class="compare"><h2>Same product, other plans</h2>
      <table><thead><tr><th>Plan</th><th>Sale</th><th>Usual</th><th>Off</th><th></th></tr></thead><tbody>
      ${[deal, ...sibs].map((s) => `<tr${s.id === deal.id ? ' class="here"' : ''}><td>${esc(s.plan)}</td><td>${money(s.sale)}</td><td>${money(s.usual)}</td><td>−${discountPct(s)}%</td><td>${s.id === deal.id ? '← this one' : `<a href="#/deal/${esc(s.id)}">View</a>`}</td></tr>`).join('')}
      </tbody></table></section>`
    : '';
  return `<div class="detail">
    <p class="back"><a href="#/">← All deals</a></p>
    <div class="detail-head">
      <span class="cat">${esc(deal.category)}</span>
      <span class="pct big">−${pct}%</span>
    </div>
    <h2>${esc(deal.product)}</h2>
    <p class="store">${esc(deal.store)} · ${esc(deal.plan)}</p>
    <p class="blurb">${esc(deal.blurb)}</p>
    <div class="pricebox">
      <div><span class="lbl">Sale price</span><span class="sale big">${money(deal.sale)}</span></div>
      <div><span class="lbl">Usual price</span><span class="usual big">${money(deal.usual)}</span></div>
      <div><span class="lbl">You save</span><span class="save big">${money(save)} (${pct}%)</span></div>
      <div><span class="lbl">Value score</span><span class="score big">${score} / 100</span></div>
    </div>
    <p class="unit">${esc(deal.unit)}${deal.renews && deal.renews !== 'never' ? ` · renews at ${esc(deal.renews)}` : ' · pay once, no renewal'}</p>
    <p class="verdict v-${v.tone} big"><strong>${v.label}</strong> — ${esc(v.evidence)}</p>
    <dl class="facts">
      <div><dt>Coupon code</dt><dd>${deal.code ? `<code>${esc(deal.code)}</code>` : 'None needed'}</dd></div>
      <div><dt>Ends</dt><dd>${esc(endsLabel(deal))}</dd></div>
      <div><dt>Price checked</dt><dd>${esc(CHECKED_LABEL)}</dd></div>
      <div><dt>Price read at</dt><dd>${src ? esc(src.name) : esc(deal.source)}${deal.source === 'store' ? ` — ${esc(deal.store)}’s own pricing page` : ''}</dd></div>
      <div><dt>How it was checked</dt><dd>The price above was read on ${esc(CHECKED_LABEL)} from ${deal.source === 'store' ? `the store’s own page` : `a deals source that names the store (${esc(src ? src.name : deal.source)})`}, after the competition opened. The store link below is the final word — prices can change.</dd></div>
      ${deal.corroborated ? '<div><dt>Corroboration</dt><dd>Two independent sources list this deal at the same price.</dd></div>' : ''}
      <div><dt>Watch out</dt><dd>${esc(deal.watch)}</dd></div>
    </dl>
    <p class="actions"><a class="btn big" href="${esc(deal.url)}" target="_blank" rel="noopener">Visit ${esc(deal.store)} →</a></p>
    ${siblingTable}
  </div>`;
}

export function statsHTML(deals) {
  const stores = new Set(deals.map((d) => d.store)).size;
  const totalSave = deals.reduce((a, d) => a + saving(d), 0);
  const avg = deals.length ? Math.round(deals.reduce((a, d) => a + discountPct(d), 0) / deals.length) : 0;
  const once = deals.filter((d) => dealType(d) === 'once').length;
  return { stores, totalSave, avg, once, count: deals.length };
}
