/**
 * Slide: first watch of the recap year.
 */
export function renderFirstWatch(ctx) {
  const slide = document.createElement('section');
  slide.className = 'slide slide--first-watch';

  const heading = document.createElement('h3');
  heading.className = 'slide__heading';
  heading.textContent = 'First watch of the year';

  const lede = document.createElement('p');
  lede.className = 'slide__lede';

  const first = ctx.stats.firstWatch;

  if (first) {
    lede.textContent = `Your first watch this year was "${first.title ?? first.videoId}" on ${new Date(
      first.timeWatched,
    ).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}.`;
  } else {
    lede.textContent = 'No watches found for this year.';
  }

  slide.append(heading, lede);
  return slide;
}
