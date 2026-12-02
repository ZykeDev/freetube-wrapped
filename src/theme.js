/**
 * Theme handling.
 *
 * FreeTube's default look is dark, so the page starts dark and only leaves it when the user
 * asks. The chosen theme is stored next to nothing else — one key, no history data.
 */

const STORAGE_KEY = 'ftw-theme';
const DARK = 'dark';
const LIGHT = 'light';

function getStoredTheme() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === DARK || stored === LIGHT ? stored : null;
  } catch {
    return null;
  }
}

function applyTheme(theme, toggle) {
  document.documentElement.dataset.theme = theme;

  if (!toggle) {
    return;
  }

  const next = theme === DARK ? LIGHT : DARK;
  toggle.setAttribute('aria-label', `Switch to ${next} theme`);
}

export function initTheme() {
  const toggle = document.querySelector('[data-theme-toggle]');
  const stored = getStoredTheme();
  let theme = stored ?? document.documentElement.dataset.theme ?? DARK;

  applyTheme(theme, toggle);

  toggle?.addEventListener('click', () => {
    theme = theme === DARK ? LIGHT : DARK;
    applyTheme(theme, toggle);

    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Private mode or blocked storage: keep the in-memory choice for this page.
    }
  });
}
