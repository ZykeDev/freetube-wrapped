/**
 * Card: the wrap-up. Terminal card — no timer, the reader decides when to replay or leave.
 */

import { el, rise } from '../dom.js';
import { formatNumber } from '../../ui/formatters.js';

export function renderSummary(ctx) {
  const { stats, year } = ctx;
  const card = el('div', 'card card--summary');

  card.append(
    rise(el('p', 'card__eyebrow', "That's your wrap"), 0),
    rise(el('p', 'card__big card__big--tight', String(year)), 1),
  );

  const grid = el('div', 'card__grid');
  const entries = [
    [formatNumber(stats.totalWatchTimeSeconds / 3600), 'hours watched'],
    [formatNumber(stats.totalVideosWatched), 'videos'],
    [stats.topChannels[0]?.author ?? '—', 'top channel'],
    [stats.busiestMonth?.label ?? '—', 'busiest month'],
    [stats.topics[0]?.topic ?? '—', 'top topic'],
    [formatNumber(stats.lateNightWatchCount), 'after midnight'],
  ];

  for (const [value, label] of entries) {
    const stat = el('div', 'card__stat');
    stat.append(el('b', null, value), el('span', null, label));
    grid.append(stat);
  }

  const actions = el('div', 'card__actions');

  const replay = el('button', 'card__btn', 'Replay');
  replay.type = 'button';
  replay.dataset.storyAction = 'replay';

  const exit = el('button', 'card__btn card__btn--ghost', 'Load another file');
  exit.type = 'button';
  exit.dataset.storyAction = 'exit';

  actions.append(replay, exit);
  card.append(rise(grid, 2), rise(actions, 3));

  return card;
}
