/**
 * Slide: most watched video of the recap year.
 */
export function renderMostRewatched(ctx) {
  const slide = document.createElement('section');
  slide.className = 'slide slide--most-rewatched';

  const heading = document.createElement('h3');
  heading.className = 'slide__heading';
  heading.textContent = 'Most watched';

  const lede = document.createElement('p');
  lede.className = 'slide__lede';

  const video = ctx.stats.mostRewatchedVideo;

  if (video && video.count > 0) {
    lede.textContent = `"${video.title ?? video.videoId}" — ${video.count} ${
      video.count === 1 ? 'time' : 'times'
    } watched.`;
  } else {
    lede.textContent = 'No watches found for this year.';
  }

  slide.append(heading, lede);
  return slide;
}
