/**
 * Card: the topics guessed from titles and channels, biggest first.
 */

import { el, rise } from '../dom.js';
import { formatNumber } from '../../ui/formatters.js';

export function renderTopics(ctx) {
  const { stats } = ctx;
  const card = el('div', 'card');
  const topics = stats.topics;

  card.append(rise(el('p', 'card__eyebrow', 'What you watched'), 0));

  if (topics.length === 0) {
    card.append(
      rise(el('p', 'card__big card__big--text', 'Everything'), 1),
      rise(el('p', 'card__lede', 'No single topic dominated your year.'), 2),
    );

    return card;
  }

  card.append(
    rise(el('p', 'card__big card__big--text', topics[0].topic), 1),
    rise(el('p', 'card__unit card__unit--solo', `${formatNumber(topics[0].count)} videos in your top topic`), 2),
  );

  const chips = el('ul', 'card__chips');

  for (const topic of topics.slice(1)) {
    const chip = el('li', 'card__chip');
    chip.append(topic.topic, el('b', null, formatNumber(topic.count)));
    chips.append(chip);
  }

  if (chips.childElementCount > 0) {
    card.append(rise(chips, 3));
  }

  return card;
}
