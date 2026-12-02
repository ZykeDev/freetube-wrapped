/**
 * Reader for FreeTube history exports stored as JSON lines.
 *
 * The user's real history file (`history.db` → `/mnt/4T/FreeTubeData/history.db`) turned out to
 * be JSON-lines despite the file extension, so this is the primary reader for the ingestion step.
 * Format detection (SQLite vs. JSON) lives with the upload validation for now; a SQLite reader
 * comes later if an actual SQLite export ever needs to flow through here.
 */

/**
 * Parses a JSON-lines history export into its raw entry objects. Empty and malformed lines are
 * skipped so a truncated tail does not discard the rest of the history.
 *
 * @param {string} text
 * @returns {Array<Record<string, unknown>>}
 */
export function parseJsonLines(text) {
  const entries = [];

  for (const line of text.split('\n')) {
    const trimmed = line.trim();

    if (!trimmed) {
      continue;
    }

    try {
      const parsed = JSON.parse(trimmed);

      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        entries.push(parsed);
      }
    } catch {
      // Skip malformed lines; the remaining history stays usable.
    }
  }

  return entries;
}
