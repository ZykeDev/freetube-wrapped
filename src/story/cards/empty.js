/**
 * Card: shown instead of the recap when the year has no watches at all.
 */

import { el, rise } from '../dom.js';

export function renderEmpty(ctx) {
  const card = el('div', 'card card--empty');

  const exit = el('button', 'card__btn', 'Load another file');
  exit.type = 'button';
  exit.dataset.storyAction = 'exit';

  const actions = el('div', 'card__actions');
  actions.append(exit);

  card.append(
    rise(el('p', 'card__eyebrow', 'Nothing to recap'), 0),
    rise(el('p', 'card__big card__big--text', `No ${ctx.year} watches`), 1),
    rise(el('p', 'card__lede', 'This history file has no watches from the recap year.'), 2),
    rise(actions, 3),
  );

  return card;
}
