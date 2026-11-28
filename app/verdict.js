// verdict.js — the "is it really a deal" signal, computed from the two prices
// and the terms of each deal. Nothing here is hand-waved: the discount is
// arithmetic on sale vs usual, and the label follows fixed rules so a
// first-year-only cut can never pose as a lifetime bargain.

export function discountPct(deal) {
  if (!deal.usual || deal.usual <= 0) return 0;
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

export function saving(deal) {
  return Math.max(0, Math.round((deal.usual - deal.sale) * 100) / 100);
}

export function isOneTime(deal) {
  return deal.unit === 'one-time' || deal.unit === '12 months';
}

export function isFirstPeriod(deal) {
  return deal.unit === 'first year' || deal.unit === 'first 3 months';
}

// Value score, 0-100, used for the default "Best value" sort: the discount
// carries most of it, a pay-once deal earns a bonus (no renewal trap), a
// price read on the store's own page earns a little more, and a big absolute
// saving counts too — so a $1 app at 96% off does not outrank a $141 saving.
export function valueScore(deal) {
  let score = discountPct(deal);
  if (isOneTime(deal)) score += 10;
  if (deal.source === 'store') score += 5;
  if (deal.corroborated) score += 3;
  if (isFirstPeriod(deal)) score -= 6;
  score += Math.min(saving(deal) / 20, 15);
  return Math.max(0, Math.min(100, Math.round(score)));
}

export function verdict(deal) {
  const pct = discountPct(deal);
  // A genuine pay-once licence: one-time purchase and no renewal at all.
  // A 12-month plan paid once is not one — you buy the next 12 months again.
  const trueOnce = deal.unit === 'one-time' && deal.renews === 'never';
  const first = isFirstPeriod(deal);
  if (pct >= 50 && trueOnce) {
    return {
      label: 'TRUE LOW',
      tone: 'true',
      evidence: `${pct}% off a pay-once license — no renewal, no subscription.`,
    };
  }
  if (pct >= 50) {
    const caveat = first
      ? `only for the first period — check what it renews at`
      : deal.unit === '12 months'
        ? `a 12-month plan paid once — the next 12 months cost ${deal.renews}`
        : `a deep cut on the annual price — confirm the renewal before you buy`;
    return {
      label: 'STRONG DEAL',
      tone: 'strong',
      evidence: `${pct}% off, but ${caveat}.`,
    };
  }
  if (pct >= 40 && trueOnce) {
    return {
      label: 'STRONG DEAL',
      tone: 'strong',
      evidence: `${pct}% off a pay-once license — no renewal, no subscription.`,
    };
  }
  if (pct >= 25) {
    return {
      label: 'GOOD DEAL',
      tone: 'good',
      evidence: first
        ? `${pct}% off the first period — a real cut, renews at ${deal.renews}.`
        : `${pct}% off the listed price.`,
    };
  }
  return {
    label: 'ROUTINE SALE',
    tone: 'routine',
    evidence: first
      ? `Only ${pct}% off, and only for the first period — renews at ${deal.renews}.`
      : `Only ${pct}% off the listed price — a modest cut.`,
  };
}

export function money(n) {
  if (n === 0) return 'Free';
  const s = n % 1 === 0 ? String(n) : n.toFixed(2);
  return '$' + s;
}

export function endsLabel(deal) {
  if (!deal.ends) return 'No end date posted';
  const d = new Date(deal.ends + 'T12:00:00Z');
  return 'Ends ' + d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}
