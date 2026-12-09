/**
 * Card: the watching personality picked from the strongest signal in the stats.
 */

import { el, rise } from '../dom.js';
import { formatNumber } from '../../ui/formatters.js';

export function renderPersona(ctx) {
  const { stats } = ctx;
  const card = el('div', 'card card--persona');

  card.append(
    rise(el('p', 'card__eyebrow', 'Your watching personality'), 0),
    rise(el('p', 'card__big card__big--text', stats.persona.title), 1),
    rise(el('p', 'card__lede', stats.persona.blurb), 2),
    rise(
      el(
        'p',
        'card__note',
        `${formatNumber(stats.totalVideosWatched)} videos · ${formatNumber(stats.daysWithActivity)} active days.`,
      ),
      3,
    ),
  );

  return card;
}
