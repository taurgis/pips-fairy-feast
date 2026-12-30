/**
 * @file Two tabs, one save: the tales that were read are put together. Every other field goes to the tab
 * that changed it (pips-engine's `app/merge.js`).
 */

import { createMerge, mergeList } from 'pips-engine/app/merge.js';
import { mergeLog } from 'pips-engine/platform/play-log.js';

export const mergeSaves = createMerge({
  counts: 'levels',
  fields: {
    read: mergeList,
    playLog: mergeLog,
  },
});
