/**
 * Card: average watch time per weekday, as a histogram. No weekend split — the user asked for the
 * plain seven-day view.
 */

import { el, rise, humanDuration } from '../dom.js';
import { formatNumber } from '../../ui/formatters.js';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function renderWeekdays(ctx) {
  const { stats } = ctx;
  const data = stats.averageWatchSecondsPerWeekday ?? [];
  const card = el('div', 'card');

  let peakIndex = 0;

  for (let index = 1; index < data.length; index += 1) {
    if (data[index].seconds > data[peakIndex].seconds) {
      peakIndex = index;
    }
  }

  const peak = data[peakIndex];

  const big = el('p', 'card__big');
  big.append(peak ? peak.label : '—');

  const unit = el(
    'p',
    'card__unit card__unit--solo',
    peak ? `${humanDuration(peak.seconds)} average per day` : 'No weekday data',
  );

  const chart = el('div', 'card__bars');
  chart.setAttribute('aria-hidden', 'true');

  let max = 0;

  for (const bucket of data) {
    max = Math.max(max, bucket.seconds);
  }

  data.forEach((bucket, index) => {
    const isPeak = index === peakIndex;
    const column = el('div', `card__bar${isPeak ? ' is-peak' : ''}`);

    const bar = el('i');
    bar.style.height = bucket.seconds > 0 ? `${Math.max(4, (bucket.seconds / Math.max(max, 1)) * 100)}%` : '2px';
    column.append(bar, el('span', null, bucket.label));
    chart.append(column);
  });

  card.append(
    rise(el('p', 'card__eyebrow', 'Your watching week'), 0),
    rise(big, 1),
    rise(unit, 2),
    rise(chart, 3),
  );

  return card;
}
