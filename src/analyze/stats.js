/**
 * Pure aggregations over a recap-year-filtered history.
 */

/**
 * Aggregated statistics for a recap-year-filtered history, consumed by the slides.
 *
 * @typedef {Object} Stats
 * @property {number} totalVideosWatched Number of watch entries in the period.
 * @property {number} totalWatchTimeSeconds Sum of consumed watch seconds.
 * @property {Array<{ authorId: string, author: string, count: number }>} topChannels
 * @property {Array<{ topic: string, count: number }>} topics
 * @property {Array<{ month: number, label: string, count: number }>} watchedPerMonth
 * @property {{ day: string, label: string, count: number } | null} busiestDay
 * @property {{ hour: number, label: string, count: number } | null} busiestHour
 * @property {number} daysWithActivity
 * @property {Object | null} firstWatch First watch of the period, or null.
 * @property {{ start: number, end: number, watchSeconds: number } | null} longestSession
 * @property {{ start: number, end: number, gapSeconds: number } | null} longestGap
 * @property {Array<{ label: string, count: number }>} watchedByWeekday
 * @property {{ weekday: number, weekend: number }} weekdayWeekendSplit
 * @property {number} lateNightWatchCount Watches between 00:00 and 04:59 UTC.
 */

const TOPIC_RULES = [
  ['gaming', ['game', 'gaming', 'minecraft', 'fortnite', 'zelda', 'esports', 'gamer']],
  ['music', ['music', 'song', 'album', 'beat', 'lyrics', 'acoustic', 'synth']],
  ['news', ['news', 'headline', 'breaking', 'report', 'daily']],
  ['sports', ['sport', 'football', 'soccer', 'basketball', 'baseball', 'nba', 'nfl', 'premier league', 'f1', 'tennis']],
  ['cooking', ['cook', 'recipe', 'bake', 'baking', 'kitchen', 'food', 'pasta', 'grill']],
  ['fitness', ['workout', 'fitness', 'gym', 'exercise', 'training', 'run', 'running', 'hiit', 'yoga', 'cardio']],
  ['tech', ['tech', 'coding', 'programming', 'software', 'gadget', 'laptop', 'app', 'ai']],
  ['science', ['science', 'experiment', 'space', 'physics', 'chemistry', 'biology', 'astronomy', 'research']],
  ['history', ['history', 'historical', 'ancient', 'archaeology', 'civil war', 'world war']],
  ['travel', ['travel', 'trip', 'vacation', 'tourism', 'adventure', 'hiking', 'mountain', 'beach']],
  ['comedy', ['comedy', 'funny', 'laugh', 'prank', 'sketch']],
  ['movie', ['movie', 'film', 'cinema', 'scifi', 'sci-fi', 'horror', 'thriller', 'drama']],
  ['anime', ['anime', 'manga', 'otaku']],
  ['finance', ['money', 'finance', 'invest', 'stock', 'crypto', 'budget', 'income', 'trading']],
  ['art', ['art', 'artwork', 'drawing', 'paint', 'design', 'sketch']],
  ['nature', ['nature', 'wildlife', 'animal', 'dog', 'cat', 'bird', 'ocean', 'forest']],
  ['health', ['health', 'doctor', 'medical', 'nutrition', 'wellness', 'therapy']],
];

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function countKeyword(haystack, keyword) {
  const pattern = new RegExp(`\\b${escapeRegExp(keyword)}`, 'i');
  const matches = haystack.match(pattern);
  return matches ? matches.length : 0;
}

/**
 * Guesses a single generic topic for a history entry from its title and channel.
 *
 * @param {Object} entry
 * @returns {string}
 */
export function guessTopic(entry) {
  const haystack = `${entry.title ?? ''} ${entry.author ?? ''}`.toLowerCase();
  let bestTopic = 'other';
  let bestScore = 0;

  for (const [topic, keywords] of TOPIC_RULES) {
    let score = 0;
    const seenKeywords = new Set();

    for (const keyword of keywords) {
      if (seenKeywords.has(keyword)) {
        continue;
      }
      seenKeywords.add(keyword);
      score += countKeyword(haystack, keyword);
    }

    if (score > bestScore) {
      bestScore = score;
      bestTopic = topic;
    }
  }

  return bestTopic;
}

