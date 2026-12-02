/**
 * App bootstrap.
 *
 * Deliberately tiny for now: it only proves that the static bundle is served correctly from
 * whatever path GitHub Pages hands us (`/freetube-wrapped/` in production, `/` locally).
 */

const VERSION = '0.0.0';

const status = document.querySelector('[data-status]');

if (status) {
  // Directory the page was served from, so a wrong `base` is visible at a glance.
  const servedFrom = window.location.pathname.replace(/[^/]*$/, '');

  status.textContent = `Hello, world — v${VERSION}, served from ${servedFrom}`;
  status.dataset.state = 'ready';
}
