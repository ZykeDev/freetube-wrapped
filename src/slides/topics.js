/**
 * Slide: most guessed topics across the recap year.
 */
export function renderTopics(ctx) {
  const slide = document.createElement('section');
  slide.className = 'slide slide--topics';

  const heading = document.createElement('h3');
  heading.className = 'slide__heading';
  heading.textContent = 'Your topics';

  const list = document.createElement('ol');
  list.className = 'slide__list';

  for (const topic of ctx.stats.topics) {
    const item = document.createElement('li');
    item.className = 'slide__list-item';

    const name = document.createElement('span');
    name.className = 'slide__channel';
    name.textContent = topic.topic;

    const count = document.createElement('span');
    count.className = 'slide__count';
    count.textContent = topic.count === 1 ? '1 video' : `${topic.count} videos`;

    item.append(name, count);
    list.appendChild(item);
  }

  slide.append(heading, list);
  return slide;
}
