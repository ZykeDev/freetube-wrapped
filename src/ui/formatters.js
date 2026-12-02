/**
 * Small formatting helpers shared across the UI modules.
 */

const BYTE_UNITS = ['B', 'KB', 'MB', 'GB'];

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
