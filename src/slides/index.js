import { renderTopChannels } from './top-channels.js';
import { renderTotalWatchTime } from './total-watch-time.js';
import { renderTopics } from './topics.js';
import { renderMonths } from './months.js';
import { renderIntro } from './intro.js';
import { renderClosing } from './closing.js';

/**
 * The ordered slide list of the recap deck.
 *
 * @returns {Array<{ id: string, render: (ctx: unknown) => HTMLElement }>}
 */
export function createSlides() {
  return [
    { id: 'intro', render: renderIntro },
    { id: 'top-channels', render: renderTopChannels },
    { id: 'total-watch-time', render: renderTotalWatchTime },
    { id: 'topics', render: renderTopics },
    { id: 'months', render: renderMonths },
    { id: 'closing', render: renderClosing },
  ];
}
