/**
 * The internal representation of a single watched-video history entry, and the small pure
 * helpers around it (normalization + the recap-year window).
 */

/**
 * @typedef {Object} HistoryEntry
 * @property {string} videoId YouTube's stable video identifier.
 * @property {string} title Video title at the time of the watch.
 * @property {string} author Channel name.
 * @property {string} authorId Channel identifier.
 * @property {number} published Publish time in epoch milliseconds.
 * @property {string} description Video description.
 * @property {number} viewCount View count at the time of the watch.
 * @property {number} lengthSeconds Video length in seconds.
 * @property {number} watchProgress Watch progress in seconds.
 * @property {number} timeWatched Watch timestamp in epoch milliseconds.
 * @property {boolean} isLive Whether the watch was of a live stream.
 * @property {string|null} type Entry type, e.g. 'video'.
 */

function toNumber(value, fallback = 0) {
  const num = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(num) ? num : fallback;
}

/**
 * Normalizes a raw history entry from a FreeTube export into the internal shape.
 *
 * @param {Record<string, unknown>} raw
 * @returns {HistoryEntry | null}
 */
export function normalizeHistoryEntry(raw) {
  if (!raw || typeof raw !== 'object') {
    return null;
  }

  const videoId = typeof raw.videoId === 'string' ? raw.videoId : '';

  if (!videoId) {
    // Entries without a video identifier are not watches we can recap.
    return null;
  }

  return {
    videoId,
    title: typeof raw.title === 'string' ? raw.title : '',
    author: typeof raw.author === 'string' ? raw.author : '',
    authorId: typeof raw.authorId === 'string' ? raw.authorId : '',
    published: toNumber(raw.published),
    description: typeof raw.description === 'string' ? raw.description : '',
    viewCount: toNumber(raw.viewCount),
    lengthSeconds: toNumber(raw.lengthSeconds),
    watchProgress: toNumber(raw.watchProgress),
    timeWatched: toNumber(raw.timeWatched),
    isLive: raw.isLive === true,
    type: typeof raw.type === 'string' ? raw.type : null,
  };
}

/**
 * Normalizes raw entries into the internal shape, dropping the unusable ones.
 *
 * @param {Array<Record<string, unknown>>} rawEntries
 * @returns {HistoryEntry[]}
 */
export function normalizeHistoryEntries(rawEntries) {
  const entries = [];

  for (const raw of rawEntries) {
    const entry = normalizeHistoryEntry(raw);

    if (entry) {
      entries.push(entry);
    }
  }

  return entries;
}

/**
 * Keeps only the entries watched inside the given calendar year (UTC-based window).
 *
 * @param {HistoryEntry[]} entries
 * @param {number} year
 * @returns {HistoryEntry[]}
 */
export function filterHistoryToYear(entries, year) {
  const start = Date.UTC(year, 0, 1);
  const end = Date.UTC(year + 1, 0, 1);

  return entries.filter((entry) => entry.timeWatched >= start && entry.timeWatched < end);
}
