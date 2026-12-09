/**
 * Card: total watch time for the recap year.
 */

import { el, rise, humanDuration } from '../dom.js';
import { formatNumber } from '../../ui/formatters.js';

export function renderWatchTime(ctx) {
  const { stats } = ctx;
  const totalSeconds = stats.totalWatchTimeSeconds;
  const useHours = totalSeconds >= 3600;

  const card = el('div', 'card');

  const big = el('p', 'card__big');
  big.append(
    useHours ? formatNumber(totalSeconds / 3600) : formatNumber(totalSeconds / 60),
    el('span', 'card__unit', useHours ? 'hours' : 'minutes'),
  );

  const lede = el(
    'p',
    'card__lede',
    `${humanDuration(totalSeconds)} of video across ${formatNumber(stats.totalVideosWatched)} videos.`,
  );

  const note =
    stats.totalVideosWatched > 0
      ? el(
          'p',
          'card__note',
          `${Math.round(totalSeconds / stats.totalVideosWatched / 60)} minutes per video on average.`,
        )
      : null;

  card.append(rise(el('p', 'card__eyebrow', 'Total watch time'), 0), rise(big, 1), rise(lede, 2));

  if (note) {
    card.append(rise(note, 3));
  }

  return card;
}
