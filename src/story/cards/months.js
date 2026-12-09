/**
 * Card: watch volume per month, with the peak month called out.
 */

import { el, rise } from '../dom.js';
import { formatNumber } from '../../ui/formatters.js';

const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

export function renderMonths(ctx) {
  const { stats } = ctx;
  const card = el('div', 'card');

  const months = stats.watchedPerMonth;
  const peak = stats.busiestMonth;
  let max = 0;

  for (const bucket of months) {
    max = Math.max(max, bucket.count);
  }

  const big = el('p', 'card__big card__big--tight', peak ? peak.label : '—');
  const unit = el(
    'p',
    'card__unit card__unit--solo',
    peak ? `${formatNumber(peak.count)} videos in your busiest month` : 'No monthly activity',
  );

  const chart = el('div', 'card__bars');
  chart.setAttribute('aria-hidden', 'true');

  const counts = new Map(months.map((bucket) => [bucket.month, bucket]));

  for (let month = 0; month < 12; month += 1) {
    const bucket = counts.get(month);
    const count = bucket?.count ?? 0;
    const column = el('div', `card__bar${peak && bucket && bucket.month === peak.month ? ' is-peak' : ''}`);

    const bar = el('i');
    bar.style.height = count > 0 ? `${Math.max(4, (count / Math.max(max, 1)) * 100)}%` : '2px';
    column.append(bar, el('span', null, MONTHS[month]));
    chart.append(column);
  }

  card.append(
    rise(el('p', 'card__eyebrow', 'Your busiest month'), 0),
    rise(big, 1),
    rise(unit, 2),
    rise(chart, 3),
  );

  return card;
}
