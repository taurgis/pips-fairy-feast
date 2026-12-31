/** @file The three little pigs: its pages, its words and its stage. Its voice is not made yet. */

import './text.js';

export { createSet } from './set.js';
export { PIGS_TALE as tale } from './tale.js';

/** The recording of a page, or null: nobody has read this tale aloud yet. @returns {{ url: string, times: import('../../contracts.js').VoicePage } | null} */
export function voiceOf() {
  return null;
}