/**
 * Top channels by watch count, for the recap slides.
 *
 * @param {Array<Object>} entries
 * @param {number} limit
 * @returns {Array<{ authorId: string, author: string, count: number }>}
 */
export function getTopChannels(entries, limit = 5) {
  const byChannel = new Map();

  for (const entry of entries) {
    const key = entry.authorId || entry.author || entry.videoId;
    const current = byChannel.get(key) ?? { authorId: key, author: entry.author || key, count: 0 };
    current.count += 1;
    byChannel.set(key, current);
  }

  return [...byChannel.values()]
    .sort((a, b) => b.count - a.count || a.author.localeCompare(b.author))
    .slice(0, limit);
}

/**
 * Total watch time in seconds across the given entries, from the watched progress.
 *
 * @param {Array<Object>} entries
 * @returns {number}
 */
export function getTotalWatchTimeSeconds(entries) {
  let totalSeconds = 0;

  for (const entry of entries) {
    const consumed = Math.min(entry.watchProgress ?? 0, entry.lengthSeconds ?? 0);
    if (consumed > 0) {
      totalSeconds += consumed;
    }
  }

  return totalSeconds;
}

/**
 * Topic counts for the given entries, sorted by frequency.
 *
 * @param {Array<Object>} entries
 * @param {number} limit
 * @returns {Array<{ topic: string, count: number }>}
 */
export function getTopicCounts(entries, limit = 5) {
  const counts = new Map();

  for (const entry of entries) {
    const topic = guessTopic(entry);

    if (topic === 'other') {
      continue;
    }

    counts.set(topic, (counts.get(topic) ?? 0) + 1);
  }

  return [...counts.entries()]
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count || a.topic.localeCompare(b.topic))
    .slice(0, limit);
}

/**
 * Watched-per-month buckets for the given entries, sorted by month. Entries without a watch
 * timestamp are skipped.
 *
 * @param {Array<Object>} entries
 * @returns {Array<{ month: number, label: string, count: number }>}
 */
export function getWatchedPerMonth(entries) {
  const buckets = new Map();

  for (const entry of entries) {
    if (!entry.timeWatched) {
      continue;
    }

    const date = new Date(entry.timeWatched);
    const month = date.getUTCMonth();
    const bucket = buckets.get(month) ?? { month, label: date.toLocaleString('en-US', { month: 'short' }), count: 0 };
    bucket.count += 1;
    buckets.set(month, bucket);
  }

  return [...buckets.values()].sort((a, b) => a.month - b.month);
}

/**
 * The day (UTC) with the most watches in the given entries, or null when there is no watch.
 *
 * @param {Array<Object>} entries
 * @returns {{ day: string, label: string, count: number } | null}
 */
export function getBusiestDay(entries) {
  const byDay = new Map();

  for (const entry of entries) {
    if (!entry.timeWatched) {
      continue;
    }

    const date = new Date(entry.timeWatched);
    const day = date.toISOString().slice(0, 10);
    const bucket = byDay.get(day) ?? { day, label: day, count: 0 };
    bucket.count += 1;
    byDay.set(day, bucket);
  }

  return [...byDay.values()].sort((a, b) => b.count - a.count || a.day.localeCompare(b.day))[0] ?? null;
}

/**
 * Number of distinct days with at least one watch in the given entries (UTC).
 *
 * @param {Array<Object>} entries
 * @returns {number}
 */
export function getDaysWithActivity(entries) {
  const days = new Set();

  for (const entry of entries) {
    if (!entry.timeWatched) {
      continue;
    }

    days.add(new Date(entry.timeWatched).toISOString().slice(0, 10));
  }

  return days.size;
}

/**
 * The first watch of the period, or null when there is none. Users rarely remember it — unlike
 * the last video they watched, which they watched themselves — so it makes a fun stat.
 *
 * @param {Array<Object>} entries
 * @returns {Object | null}
 */
export function getFirstWatch(entries) {
  let first = null;

  for (const entry of entries) {
    if (!entry.timeWatched) {
      continue;
    }

    if (!first || entry.timeWatched < first.timeWatched) {
      first = entry;
    }
  }

  return first;
}

/**
 * The longest watching session: watches whose consecutive gaps stay under the session gap are
 * clustered into one session, and the densest cluster wins. Sessions are measured in consumed
 * watch seconds.
 *
 * @param {Array<Object>} entries
 * @returns {{ start: number, end: number, watchSeconds: number } | null}
 */
