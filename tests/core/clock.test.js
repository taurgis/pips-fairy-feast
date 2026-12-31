import assert from 'node:assert/strict';
import { test } from 'node:test';

import { estimate, lineAt, loudAt, restAfter, wordAt } from '../../src/core/clock.js';

test('who reads alone gets every sentence in turn, a longer one for longer', () => {
  const { lines } = estimate(['Het bos was groen.', 'Stil.']);
  assert.equal(lines.length, 2);
  assert.ok(lines[0][1] - lines[0][0] > lines[1][1] - lines[1][0]);
  assert.ok(lines[1][0] > lines[0][1], 'a breath between two sentences');
});

test('a sentence and a word are found by the time', () => {
  const lines = [[1, 2], [2.5, 3]];
  assert.equal(lineAt(lines, 0.5), -1);
  assert.equal(lineAt(lines, 1.5), 0);
  assert.equal(lineAt(lines, 2.2), -1);
  const words = [[1, 1.4], [1.5, 2]];
  assert.equal(wordAt(words, 0), -1);
  assert.equal(wordAt(words, 1.6), 1);
  assert.equal(wordAt(words, 2.6), -1, 'the light goes out after the last word');
});

test('how loud the voice is comes from 25 figures a second', () => {
  assert.equal(loudAt(`${'0'.repeat(25)}9`, 1), 1);
  assert.equal(loudAt('09', 0.01), 0);
});

test('the voice waits inside the silence after a sentence, not where the next word starts', () => {
  // A sentence until 1.0 by the times, but the voice sounds until 1.2; silent from 1.2 to 1.8.
  const loud = '5'.repeat(30) + '0'.repeat(15) + '5'.repeat(30);
  const at = restAfter({ words: [], lines: [[0, 1], [1, 3]], loud }, 0);
  assert.ok(at > 1.2 && at < 1.8, `waits at ${at}`);
  assert.equal(restAfter({ words: [], lines: [[0, 1], [1, 3]], loud }, 1), 3, 'the last one: at its end');
  assert.equal(restAfter({ words: [], lines: [[0, 1], [1, 3]], loud: '5'.repeat(75) }, 0), 1, 'no silence found');
});
