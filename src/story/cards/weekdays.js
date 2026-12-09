/**
 * Card: weekday versus weekend, and the weekday that carried the year.
 */

import { el, rise, share } from '../dom.js';

export function renderWeekdays(ctx) {
  const { stats } = ctx;
  const card = el('div', 'card');

  const { weekday, weekend } = stats.weekdayWeekendSplit;
  const total = weekday + weekend;
  const weekdayShare = share(weekday, total);
  const weekendShare = total > 0 ? 100 - weekdayShare : 0;

  const big = el('p', 'card__big', stats.busiestWeekday ? stats.busiestWeekday.label : '—');
  const unit = el(
    'p',
    'card__unit card__unit--solo',
    stats.busiestWeekday ? `Your busiest day of the week` : 'No weekday pattern',
  );

  const split = el('div', 'card__split');
  split.setAttribute('aria-hidden', 'true');

  const weekdayPart = el('div', 'card__split-part card__split-part--week');
  weekdayPart.style.flexGrow = String(Math.max(weekdayShare, 8));
  weekdayPart.append(el('b', null, `${weekdayShare}%`), el('span', null, 'Weekdays'));

  const weekendPart = el('div', 'card__split-part card__split-part--end');
  weekendPart.style.flexGrow = String(Math.max(weekendShare, 8));
  weekendPart.append(el('b', null, `${weekendShare}%`), el('span', null, 'Weekends'));

  split.append(weekdayPart, weekendPart);

  card.append(
    rise(el('p', 'card__eyebrow', 'Your week'), 0),
    rise(big, 1),
    rise(unit, 2),
    rise(split, 3),
  );

  return card;
}
