/**
 * Card: the longest uninterrupted binge of the year.
 */

import { el, rise } from '../dom.js';
import { formatDuration, formatClock, formatDay } from '../../ui/formatters.js';

export function renderSession(ctx) {
  const { stats, year } = ctx;
  const session = stats.longestSession;
  const card = el('div', 'card');

  card.append(rise(el('p', 'card__eyebrow', 'Longest session'), 0));

  if (!session || session.watchSeconds <= 0) {
    card.append(
      rise(el('p', 'card__big', '—'), 1),
      rise(el('p', 'card__lede', 'No single sitting stood out this year.'), 2),
    );

    return card;
  }

  const big = el('p', 'card__big card__big--tight', formatDuration(session.watchSeconds));
  const lede = el(
    'p',
    'card__lede',
    `On ${formatDay(session.start, year)}, from ${formatClock(session.start)} to ${formatClock(session.end)}.`,
  );

  card.append(big, rise(lede, 2), rise(el('p', 'card__note', 'Measured in actual time watched, not tab time.'), 3));

  return card;
}
