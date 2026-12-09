/**
 * Card: how many videos were watched, and how constant the habit was.
 */

import { el, rise } from '../dom.js';
import { formatNumber } from '../../ui/formatters.js';

export function renderVideos(ctx) {
  const { stats } = ctx;
  const card = el('div', 'card');

  const big = el('p', 'card__big');
  big.append(formatNumber(stats.totalVideosWatched), el('span', 'card__unit', 'videos'));

  const lede = el(
    'p',
    'card__lede',
    `${formatNumber(stats.daysWithActivity)} days of the year had at least one watch.`,
  );

  const completion = Math.round((stats.averageCompletion ?? 0) * 100);
  const note =
    completion > 0
      ? el('p', 'card__note', `${completion}% average completion — you mostly finish what you start.`)
      : null;

  card.append(rise(el('p', 'card__eyebrow', 'How many videos'), 0), rise(big, 1), rise(lede, 2));

  if (note) {
    card.append(rise(note, 3));
  }

  return card;
}
