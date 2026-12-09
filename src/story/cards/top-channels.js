/**
 * Card: the channel that took the largest share of the year, plus the runners-up.
 */

import { el, rise, share } from '../dom.js';
import { formatNumber } from '../../ui/formatters.js';

export function renderTopChannels(ctx) {
  const { stats } = ctx;
  const card = el('div', 'card');
  const [top, ...rest] = stats.topChannels;

  card.append(rise(el('p', 'card__eyebrow', 'Your number one channel'), 0));

  if (!top) {
    card.append(
      rise(el('p', 'card__big card__big--text', 'No repeats'), 1),
      rise(el('p', 'card__lede', 'Every watch this year was a one-off. A true sampler.'), 2),
    );

    return card;
  }

  const big = rise(el('p', 'card__big card__big--text', top.author), 1);
  const unit = el(
    'p',
    'card__unit card__unit--solo',
    `${formatNumber(top.count)} videos · ${share(top.count, stats.totalVideosWatched)}% of your year`,
  );

  card.append(big, rise(unit, 2));

  if (rest.length > 0) {
    const list = el('ol', 'card__list');

    rest.slice(0, 4).forEach((channel, position) => {
      const row = el('li', 'card__row');
      row.append(
        el('span', 'card__rank', String(position + 2)),
        el('span', 'card__name', channel.author),
        el('span', 'card__count', formatNumber(channel.count)),
      );
      list.append(row);
    });

    card.append(rise(list, 3));
  }

  return card;
}
