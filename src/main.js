/**
 * App bootstrap.
 *
 * Wires the theme and the history-ingestion screen. The rest of the pipeline (parse, analyze,
 * slides) plugs in here as later phases land.
 */

import { initTheme } from './theme.js';
import { initUpload } from './ui/upload.js';
import { formatBytes } from './ui/formatters.js';

const status = document.querySelector('[data-status]');

initTheme();

initUpload({
  onFileAccepted: (file, info) => {
    const size = formatBytes(file.size);
    const message =
      info.source === 'restore'
        ? `${file.name} restored from browser cache (${size}) — ready for parsing (format: ${info.format}).`
        : `${file.name} accepted (${size}) — caching for this browser (format: ${info.format}).`;

    status.textContent = message;
    status.dataset.state = 'ready';
  },
  onError: (message) => {
    status.textContent = message;
    status.dataset.state = 'error';
  },
});
