/**
 * Card: the very first watch of the recap year, as a small video card.
 */

import { el, rise } from '../dom.js';
import { formatDay } from '../../ui/formatters.js';

export function renderFirstWatch(ctx) {
  const { stats, year } = ctx;
  const first = stats.firstWatch;
  const card = el('div', 'card card--first');

  card.append(rise(el('p', 'card__eyebrow', 'Your first watch of the year'), 0));

  if (!first) {
    card.append(
      rise(el('p', 'card__big card__big--text', 'A quiet start'), 1),
      rise(el('p', 'card__lede', 'The year has no watch history to point at.'), 2),
    );

    return card;
  }

  const link = el('a', 'card__video');
  link.href = `https://www.youtube.com/watch?v=${encodeURIComponent(first.videoId)}`;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';

  const frame = el('span', 'card__thumb');

  // Thumbnails come from YouTube's image CDN; if that is unreachable the frame stays as a plain
  // colour block rather than showing a broken image.
  const image = el('img');
  image.src = `https://i.ytimg.com/vi/${encodeURIComponent(first.videoId)}/hqdefault.jpg`;
  image.alt = '';
  image.loading = 'lazy';
  image.decoding = 'async';
  image.addEventListener('error', () => image.remove());

  frame.append(image);
  link.append(frame);

  const title = el('span', 'card__video-title', first.title || first.videoId);
  const meta = el('span', 'card__video-meta', `${first.author || 'Unknown channel'} · ${formatDay(first.timeWatched, year)}`);
  link.append(title, meta);

  card.append(rise(link, 1), rise(el('p', 'card__note', 'The first of everything that followed.'), 2));

  return card;
}
