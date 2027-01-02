/** @file The three little pigs: its pages, its words, its stage and its recording. */

import './text.js';
import fr from './voice/fr.json';
import nl from './voice/nl.json';

export { createSet } from './set.js';
export { PIGS_TALE as tale } from './tale.js';

const RECORDED = { nl, fr };

/**
 * The recording of a page, or null: only some languages are read aloud, and only pages that were recorded.
 * @param {number} page @param {string} locale
 */
export function voiceOf(page, locale) {
  const times = RECORDED[locale]?.pages[page];
  return times ? { url: `voice/pigs/${locale}/${page}.mp3`, times } : null;
}
