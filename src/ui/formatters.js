/**
 * Small formatting helpers shared across the UI modules.
 */

const BYTE_UNITS = ['B', 'KB', 'MB', 'GB'];
const NUMBER_FORMAT = new Intl.NumberFormat('en-US');

/** Rounds and formats an integer with thousands separators, e.g. 1234 → "1,234". */
export function formatNumber(value) {
  return NUMBER_FORMAT.format(Number.isFinite(value) ? Math.round(value) : 0);
}

/** Formats a date as "12 March", or "12 March 2025" when the year differs from `year`. */
export function formatDay(epochMs, year) {
  if (!epochMs) {
    return '';
  }

  const date = new Date(epochMs);
  const options =
    year && date.getUTCFullYear() !== year
      ? { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }
      : { month: 'long', day: 'numeric', timeZone: 'UTC' };

  return date.toLocaleDateString('en-US', options);
}

/** Formats a clock time as "23:40" (UTC, matching the stats buckets). */
export function formatClock(epochMs) {
  if (!epochMs) {
    return '';
  }

  return new Date(epochMs).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'UTC',
  });
}

/** Formats an hour-of-day bucket (0-23) as an American clock time, e.g. 14 → "2:00 PM". */
export function formatHour12(hour) {
  const h24 = Number.isFinite(hour) ? Math.floor(hour) : 0;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const hour12 = h24 % 12 === 0 ? 12 : h24 % 12;

  return `${hour12}:00 ${period}`;
}

export function formatBytes(bytes) {
  const size = Number.isFinite(bytes) ? Math.max(0, Math.floor(bytes)) : 0;

  if (size < 1024) {
    return `${size} B`;
  }

  const exponent = Math.min(Math.floor(Math.log(size) / Math.log(1024)), BYTE_UNITS.length - 1);
  const value = size / Math.pow(1024, exponent);
  const rounded = value >= 10 ? Math.round(value).toString() : value.toFixed(1);

  return `${rounded} ${BYTE_UNITS[exponent]}`;
}

export function formatDuration(totalSeconds) {
  const seconds = Number.isFinite(totalSeconds) ? Math.max(0, Math.round(totalSeconds)) : 0;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  if (minutes > 0) {
    return `${minutes}m`;
  }

  return `${seconds}s`;
}
