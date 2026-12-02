/**
 * Minimal slide deck: renders the current slide, navigates between them.
 *
 * Phase 3 scope so far: instant slide swaps (no transitions yet), next/prev + keyboard
 * navigation, progress dots, swipe and wheel navigation, deep links. Slide transitions and
 * animations land in a later polish phase.
 */

const SWIPE_THRESHOLD_PX = 50;
const WHEEL_THRESHOLD = 100;

export function createDeck({ mount, slides, ctx, onChange }) {
  let index = readHashIndex();

  function readHashIndex() {
    const hash = window.location.hash.replace(/^#/, '');
    const match = /^slide\/(\d+)$/.exec(hash);

    if (!match) {
      return 0;
    }

    const slideNumber = Number.parseInt(match[1], 10);
    return Math.max(0, Math.min(slideNumber - 1, slides.length - 1));
  }

  function render() {
    const slide = slides[Math.min(index, slides.length - 1)];
    const slideElement = slide.render(ctx);
    slideElement.classList.add('deck__slide');
    mount.replaceChildren(buildDots(), slideElement);
  }

  function buildDots() {
    const dots = document.createElement('div');
    dots.className = 'deck__dots';
    dots.setAttribute('role', 'tablist');
    dots.setAttribute('aria-label', 'Slides');

    slides.forEach((slide, i) => {
      const dot = document.createElement('button');
      dot.className = 'deck__dot';
      dot.type = 'button';
      dot.dataset.slideIndex = String(i);
      dot.setAttribute('aria-label', `Go to slide ${i + 1}: ${slide.id}`);
      dot.addEventListener('click', () => goTo(i));

      if (i === index) {
        dot.classList.add('is-active');
      }

      dots.appendChild(dot);
    });

    return dots;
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
    window.location.hash = `slide/${index + 1}`;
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
    window.removeEventListener('hashchange', handleHashChange);
    mount.removeEventListener('wheel', handleWheel);
    mount.removeEventListener('touchstart', handleTouchStart);
    mount.removeEventListener('touchend', handleTouchEnd);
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

  function handleHashChange() {
    goTo(readHashIndex());
  }

  function handleWheel(event) {
    if (event.deltaY > WHEEL_THRESHOLD) {
      next();
    } else if (event.deltaY < -WHEEL_THRESHOLD) {
      prev();
    }
  }

  let touchStartX = 0;

  function handleTouchStart(event) {
    touchStartX = event.touches[0].clientX;
  }

  function handleTouchEnd(event) {
    const endX = event.changedTouches[0].clientX;
    const deltaX = endX - touchStartX;

    if (Math.abs(deltaX) > SWIPE_THRESHOLD_PX) {
      if (deltaX < 0) {
        next();
      } else {
        prev();
      }
    }
  }

  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('hashchange', handleHashChange);
  mount.addEventListener('wheel', handleWheel, { passive: false });
  mount.addEventListener('touchstart', handleTouchStart, { passive: true });
  mount.addEventListener('touchend', handleTouchEnd, { passive: true });
  render();

  return { mount, next, prev, goTo, getIndex, getCount, update, destroy };
}
