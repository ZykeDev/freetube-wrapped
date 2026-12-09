/**
 * Card: the viewing clock — American-style peak hour, a 24-hour sparkline, and late-night watch
 * count.
 */

import { el, rise } from '../dom.js';
import { formatHour12, formatNumber } from '../../ui/formatters.js';

export function renderHours(ctx) {
  const { stats } = ctx;
  const card = el('div', 'card');

  const hours = stats.watchedByHour ?? [];
  const peak = stats.busiestHour;
  let max = 0;

  for (const count of hours) {
    max = Math.max(max, count);
  }

  const big = el('p', 'card__big');
  big.append(peak ? formatHour12(peak.hour) : '—');

  const unit = peak
    ? el('p', 'card__unit card__unit--solo', `${formatNumber(peak.count)} videos started in that hour`)
    : null;

  const chart = el('div', 'card__spark');
  chart.setAttribute('aria-hidden', 'true');

  hours.forEach((count, hour) => {
    const bar = el('i', hour === peak?.hour ? 'is-peak' : null);
    bar.style.height = count > 0 ? `${Math.max(8, (count / Math.max(max, 1)) * 100)}%` : '3px';
    chart.append(bar);
  });

  card.append(rise(el('p', 'card__eyebrow', 'Your viewing clock'), 0), rise(big, 1));

  if (unit) {
    card.append(rise(unit, 2));
  }

  card.append(rise(chart, 3));

  if (stats.lateNightWatchCount > 0) {
    card.append(
      rise(
        el('p', 'card__note', `${formatNumber(stats.lateNightWatchCount)} of those watches happened after midnight.`),
        4,
      ),
    );
  }

  return card;
}
