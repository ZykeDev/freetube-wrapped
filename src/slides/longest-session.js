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
    const start = new Date(session.start);
    const end = new Date(session.end);
    const formatDate = (date) =>
      date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    const sameDay = start.toDateString() === end.toDateString();

    lede.textContent = sameDay
      ? `On ${formatDate(start)}.`
      : `From ${formatDate(start)} to ${formatDate(end)}.`;
  }

  slide.append(heading, value, lede);
  return slide;
}
