import { formatDuration } from '../ui/formatters.js';

/**
 * Slide: longest watching session of the recap year.
 */
export function renderLongestSession(ctx) {
  const slide = document.createElement('section');
  slide.className = 'slide slide--longest-session';

  const heading = document.createElement('h3');
  heading.className = 'slide__heading';
  heading.textContent = 'Longest session';

  const value = document.createElement('p');
  value.className = 'slide__value';
  value.textContent = formatDuration(ctx.stats.longestSession?.watchSeconds ?? 0);

  const lede = document.createElement('p');
  lede.className = 'slide__lede';

  const session = ctx.stats.longestSession;

  if (session) {
    lede.textContent = `From ${new Date(session.start).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })} to ${new Date(
      session.end,
    ).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}.`;
  }

  slide.append(heading, value, lede);
  return slide;
}
