/**
 * Tiny DOM helpers shared by the story cards.
 *
 * Everything is built with `textContent`, never `innerHTML`: video titles and channel names come
 * from the user's history file, so they must never be able to inject markup.
 */

/**
 * Creates an element with an optional class name and text.
 *
 * @param {string} tag
 * @param {string | null} [className]
 * @param {string | number | null} [text]
 * @returns {HTMLElement}
 */
export function el(tag, className, text) {
  const node = document.createElement(tag);

  if (className) {
    node.className = className;
  }

  if (text !== undefined && text !== null) {
    node.textContent = String(text);
  }

  return node;
}

/**
 * Marks an element for the staggered entrance animation. `step` decides its delay, so cards read
 * top to bottom like the reference flow.
 *
 * @template {HTMLElement} T
 * @param {T} node
 * @param {number} [step]
 * @returns {T}
 */
export function rise(node, step = 0) {
  node.classList.add('rise');
  node.style.setProperty('--d', String(step));
  return node;
}

/** Human-friendly duration for totals: "3.4 days", "127 hours", "42 minutes". */
export function humanDuration(totalSeconds) {
  const seconds = Number.isFinite(totalSeconds) ? Math.max(0, totalSeconds) : 0;
  const hours = seconds / 3600;

  if (hours >= 24) {
    const days = hours / 24;
    return `${days >= 10 ? Math.round(days) : days.toFixed(1)} days`;
  }

  if (hours >= 1) {
    return `${hours >= 10 ? Math.round(hours) : hours.toFixed(1)} hours`;
  }

  return `${Math.max(1, Math.round(seconds / 60))} minutes`;
}

/** Width share (0-100, integer) of `part` inside `total`. */
export function share(part, total) {
  return total > 0 ? Math.round((part / total) * 100) : 0;
}