export function getLongestSession(entries) {
  const watches = entries.filter((entry) => entry.timeWatched).sort((a, b) => a.timeWatched - b.timeWatched);
  const sessionGapMs = 30 * 60 * 1000;
  let longest = null;
  let session = null;

  const closeSession = () => {
    if (session && (!longest || session.watchSeconds > longest.watchSeconds)) {
      longest = { start: session.start, end: session.end, watchSeconds: session.watchSeconds };
    }
  };

  for (const entry of watches) {
    if (session && entry.timeWatched - session.end > sessionGapMs) {
      closeSession();
      session = null;
    }

    if (!session) {
      session = { start: entry.timeWatched, end: entry.timeWatched, watchSeconds: 0 };
    }

    session.end = entry.timeWatched;
    session.watchSeconds += Math.min(entry.watchProgress ?? 0, entry.lengthSeconds ?? 0);
  }

  closeSession();

  return longest;
}

/**
 * Watch counts per weekday (Monday..Sunday) for the recap period.
 *
 * @param {Array<Object>} entries
 * @returns {Array<{ label: string, count: number }>}
 */
export function getWatchedByWeekday(entries) {
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const counts = new Array(7).fill(0);

  for (const entry of entries) {
    if (!entry.timeWatched) {
      continue;
    }

    const day = new Date(entry.timeWatched).getUTCDay();
    counts[(day + 6) % 7] += 1;
  }

  return labels.map((label, index) => ({ label, count: counts[index] }));
}

/**
 * The hour (UTC) with the most watches, or null when there is no watch timestamp.
 *
 * @param {Array<Object>} entries
 * @returns {{ hour: number, label: string, count: number } | null}
 */
export function getBusiestHour(entries) {
  const counts = new Array(24).fill(0);

  for (const entry of entries) {
    if (!entry.timeWatched) {
      continue;
    }

    counts[new Date(entry.timeWatched).getUTCHours()] += 1;
  }

  let bestHour = -1;
  let bestCount = 0;

  for (let hour = 0; hour < counts.length; hour += 1) {
    if (counts[hour] > bestCount) {
      bestHour = hour;
      bestCount = counts[hour];
    }
  }

  if (bestHour === -1) {
    return null;
  }

  return {
    hour: bestHour,
    label: `${String(bestHour).padStart(2, '0')}:00`,
    count: bestCount,
  };
}

/**
 * Split watch counts into weekday (Mon-Fri) and weekend (Sat-Sun).
 *
 * @param {Array<Object>} entries
 * @returns {{ weekday: number, weekend: number }}
 */
export function getWeekdayWeekendSplit(entries) {
  let weekday = 0;
  let weekend = 0;

  for (const entry of entries) {
    if (!entry.timeWatched) {
      continue;
    }

    const day = new Date(entry.timeWatched).getUTCDay();
    if (day === 0 || day === 6) {
      weekend += 1;
    } else {
      weekday += 1;
    }
  }

  return { weekday, weekend };
}

/**
 * Number of watches that happened in the late-night window (00:00-04:59 UTC).
 *
 * @param {Array<Object>} entries
 * @returns {number}
 */
export function getLateNightWatchCount(entries) {
  let count = 0;

  for (const entry of entries) {
    if (!entry.timeWatched) {
      continue;
    }

    const hour = new Date(entry.timeWatched).getUTCHours();
    if (hour < 5) {
      count += 1;
    }
  }

  return count;
}

/**
 * Aggregates a recap-year-filtered history into the stats consumed by the slides.
 *
 * @param {Array<Object>} entries
 * @returns {Stats}
 */
export function computeStats(entries) {
  return {
    totalVideosWatched: entries.length,
    totalWatchTimeSeconds: getTotalWatchTimeSeconds(entries),
    topChannels: getTopChannels(entries, 5),
    topics: getTopicCounts(entries, 5),
    watchedPerMonth: getWatchedPerMonth(entries),
    busiestDay: getBusiestDay(entries),
    busiestHour: getBusiestHour(entries),
    daysWithActivity: getDaysWithActivity(entries),
    firstWatch: getFirstWatch(entries),
    longestSession: getLongestSession(entries),
    watchedByWeekday: getWatchedByWeekday(entries),
    weekdayWeekendSplit: getWeekdayWeekendSplit(entries),
    lateNightWatchCount: getLateNightWatchCount(entries),
  };
}
