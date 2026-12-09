/**
 * The ordered story: one card per idea, with the pacing that suits it.
 *
 * Durations are in milliseconds. The summary card has no duration: it is terminal, so it waits
 * for the reader (Replay / Load another file) instead of auto-advancing.
 */

import { renderIntro } from './intro.js';
import { renderWatchTime } from './watch-time.js';
import { renderVideos } from './videos.js';
import { renderTopChannels } from './top-channels.js';
import { renderMonths } from './months.js';
import { renderWeekdays } from './weekdays.js';
import { renderHours } from './hours.js';
import { renderSession } from './session.js';
import { renderTopics } from './topics.js';
import { renderFirstWatch } from './first-watch.js';
import { renderPersona } from './persona.js';
import { renderSummary } from './summary.js';
import { renderEmpty } from './empty.js';

/**
 * Builds the card list for a given recap.
 *
 * @param {{ stats: Record<string, unknown> }} ctx
 * @returns {Array<{ key: string, duration?: number, render: (ctx: never) => HTMLElement }>}
 */
export function buildCards(ctx) {
  if (!ctx.stats.totalVideosWatched) {
    return [{ key: 'empty', duration: 0, render: renderEmpty }];
  }

  return [
    { key: 'intro', duration: 5000, render: renderIntro },
    { key: 'watch-time', duration: 8000, render: renderWatchTime },
    { key: 'videos', duration: 7500, render: renderVideos },
    { key: 'top-channels', duration: 9500, render: renderTopChannels },
    { key: 'months', duration: 8500, render: renderMonths },
    { key: 'weekdays', duration: 8000, render: renderWeekdays },
    { key: 'hours', duration: 8500, render: renderHours },
    { key: 'session', duration: 7500, render: renderSession },
    { key: 'topics', duration: 9000, render: renderTopics },
    { key: 'first-watch', duration: 8500, render: renderFirstWatch },
    { key: 'persona', duration: 9000, render: renderPersona },
    { key: 'summary', duration: 0, render: renderSummary },
  ];
}
