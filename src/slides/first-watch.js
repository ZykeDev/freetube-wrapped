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

    const embed = document.createElement('div');
    embed.className = 'slide__embed';

    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube.com/embed/${first.videoId}`;
    iframe.title = `Video: ${first.title ?? first.videoId}`;
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    iframe.allowFullscreen = true;

    embed.appendChild(iframe);
    slide.append(heading, lede, embed);
  } else {
    slide.append(heading, lede);
  }

  return slide;
}
