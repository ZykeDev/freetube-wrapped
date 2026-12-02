/**
 * Slide: intro — what this recap is about.
 */
export function renderIntro(ctx) {
  const slide = document.createElement('section');
  slide.className = 'slide slide--intro';

  const eyebrow = document.createElement('p');
  eyebrow.className = 'slide__eyebrow';
  eyebrow.textContent = 'FreeTube Wrapped';

  const heading = document.createElement('h3');
  heading.className = 'slide__heading';
  heading.textContent = `Your ${ctx.year} in watching`;

  const lede = document.createElement('p');
  lede.className = 'slide__lede';
  lede.textContent = 'A recap built from your own FreeTube history — entirely in your browser.';

  const note = document.createElement('p');
  note.className = 'slide__note';
  note.textContent = 'No accounts, no uploads, no telemetry.';

  slide.append(eyebrow, heading, lede, note);
  return slide;
}
