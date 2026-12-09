/**
 * App bootstrap.
 *
 * Wires the theme, the history-ingestion screen, and the story recap. The pipeline is unchanged
 * from the rest of the project: parse → normalize → filter the recap year → aggregate → present.
 */

import { initTheme } from './theme.js';
import { initUpload } from './ui/upload.js';
import { parseJsonLines } from './parse/jsonl.js';
import { normalizeHistoryEntries, filterHistoryToYear } from './model/history.js';
import { computeStats } from './analyze/stats.js';
import { createStory } from './story/index.js';
import { buildCards } from './story/cards/index.js';

const storyMount = document.querySelector('[data-story]');
const uploadSection = document.querySelector('[data-upload-section]');
const analyzingSection = document.querySelector('[data-analyzing-section]');
const siteHeader = document.querySelector('.site-header');
const siteFooter = document.querySelector('.site-footer');

const RECAP_YEAR = 2026;
const ANALYZE_MIN_MS = 3000;

let story = null;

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

function showStory(ctx) {
  const cards = buildCards(ctx);

  story = createStory({
    mount: storyMount,
    cards,
    ctx,
    onExit: closeStory,
  });

  storyMount.hidden = false;
  siteHeader.hidden = true;
  siteFooter.hidden = true;
  document.body.classList.add('is-story');
}

function closeStory() {
  story?.destroy();
  story = null;
  storyMount.replaceChildren();
  storyMount.hidden = true;
  siteHeader.hidden = false;
  siteFooter.hidden = false;
  document.body.classList.remove('is-story');
  uploadSection.hidden = false;
  history.replaceState(null, '', window.location.pathname + window.location.search);
}

// Init dark/light themes
initTheme();

initUpload({
  onFileAccepted: async (file) => {
    // Step 2: hide the upload form, show the analyzing state, and keep the story hidden until the
    // cards are actually ready.
    uploadSection.hidden = true;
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
      showStory({ entries: yearEntries, stats, year: RECAP_YEAR });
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
