/**
 * App bootstrap.
 *
 * Wires the theme, the history-ingestion screen, and the recap deck. The rest of the pipeline
 * (parse, analyze, slides) plugs in here as later phases land.
 */

import { initTheme } from './theme.js';
import { initUpload } from './ui/upload.js';
import { formatBytes } from './ui/formatters.js';
import { parseJsonLines } from './parse/jsonl.js';
import { normalizeHistoryEntries, filterHistoryToYear } from './model/history.js';
import { computeStats } from './analyze/stats.js';
import { createDeck } from './deck/index.js';
import { createSlides } from './slides/index.js';

const status = document.querySelector('[data-status]');
const deckMount = document.querySelector('[data-deck]');
const deckNavWrap = document.querySelector('[data-deck-nav-wrap]');

const RECAP_YEAR = 2026;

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

initTheme();

initUpload({
  onFileAccepted: async (file, info) => {
    const size = formatBytes(file.size);
    const message =
      info.source === 'restore'
        ? `${file.name} restored from browser cache (${size}) — ready for parsing (format: ${info.format}).`
        : `${file.name} accepted (${size}) — caching for this browser (format: ${info.format}).`;

    status.textContent = message;
    status.dataset.state = 'ready';

    const text = await file.text();
    const rawEntries = parseJsonLines(text);
    const entries = normalizeHistoryEntries(rawEntries);
    const yearEntries = filterHistoryToYear(entries, RECAP_YEAR);
    const stats = computeStats(yearEntries);

    status.textContent = `${file.name}: ${yearEntries.length} watched videos in ${RECAP_YEAR}.`;

    renderDeck({ entries: yearEntries, stats, year: RECAP_YEAR });
  },
  onError: (message) => {
    status.textContent = message;
    status.dataset.state = 'error';
  },
});
