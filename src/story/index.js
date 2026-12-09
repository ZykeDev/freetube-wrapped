/**
 * Story engine: the recap as a vertical, auto-advancing story instead of a slide deck.
 *
 * Behaviour (deliberately close to Instagram stories, which is the format people already know):
 * - A segmented progress bar at the top; the active segment fills over the card's duration, then
 *   the story advances on its own.
 * - Tap the right side to skip ahead, the left 30% to go back, swipe either way, or use the arrow
 *   keys / space bar.
 * - Hold anywhere for 300 ms to pause; release to resume. Hiding the tab pauses too.
 * - Each card is revealed with a circular wipe from an alternating corner, and its content rises
 *   in with a short stagger.
 * - `#s3` deep links open a specific card and the URL tracks the current card.
 *
 * The engine knows nothing about FreeTube stats: cards are plain `{ key, duration, render }`
 * descriptors, which keeps content and navigation separate.
 */

import { PALETTES } from './palettes.js';
import { el } from './dom.js';

const HOLD_MS = 300;
const SWIPE_PX = 40;
const TAP_SLOP_PX = 12;
const LEFT_ZONE = 0.3;
const WIPE_MS = 750;
const DEFAULT_DURATION = 6500;

/** Wipe origins, cycled so consecutive cards never open from the same corner. */
const CORNERS = [
  ['100%', '0%'],
  ['0%', '100%'],
  ['100%', '100%'],
  ['0%', '0%'],
];

/**
 * @param {Object} options
 * @param {HTMLElement} options.mount Where the story shell is rendered.
 * @param {Array<{ key: string, duration?: number, render: (ctx: unknown) => HTMLElement }>} options.cards
 * @param {unknown} options.ctx Data passed to every card's `render`.
 * @param {(index: number) => void} [options.onChange]
 * @param {() => void} [options.onExit]
 */
