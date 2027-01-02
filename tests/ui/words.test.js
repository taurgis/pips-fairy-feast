/** @file A long page is shown in parts that fit, and nothing of it is lost. */

import test from 'node:test';
import assert from 'node:assert/strict';
import '../../src/tales/red/text.js';
import { setLocale, t } from '../../src/i18n/index.js';
import { RED } from '../../src/tales/red/tale.js';
import { parts } from '../../src/ui/book/words.js';

setLocale('nl');
const written = RED.pages.map((page) => page.lines.map(([who, key]) => /** @type {[string, string]} */ ([who, t(key)])));
const words = (lines) => lines.map(([, sentence]) => sentence).join(' ').split(' ').length;

test('a short page is one part', () => {
  assert.deepEqual(parts(written[0]), [0]);
});

test('no part holds much more than the longest page of the trial, and no tag is cut off', () => {
  for (const lines of written) {
    const starts = parts(lines);
    starts.forEach((from, i) => {
      assert.ok(words(lines.slice(from, starts[i + 1])) <= 46, `${words(lines)} words, part ${i + 1}`);
      // `zei Roodkapje` stays with what she said.
      assert.doesNotMatch(lines[from][1], /^[a-z]/);
    });
  }
});

test('in French a sentence in quotation marks starts a part like any other', () => {
  setLocale('fr');
  const lines = RED.pages[8].lines.map(([who, key]) => /** @type {[string, string]} */ ([who, t(key)]));
  setLocale('nl');
  // Page 9 is nearly all talk, and was shown as one long block and a short one.
  assert.deepEqual(parts(lines), [0, 7]);
});
