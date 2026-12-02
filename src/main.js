/**
 * App bootstrap.
 *
 * Wires the theme and the history-ingestion screen. The rest of the pipeline (parse, analyze,
 * slides) plugs in here as later phases land.
 */

import { initTheme } from './theme.js';
import { initUpload } from './ui/upload.js';
import { formatBytes } from './ui/formatters.js';
import { parseJsonLines } from './parse/jsonl.js';
import { normalizeHistoryEntries, filterHistoryToYear } from './model/history.js';

const status = document.querySelector('[data-status]');

const RECAP_YEAR = 2026;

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

    status.textContent = `${file.name}: ${yearEntries.length} watched videos in ${RECAP_YEAR}.`;
  },
  onError: (message) => {
    status.textContent = message;
    status.dataset.state = 'error';
  },
});