export function createStory({ mount, cards, ctx, onChange, onExit }) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let index = readHashIndex();
  let elapsed = 0;
  let startedAt = 0;
  let rafId = 0;
  let paused = false;
  let held = false;
  let holdTimer = 0;
  let pointer = null;
  let cornerIndex = 0;
  let currentSlide = null;
  let currentCtx = ctx;
  let removed = false;

  const { root, stage, segments } = buildShell();

  root.addEventListener('pointerdown', handlePointerDown);
  stage.addEventListener('click', handleActionClick);
  window.addEventListener('pointerup', handlePointerUp);
  window.addEventListener('pointercancel', handlePointerCancel);
  window.addEventListener('keydown', handleKeyDown);
  document.addEventListener('visibilitychange', handleVisibilityChange);

  mount.replaceChildren(root);
  paintProgress();
  applyPalette();
  renderSlide(false);
  startTimer();

  function readHashIndex() {
    const match = /^#s(\d+)$/.exec(window.location.hash);
    const requested = match ? Number.parseInt(match[1], 10) - 1 : 0;

    return clamp(requested);
  }

  function clamp(value) {
    return Math.max(0, Math.min(value, cards.length - 1));
  }

  function currentCard() {
    return cards[index];
  }

  function duration() {
    const value = currentCard().duration;

    return typeof value === 'number' && value > 0 ? value : 0;
  }

  function buildShell() {
    const root = el('div', 'story');
    root.setAttribute('role', 'region');
    root.setAttribute('aria-roledescription', 'story');
    root.setAttribute('aria-live', 'polite');

    const backdrop = el('div', 'story__bg');
    backdrop.setAttribute('aria-hidden', 'true');
    backdrop.append(el('span', 'story__disc story__disc--a'), el('span', 'story__disc story__disc--b'));

    const progress = el('div', 'story__progress');
    progress.setAttribute('aria-hidden', 'true');

    const segments = cards.map(() => {
      const segment = el('span', 'story__seg');
      segment.append(el('i'));
      progress.append(segment);

      return segment.firstElementChild;
    });

    const chrome = el('div', 'story__chrome');
    chrome.setAttribute('aria-hidden', 'true');

    const brand = el('span', 'story__brand');
    brand.append('FreeTube Wrapped ', el('b', null, String(currentCtx.year)));
    chrome.append(brand);

    const stage = el('div', 'story__stage');
    const hint = el('p', 'story__hint', 'Tap to skip · Hold to pause');
    hint.setAttribute('aria-hidden', 'true');

    root.append(backdrop, progress, chrome, stage, hint);

    return { root, stage, segments };
  }

  /* ---------- progress + palette ---------- */

  function paintProgress() {
    segments.forEach((segment, i) => {
      segment.style.transform = i < index ? 'scaleX(1)' : 'scaleX(0)';
    });

    root.setAttribute('aria-label', `Slide ${index + 1} of ${cards.length}: ${currentCard().key}`);
  }

  function applyPalette() {
    const palette = PALETTES[index % PALETTES.length];

    root.style.setProperty('--bg', palette.bg);
    root.style.setProperty('--fg', palette.fg);
    root.style.setProperty('--accent', palette.accent);
    root.style.setProperty('--accent-2', palette.accent2);
  }

  /* ---------- timing ---------- */

  function stopTimer() {
    if (rafId) {
      cancelAnimationFrame(rafId);
    }

    rafId = 0;
  }

  function startTimer() {
    stopTimer();

    if (paused || duration() === 0) {
      if (duration() === 0) {
        segments[index].style.transform = 'scaleX(1)';
      }

      return;
    }

    startedAt = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  function tick(now) {
    const total = duration();

    if (!total) {
      return;
    }

    const value = Math.min(1, (elapsed + (now - startedAt)) / total);
    segments[index].style.transform = `scaleX(${value})`;

    if (value >= 1) {
      rafId = 0;
      advance();
      return;
    }

    rafId = requestAnimationFrame(tick);
  }

  function pause() {
    if (paused || duration() === 0) {
      return;
    }

    paused = true;
    elapsed += performance.now() - startedAt;
    startedAt = 0;
    stopTimer();
    root.classList.add('is-paused');
  }

  function resume() {
    if (!paused) {
      return;
    }

    paused = false;
    root.classList.remove('is-paused');
    startTimer();
  }

  /* ---------- navigation ---------- */

  function advance() {
    if (index >= cards.length - 1) {
      stopTimer();
      segments[index].style.transform = 'scaleX(1)';
      return;
    }

    goTo(index + 1);
  }

  function goTo(next, { user = false } = {}) {
    const target = clamp(next);

    if (target === index && currentSlide) {
      return;
    }

    index = target;
    elapsed = 0;
    startedAt = 0;
    paused = false;
    root.classList.remove('is-paused');
    stopTimer();

    paintProgress();
    applyPalette();
    renderSlide(true);
    startTimer();

    if (user) {
      history.replaceState(null, '', `#s${index + 1}`);
    }

    onChange?.(index);
  }

  function next() {
    if (index >= cards.length - 1) {
      return;
    }

    goTo(index + 1, { user: true });
  }

  function prev() {
    if (index <= 0) {
      restartCurrent();
      return;
    }

    goTo(index - 1, { user: true });
  }

  function restartCurrent() {
    elapsed = 0;
    paused = false;
    root.classList.remove('is-paused');
    paintProgress();
    startTimer();
  }

  function restart() {
    index = 0;
    elapsed = 0;
    paused = false;
    root.classList.remove('is-paused');
    stopTimer();
    paintProgress();
    applyPalette();
    renderSlide(true);
    startTimer();
    history.replaceState(null, '', '#s1');
    onChange?.(0);
  }

  function renderSlide(animate) {
    const card = currentCard();
    const slide = el('div', 'story__slide');
    slide.dataset.key = card.key;
    slide.append(card.render(currentCtx));

    const [wx, wy] = CORNERS[cornerIndex % CORNERS.length];
    cornerIndex += 1;
    slide.style.setProperty('--wx', wx);
    slide.style.setProperty('--wy', wy);

    if (animate && !reduceMotion.matches) {
      slide.classList.add('is-entering');
    }

    const previous = currentSlide;
    stage.append(slide);
    currentSlide = slide;

    if (previous) {
      previous.classList.add('is-leaving');
      // Fade the outgoing slide quickly so its text doesn't show through the entering wipe.
      window.setTimeout(() => previous.remove(), animate ? WIPE_MS : 0);
    }
  }

  /* ---------- input ---------- */

  function isInteractive(target) {
    return target instanceof Element && Boolean(target.closest('a, button, input, label, iframe'));
  }

  function handlePointerDown(event) {
    if (event.button > 0 || isInteractive(event.target)) {
      return;
    }

    pointer = { x: event.clientX, y: event.clientY, at: performance.now() };
    held = false;
    window.clearTimeout(holdTimer);
    holdTimer = window.setTimeout(() => {
      held = true;
      pause();
    }, HOLD_MS);
  }

  function handlePointerUp(event) {
    window.clearTimeout(holdTimer);

    const start = pointer;
    pointer = null;

    if (!start) {
      return;
    }

    root.classList.add('is-started');

    if (held) {
      held = false;
      resume();
      return;
    }

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;

    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) {
        next();
      } else {
        prev();
      }

      return;
    }

    const durationMs = performance.now() - start.at;

    if (durationMs < 600 && Math.abs(dx) < TAP_SLOP_PX && Math.abs(dy) < TAP_SLOP_PX) {
      const rect = root.getBoundingClientRect();
      const ratio = (event.clientX - rect.left) / Math.max(rect.width, 1);

      if (ratio < LEFT_ZONE) {
        prev();
      } else {
        next();
      }
    }
  }

  function handlePointerCancel() {
    window.clearTimeout(holdTimer);
    pointer = null;

    if (held) {
      held = false;
      resume();
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowRight' || event.key === ' ') {
      event.preventDefault();
      next();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      prev();
    }
  }

  function handleVisibilityChange() {
    if (document.hidden) {
      pause();
    } else {
      resume();
    }
  }

  function handleActionClick(event) {
    if (!(event.target instanceof Element)) {
      return;
    }

    const action = event.target.closest('[data-story-action]');

    if (!action) {
      return;
    }

    const name = action.getAttribute('data-story-action');

    if (name === 'replay') {
      restart();
    } else if (name === 'exit') {
      onExit?.();
    }
  }

  function destroy() {
    if (removed) {
      return;
    }

    removed = true;
    stopTimer();
    window.clearTimeout(holdTimer);
    root.removeEventListener('pointerdown', handlePointerDown);
    stage.removeEventListener('click', handleActionClick);
    window.removeEventListener('pointerup', handlePointerUp);
    window.removeEventListener('pointercancel', handlePointerCancel);
    window.removeEventListener('keydown', handleKeyDown);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    root.remove();
  }

  return {
    next,
    prev,
    goTo,
    restart,
    getIndex: () => index,
    getCount: () => cards.length,
    getRoot: () => root,
    pause,
    resume,
    destroy,
  };
}
