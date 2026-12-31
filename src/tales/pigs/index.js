/** @file The three little pigs: its pages, its words, its stage and its recording. */

import './text.js';
import recorded from './voice/nl.json';

export { createSet } from './set.js';
export { PIGS_TALE as tale } from './tale.js';

/**
 * The recording of a page, or null. Only Dutch is read aloud, and only pages that were recorded.
 * @param {number} page @param {string} locale
 */
export function voiceOf(page, locale) {
  const times = locale === 'nl' ? recorded.pages[page] : null;
  return times ? { url: `voice/pigs/nl/${page}.mp3`, times } : null;
}
