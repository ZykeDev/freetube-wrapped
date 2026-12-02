/**
 * Slide: watch distribution across weekdays (horizontal histogram).
 */
export function renderWeekdaySplit(ctx) {
  const slide = document.createElement('section');
  slide.className = 'slide slide--weekday-split';

  const heading = document.createElement('h3');
  heading.className = 'slide__heading';
  heading.textContent = 'Your weekdays';

  const bars = document.createElement('div');
  bars.className = 'slide__bars slide__bars--horizontal';

  for (const bucket of ctx.stats.watchedByWeekday) {
    const row = document.createElement('div');
    row.className = 'slide__bar-row';

    const label = document.createElement('span');
    label.className = 'slide__bar-label';
    label.textContent = bucket.label;

    const track = document.createElement('div');
    track.className = 'slide__bar-track';

    const fill = document.createElement('div');
    fill.className = 'slide__bar-fill';
    fill.style.width = `${bucket.count > 0 ? Math.max(2, (bucket.count / Math.max(ctx.stats.watchedByWeekday.length, 1)) * 100) : 0}%`;

    const value = document.createElement('span');
    value.className = 'slide__bar-count';
    value.textContent = String(bucket.count);

    row.append(label, track, value);
    track.appendChild(fill);
    bars.appendChild(row);
  }

  slide.append(heading, bars);
  return slide;
}
