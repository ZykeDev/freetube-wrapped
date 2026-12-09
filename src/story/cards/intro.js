/**
 * Card: intro — sets the scene before the numbers start.
 */

import { el, rise } from '../dom.js';

export function renderIntro(ctx) {
  const card = el('div', 'card card--intro');

  card.append(
    rise(el('span', 'card__stamp', 'Local only'), 0),
    rise(el('p', 'card__eyebrow', 'FreeTube Wrapped'), 1),
    rise(el('p', 'card__big card__big--year', String(ctx.year)), 2),
    rise(el('p', 'card__lede', 'Your year in watching, built from your own history.'), 3),
    rise(el('p', 'card__note', 'Nothing leaves this browser tab.'), 4),
  );

  return card;
}
