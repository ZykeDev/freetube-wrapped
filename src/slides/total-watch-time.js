import { formatDuration } from '../ui/formatters.js';

/**
 * Slide: total watch time across the recap year.
 */
export function renderTotalWatchTime(ctx) {
  const slide = document.createElement('section');
  slide.className = 'slide slide--total-watch-time';

  const heading = document.createElement('h3');
  heading.className = 'slide__heading';
  heading.textContent = 'Total watch time';

  const value = document.createElement('p');
  value.className = 'slide__value';
  value.textContent = formatDuration(ctx.stats.totalWatchTimeSeconds);

  slide.append(heading, value);
  return slide;
}
