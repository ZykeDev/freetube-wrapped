/**
 * App bootstrap.
 *
 * Wires the theme, the history-ingestion screen, and the recap deck. The rest of the pipeline
 * (parse, analyze, slides) plugs in here as later phases land.
 */

import { initTheme } from './theme.js';
import { initUpload } from './ui/upload.js';
import { parseJsonLines } from './parse/jsonl.js';
import { normalizeHistoryEntries, filterHistoryToYear } from './model/history.js';
import { computeStats } from './analyze/stats.js';
import { createDeck } from './deck/index.js';
import { createSlides } from './slides/index.js';

const deckMount = document.querySelector('[data-deck]');
const deckNavWrap = document.querySelector('[data-deck-nav-wrap]');
const uploadSection = document.querySelector('[data-upload-section]');
const analyzingSection = document.querySelector('[data-analyzing-section]');

const RECAP_YEAR = 2026;
const ANALYZE_MIN_MS = 3000;

let deck = null;

function setDeckCounter(index) {
  const counter = document.querySelector('[data-deck-counter]');

  if (counter && deck) {
    counter.textContent = `${index + 1} / ${deck.getCount()}`;
  }
}

function wireDeckNavigation() {
  const prevButton = document.querySelector('[data-deck-nav="prev"]');
  const nextButton = document.querySelector('[data-deck-nav="next"]');

  prevButton?.addEventListener('click', () => deck?.prev());
  nextButton?.addEventListener('click', () => deck?.next());
}

function renderDeck(ctx) {
  if (!deck) {
    deck = createDeck({ mount: deckMount, slides: createSlides(), ctx, onChange: setDeckCounter });
    deckNavWrap.hidden = false;
    wireDeckNavigation();
    return;
  }

  deck.update(ctx);
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Resolve once the browser has had a chance to paint the current DOM state. */
function afterPaint() {
  return new Promise((resolve) => {
    let settled = false;
    const done = () => {
      if (!settled) {
        settled = true;
        resolve();
      }
    };

    // rAF is throttled in background tabs, so fall back to a short timeout instead of hanging.
    requestAnimationFrame(() => requestAnimationFrame(done));
    setTimeout(done, 100);
  });
}

// Init dark/light themes
initTheme();

initUpload({
  onFileAccepted: async (file) => {
    // Enter step 2: hide the upload form, show the analyzing state, and keep the deck nav hidden
    // until the slides are actually ready.
    uploadSection.hidden = true;
    deckNavWrap.hidden = true;
    analyzingSection.hidden = false;

    // Let the analyzing state paint before the (potentially blocking) parse + analysis work.
    await afterPaint();
    const analyzeStartedAt = performance.now();

    try {
      const text = await file.text();
      const rawEntries = parseJsonLines(text);
      const entries = normalizeHistoryEntries(rawEntries);
      const yearEntries = filterHistoryToYear(entries, RECAP_YEAR);
      const stats = computeStats(yearEntries);

      const elapsed = performance.now() - analyzeStartedAt;

      if (elapsed < ANALYZE_MIN_MS) {
        await wait(ANALYZE_MIN_MS - elapsed);
      }

      analyzingSection.hidden = true;
      renderDeck({ entries: yearEntries, stats, year: RECAP_YEAR });
    } catch (error) {
      // Never leave the user stuck on the spinner if the file turns out to be unreadable.
      analyzingSection.hidden = true;
      uploadSection.hidden = false;
      console.error('Failed to analyze history:', error);
    }
  },
  onError: (message) => {
    console.log(message);
  },
});
