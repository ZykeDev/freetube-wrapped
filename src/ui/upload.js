/**
 * History file ingestion: drag-and-drop + file picker for FreeTube history exports.
 *
 * Phase 1 scope of the ingestion step. FreeTube history exports have shown up as SQLite
 * databases and as JSON/JSON-lines history files, so this module accepts the `.db` files we
 * know from the FreeTube export flow and sniffs the payload to pick the format. It keeps
 * accepted files in the browser Cache API (so a page reload doesn't lose them), and reports
 * human-readable outcomes. The actual readers/normalizers arrive in later phases; tools like
 * sql.js can be integrated then.
 */

import { formatBytes } from './formatters.js';

const SQLITE_MAGIC = new Uint8Array([
  0x53, 0x51, 0x4c, 0x69, 0x74, 0x65, 0x20, 0x66, 0x6f, 0x72, 0x6d, 0x61, 0x74, 0x20, 0x33, 0x00,
]);

const ACCEPTED_EXTENSION = '.db';
const CACHE_NAME = 'freetube-wrapped';
const CACHE_KEY = 'history/freetube-history';
const GENERIC_HISTORY_NAME = 'history.db';
const HISTORY_CONTENT_TYPE = 'application/x-freetube-history';
const FORMAT_SQLITE = 'sqlite';
const FORMAT_JSON = 'json';

function openCache() {
  if (typeof caches === 'undefined') {
    // Non-secure contexts (plain HTTP host) have no Cache API; stay in-memory only.
    return Promise.resolve(null);
  }

  return caches.open(CACHE_NAME).catch(() => null);
}

export async function storeHistoryFile(file) {
  const cache = await openCache();

  if (!cache) {
    return false;
  }

  try {
    await cache.put(
      new Request(CACHE_KEY, { method: 'GET' }),
      new Response(file, {
        headers: {
          'Content-Type': HISTORY_CONTENT_TYPE,
          'Content-Disposition': `attachment; filename="${file.name}"`,
        },
      }),
    );

    return true;
  } catch {
    // Cache API can be unavailable (private mode, quota exceeded); the file still counts as loaded.
    return false;
  }
}

function fileNameFromContentDisposition(disposition) {
  const utf8 = /filename\*=UTF-8''([^;]+)/i.exec(disposition ?? '');
  if (utf8) {
    return decodeURIComponent(utf8[1]);
  }

  const plain = /filename="?([^";]+)"?/i.exec(disposition ?? '');
  return plain?.[1] || null;
}

export async function readStoredHistoryFile() {
  const cache = await openCache();

  if (!cache) {
    return null;
  }

  try {
    const response = await cache.match(CACHE_KEY);

    if (!response) {
      return null;
    }

    const blob = await response.blob();
    const fileName =
      fileNameFromContentDisposition(response.headers.get('Content-Disposition')) ?? GENERIC_HISTORY_NAME;

    return new File([blob], fileName, { type: HISTORY_CONTENT_TYPE });
  } catch {
    return null;
  }
}

async function hasSqliteHeader(file) {
  const headerBytes = new Uint8Array(await file.slice(0, SQLITE_MAGIC.length).arrayBuffer());

  const hasMagic =
    headerBytes.length === SQLITE_MAGIC.length &&
    headerBytes.every((byte, index) => byte === SQLITE_MAGIC[index]);

  return hasMagic;
}

async function sniffHistoryFormat(file) {
  if (await hasSqliteHeader(file)) {
    return FORMAT_SQLITE;
  }

  // History files written as JSON (a single JSON value or JSON lines) start with `{` or `[`.
  const firstByte = new Uint8Array(await file.slice(0, 1).arrayBuffer())[0];
  const firstChar = firstByte ?? 0;

  if (firstChar === 0x7b || firstChar === 0x5b) {
    return FORMAT_JSON;
  }

  return null;
}

function isAcceptedHistoryFileName(name) {
  return name.toLowerCase().endsWith(ACCEPTED_EXTENSION);
}

export function initUpload({ onFileAccepted, onError }) {
  const input = document.querySelector('[data-file-input]');
  const dropzone = document.querySelector('[data-dropzone]');
  const meta = document.querySelector('[data-upload-meta]');

  function renderFileMeta(file) {
    if (!meta) {
      return;
    }

    meta.hidden = false;
    meta.textContent = `${file.name} · ${formatBytes(file.size)}`;
  }

  async function handleFile(file, source = 'user') {
    if (!isAcceptedHistoryFileName(file.name)) {
      onError?.(
        `"${file.name}" can't be loaded — FreeTube history exports are SQLite databases or JSON history files with a .db extension, and only those are accepted for now.`,
      );
      return;
    }

    const format = await sniffHistoryFormat(file);

    if (!format) {
      onError?.(`"${file.name}" doesn't look like a FreeTube history file — expected a SQLite database or JSON history export. Nothing was loaded.`);
      return;
    }

    const stored = source === 'user' ? await storeHistoryFile(file) : true;

    renderFileMeta(file);
    onFileAccepted?.(file, { source, stored, format });
  }

  function setDragOver(isOver) {
    dropzone?.classList.toggle('is-drag-over', isOver);
  }

  function handleDragOver(event) {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'copy';
    }
    setDragOver(true);
  }

  function handleDragEnter(event) {
    event.preventDefault();
    setDragOver(true);
  }

  function handleDragLeave(event) {
    const nextTarget = event.relatedTarget;
    if (nextTarget && dropzone?.contains(nextTarget)) {
      return;
    }
    setDragOver(false);
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragOver(false);

    const file = event.dataTransfer?.files?.[0];

    if (file) {
      void handleFile(file);
    }
  }

  function handleInputChange(event) {
    const file = event.target.files?.[0];
    // Reset so picking the same file again still fires a change event.
    event.target.value = '';
    if (file) {
      void handleFile(file);
    }
  }

  dropzone?.addEventListener('dragover', handleDragOver);
  dropzone?.addEventListener('dragenter', handleDragEnter);
  dropzone?.addEventListener('dragleave', handleDragLeave);
  dropzone?.addEventListener('drop', handleDrop);
  input?.addEventListener('change', handleInputChange);

  void readStoredHistoryFile().then((file) => {
    if (!file) {
      return;
    }

    void handleFile(file, 'restore');
  });
}
