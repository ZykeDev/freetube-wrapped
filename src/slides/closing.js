/**
 * Slide: closing — the wrap-up.
 */
export function renderClosing(ctx) {
  const slide = document.createElement('section');
  slide.className = 'slide slide--closing';

  const heading = document.createElement('h3');
  heading.className = 'slide__heading';
  heading.textContent = "That's your wrap";

  const lede = document.createElement('p');
  lede.className = 'slide__lede';
  lede.textContent = `Thanks for watching ${ctx.year}.`;

  slide.append(heading, lede);
  return slide;
}
