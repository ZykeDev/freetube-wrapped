/**
 * Slide: top channels watched in the recap year.
 */

export function renderTopChannels(ctx) {
  const slide = document.createElement('section');
  slide.className = 'slide slide--top-channels';

  const heading = document.createElement('h3');
  heading.className = 'slide__heading';
  heading.textContent = 'Top channels';

  const list = document.createElement('ol');
  list.className = 'slide__list';

  for (const [position, channel] of ctx.stats.topChannels.entries()) {
    const item = document.createElement('li');
    item.className = 'slide__list-item';

    const avatar = document.createElement('span');
    avatar.className = 'slide__avatar';
    avatar.textContent = channelInitials(channel.author);

    const rank = document.createElement('span');
    rank.className = 'slide__rank';
    rank.textContent = String(position + 1);

    const name = document.createElement('span');
    name.className = 'slide__channel';
    name.textContent = channel.author;

    const count = document.createElement('span');
    count.className = 'slide__count';
    count.textContent = channel.count === 1 ? '1 video watched' : `${channel.count} videos watched`;

    item.append(avatar, rank, name, count);
    list.appendChild(item);
  }

  slide.append(heading, list);
  return slide;
}

function channelInitials(name) {
  const words = (name ?? '').trim().split(/\s+/).filter(Boolean);
  const first = words[0]?.[0] ?? '?';
  const second = words[1]?.[0] ?? '';
  return `${first}${second}`.toUpperCase();
}
