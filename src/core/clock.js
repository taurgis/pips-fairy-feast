/**
 * @file Times on one page: which sentence and word it is, how loud the voice is, and where it can
 * wait. With a voice they are measured; who reads alone gets estimated sentences.
 */

/** Seconds before the first sentence, for each word, and between two sentences. */
const LEAD = 0.8;
const PER_WORD = 0.5;
const BREATH = 0.8;
/** A sentence ends this long before the next one begins, when nobody reads it. */
const GAP = 0.6;
/** A word stays lit for a moment after it was said. */
const AFTERGLOW = 0.35;
/** The loudness is written down this often. */
const LOUD_RATE = 25;
/** How far into a silence the voice waits, and how long a silence has to be to count. */
const INTO_REST = 0.15;
const REST = 0.2;

/**
 * Times for who reads alone: every sentence as long as it takes to read it slowly.
 * @param {string[]} sentences @returns {import('../contracts.js').VoicePage}
 */
export function estimate(sentences) {
  let t = LEAD;
  const lines = sentences.map((sentence) => {
    const start = t;
    t += sentence.split(' ').length * PER_WORD + BREATH;
    return [start, t - GAP];
  });
  return { words: [], lines, loud: '' };
}

/** The sentence that is being read, or -1. @param {number[][]} lines @param {number} t */
export const lineAt = (lines, t) => lines.findIndex(([start, end]) => t >= start && t < end);

/** The word to light, or -1. @param {number[][]} words @param {number} t */
export function wordAt(words, t) {
  let at = -1;
  for (let i = 0; i < words.length; i += 1) if (t >= words[i][0]) at = i;
  return at >= 0 && t > words[at][1] + AFTERGLOW ? -1 : at;
}

/** How loud the voice is, from 0 to 1. @param {string} loud @param {number} t */
export const loudAt = (loud, t) => Number(loud[Math.floor(t * LOUD_RATE)] ?? 5) / 9;

/**
 * A moment in the silence after a sentence, where the voice can wait without cutting a word. The times of
 * words are a little early, so it looks for the silence in the loudness.
 * @param {import('../contracts.js').VoicePage} voice @param {number} line
 */
export function restAfter({ lines, loud }, line) {
  const end = lines[line][1];
  if (line === lines.length - 1) return end;
  const need = Math.round(REST * LOUD_RATE);
  let quiet = 0;
  const from = Math.max(0, Math.floor((end - 0.1) * LOUD_RATE));
  // Not further than the middle of the next sentence.
  const to = Math.min(loud.length, Math.floor(((lines[line + 1][0] + lines[line + 1][1]) / 2) * LOUD_RATE));
  for (let i = from; i < to; i += 1) {
    quiet = loud[i] === '0' ? quiet + 1 : 0;
    if (quiet === need) return (i + 1 - need) / LOUD_RATE + INTO_REST;
  }
  return end;
}
