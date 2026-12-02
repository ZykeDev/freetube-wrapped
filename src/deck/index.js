/**
 * Minimal slide deck: renders the current slide, navigates between them.
 *
 * Phase 3 scope so far: instant slide swaps (no transitions yet), next/prev + keyboard
 * navigation. Slide transitions/animations land in a later polish phase.
 */

export function createDeck({ mount, slides, ctx, onChange }) {
  let index = 0;

  function render() {
    const slide = slides[Math.min(index, slides.length - 1)];
    mount.replaceChildren(slide.render(ctx));
  }

  function goTo(nextIndex) {
    const maxIndex = slides.length - 1;
    const clamped = Math.max(0, Math.min(nextIndex, maxIndex));

    if (clamped === index) {
      return;
    }

    index = clamped;
    render();
    onChange?.(index);
  }

  function next() {
    return goTo(index + 1);
  }

  function prev() {
    return goTo(index - 1);
  }

  function update(newCtx) {
    ctx = newCtx;
    render();
  }

  function getIndex() {
    return index;
  }

  function getCount() {
    return slides.length;
  }

  function destroy() {
    window.removeEventListener('keydown', handleKeyDown);
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      next();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      prev();
    }
  }

  window.addEventListener('keydown', handleKeyDown);
  render();

  return { mount, next, prev, goTo, getIndex, getCount, update, destroy };
}
