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

    const link = document.createElement('a');
    link.className = 'slide__embed-link';
    link.href = `https://www.youtube.com/watch?v=${encodeURIComponent(first.videoId)}`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';

    const thumbnail = document.createElement('img');
    thumbnail.className = 'slide__embed';
    thumbnail.src = `https://i.ytimg.com/vi/${encodeURIComponent(first.videoId)}/hqdefault.jpg`;
    thumbnail.alt = `Thumbnail: ${first.title ?? first.videoId}`;
    thumbnail.loading = 'lazy';

    link.appendChild(thumbnail);

    const embed = document.createElement('div');
    embed.className = 'slide__embed-frame';

    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(first.videoId)}`;
    iframe.title = `Video: ${first.title ?? first.videoId}`;
    iframe.loading = 'lazy';
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    iframe.allowFullscreen = true;

    embed.appendChild(iframe);
    slide.append(heading, lede, embed, link);
  } else {
    slide.append(heading, lede);
  }

  return slide;
}
