/**
 * Slide: monthly watch histogram for the recap year.
 */
export function renderMonths(ctx) {
  const slide = document.createElement('section');
  slide.className = 'slide slide--months';

  const heading = document.createElement('h3');
  heading.className = 'slide__heading';
  heading.textContent = 'Watch activity';

  const bars = document.createElement('div');
  bars.className = 'slide__bars slide__bars--vertical';

  let maxCount = 0;
  for (const bucket of ctx.stats.watchedPerMonth) {
    maxCount = Math.max(maxCount, bucket.count);
  }

  for (const bucket of ctx.stats.watchedPerMonth) {
    const column = document.createElement('div');
    column.className = 'slide__bar-column';

    const bar = document.createElement('div');
    bar.className = 'slide__bar';
    bar.style.height = `${bucket.count > 0 ? Math.max(2, (bucket.count / Math.max(maxCount, 1)) * 100) : 0}%`;

    const label = document.createElement('span');
    label.className = 'slide__bar-label';
    label.textContent = bucket.label;

    column.append(bar, label);
    bars.appendChild(column);
  }

  slide.append(heading, bars);
  return slide;
}
