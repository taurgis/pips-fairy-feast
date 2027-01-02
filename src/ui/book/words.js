/**
 * @file The words of one page on screen: who says something else starts on a new line, and a long page
 * is shown in parts, so that the letter stays as large as in the approved trial.
 */

import { el } from '../base/dom.js';

/** A part holds about this many words at most: what the longest page of the trial held, and a little more. */
const MOST = 46;

/** Two words this short together are kept on one line at the end of a row, or one stands there alone. */
const PAIR = 16;

/** A cut inside a paragraph of one speaker is only taken when it is this much fairer. */
const INSIDE_A_ROW = 6;

/** Whether a sentence starts with a capital, after its quotation mark and the space French has behind it. */
function capital(sentence) {
  const first = sentence.replace(/^[“‘«„"\s]+/, '').charAt(0);
  return first !== first.toLowerCase();
}

/**
 * Which sentences start a new row. `zei Roodkapje` belongs to what she said: a sentence that starts
 * with a small letter stays on the same row.
 * @param {[who: string, sentence: string][]} lines
 */
function rowStarts(lines) {
  let talker = '';
  return lines.map(([who, sentence]) => {
    const starts = !talker || (who !== talker && capital(sentence));
    if (starts) talker = who;
    return starts;
  });
}

/**
 * The first sentence of each part of a page: parts of about the same length, cut between sentences,
 * and rather where somebody else starts to speak. A page with `cuts` is cut there.
 * @param {[string, string][] & { cuts?: number[] }} lines
 */
export function parts(lines) {
  if (lines.cuts) return [0, ...lines.cuts];
  const before = [0];
  for (const [, sentence] of lines) before.push(before[before.length - 1] + sentence.split(' ').length);
  const total = before[lines.length];
  const count = Math.ceil(total / MOST);
  const begins = rowStarts(lines);
  /** How far from a fair share a cut before sentence `i` is. A cut inside a row counts as a few words off. */
  const off = (i, goal) => Math.abs(before[i] - goal) + (begins[i] ? 0 : INSIDE_A_ROW);
  const starts = [0];
  for (let k = 1; k < count; k += 1) {
    const goal = (total * k) / count;
    let best = 0;
    lines.forEach(([, sentence], i) => {
      // `zei Roodkapje` is never cut off from what she said.
      if (i > starts[starts.length - 1] && capital(sentence) && (!best || off(i, goal) < off(best, goal))) best = i;
    });
    if (best) starts.push(best);
  }
  return starts;
}

/** Makes the space before the last word of a row one that no line breaks at. @param {HTMLElement} row */
function together(row) {
  const spans = [...row.children];
  if (spans.length < 3) return;
  const [before, last] = spans.slice(-2);
  if (before.textContent.length + last.textContent.length <= PAIR) before.nextSibling.textContent = '\u00a0';
}

/**
 * The rows of the sentences `from` up to `to` of a page. A word keeps its number on the whole page.
 *
 * @param {[string, string][]} lines the whole page
 * @param {(word: number) => void} onWord
 */
export function rows(lines, onWord, from = 0, to = lines.length) {
  const starts = rowStarts(lines);
  const made = [];
  const words = new Map();
  let row = null;
  let n = 0;
  lines.forEach(([, sentence], l) => {
    sentence.split(' ').forEach((word, k) => {
      const i = n;
      n += 1;
      if (l < from || l >= to) return;
      if (!row || (k === 0 && starts[l])) {
        row = el('span', { class: 'row' });
        made.push(row);
      }
      const span = el('span', { text: word, 'data-key': `word-${i}`, onClick: () => onWord(i) });
      words.set(i, span);
      row.append(span, ' ');
    });
  });
  for (const one of made) together(one);
  return { rows: made, words };
}
