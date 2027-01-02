import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createReader, HELP_AFTER, ITSELF_AFTER, NEXT_AFTER, TURN_AFTER } from '../../src/core/reader.js';

const DT = 0.05;
/** A voice with sentences of a second and half a second of silence after each. */
const voice = (count) => {
  const lines = Array.from({ length: count }, (_, i) => [i * 1.5 + 0.5, i * 1.5 + 1.5]);
  const words = lines.flatMap(([a, b]) => [[a, (a + b) / 2], [(a + b) / 2, b]]);
  let loud = '';
  for (let t = 0; t < count * 1.5 + 1; t += 0.04) loud += lines.some(([a, b]) => t >= a && t < b) ? '5' : '0';
  return { words, lines, loud };
};

const TALE = {
  id: 'red',
  gives: 'cloth',
  needs: null,
  pages: [
    { place: 'bos', lines: [['v', 'a'], ['v', 'b']] },
    { place: 'bos', lines: [['v', 'a'], ['v', 'b'], ['v', 'c'], ['v', 'd'], ['v', 'e']], act: { after: 0, run: 'flowers', says: 3 } },
    { place: 'kamer', lines: [['v', 'a']] },
    // A game before the first sentence, that tells its own sentences in the order the child chooses.
    { place: 'bos', lines: [['v', 'a'], ['v', 'b'], ['v', 'c'], ['v', 'd'], ['v', 'e']], act: { after: -1, run: 'three', says: 3, next: 4 } },
    { place: 'kamer', lines: [['v', 'a'], ['v', 'b']], act: { after: -1, run: 'key' } },
  ],
};

/** A reader with a pretend voice that plays unless it is made to wait. */
function setup(way = 'aloud') {
  const seen = [];
  let playing = true;
  let heard = 0;
  const reader = createReader({ tale: TALE, sentences: (page) => TALE.pages[page].lines.map(() => 'een twee drie') }, {
    line: (line) => seen.push(`line ${line}`),
    word: () => {},
    hold: () => { playing = false; seen.push('hold'); },
    go: () => { playing = true; seen.push('go'); },
    act: (run) => seen.push(`act ${run}`),
    help: () => seen.push('help'),
    itself: () => seen.push('itself'),
    read: () => seen.push('read'),
    turn: () => seen.push('turn'),
    seek: (t) => { heard = t; },
  });
  return {
    reader,
    seen,
    get heard() { return heard; },
    open(page) {
      heard = 0;
      playing = true;
      reader.open(page, way, way === 'self' ? null : voice(TALE.pages[page].lines.length));
    },
    /** Lets `seconds` pass; the voice ends half a second after its last sentence. */
    run(seconds, page = reader.page) {
      const end = TALE.pages[page].lines.length * 1.5 + 0.5;
      for (let t = 0; t < seconds; t += DT) {
        const sounds = way !== 'self' && playing && heard < end;
        if (sounds) heard += DT;
        if (way !== 'self' && heard >= end) reader.voiceEnded();
        reader.tick(DT, sounds ? heard : null);
      }
    },
  };
}

test('the sentences come one after another and the page turns by itself', () => {
  const s = setup();
  s.open(0);
  s.run(3.6);
  assert.deepEqual(s.seen, ['line 0', 'line 1', 'read']);
  s.run(TURN_AFTER - 0.4);
  assert.equal(s.seen.at(-1), 'read');
  s.run(0.8);
  assert.equal(s.seen.at(-1), 'turn');
});

test('who reads alone turns the pages himself', () => {
  const s = setup('self');
  s.open(0);
  s.run(20);
  assert.deepEqual(s.seen, ['line 0', 'line 1', 'read']);
});

test('a game makes the voice wait, and each thing done brings one sentence', () => {
  const s = setup();
  s.open(1);
  s.run(3);
  assert.deepEqual(s.seen, ['line 0', 'hold', 'act flowers']);
  const waited = s.heard;
  s.run(3);
  assert.equal(s.heard, waited, 'the voice waits');
  s.reader.acted({ steps: 1, done: false });
  s.run(3);
  assert.deepEqual(s.seen.slice(3), ['go', 'line 1', 'hold']);
  s.reader.acted({ steps: 3, done: true });
  s.run(8);
  assert.deepEqual(s.seen.slice(6), ['go', 'line 2', 'line 3', 'line 4', 'read', 'turn']);
});

test('who does nothing is shown after a while, and later Pip does it', () => {
  const s = setup();
  s.open(1);
  s.run(2);
  s.run(HELP_AFTER - 1);
  assert.ok(!s.seen.includes('help'));
  s.run(2);
  assert.ok(s.seen.includes('help'));
  assert.ok(!s.seen.includes('itself'));
  s.run(ITSELF_AFTER - HELP_AFTER);
  assert.equal(s.seen.filter((e) => e === 'itself').length, 1);
});

test('a child who keeps waiting is shown again before Pip does it', () => {
  const s = setup();
  s.open(1);
  s.run(2);
  s.run(2 * HELP_AFTER + 1);
  assert.equal(s.seen.filter((e) => e === 'help').length, 2);
  assert.ok(!s.seen.includes('itself'));
});

test('who only watches sees the next things follow soon, until a touch', () => {
  const s = setup();
  s.open(1);
  s.run(2);
  s.run(ITSELF_AFTER + 1);
  const done = () => s.seen.filter((e) => e === 'itself').length;
  assert.equal(done(), 1);
  s.run(NEXT_AFTER + 0.5);
  assert.equal(done(), 2);
  s.reader.touched();
  s.run(NEXT_AFTER + 1);
  assert.equal(done(), 2);
});

test('a touch on the game gives the child more time', () => {
  const s = setup();
  s.open(1);
  s.run(2);
  s.run(HELP_AFTER - 1);
  s.reader.touched();
  s.run(HELP_AFTER - 1);
  assert.ok(!s.seen.includes('help'));
});

test('in the evening the story does the game itself', () => {
  const s = setup('evening');
  s.open(1);
  s.run(4);
  assert.ok(s.seen.includes('itself'));
  assert.ok(!s.seen.includes('help'));
});

test('who reads alone waits for the game too', () => {
  const s = setup('self');
  s.open(1);
  s.run(10);
  assert.deepEqual(s.seen.slice(0, 3), ['line 0', 'hold', 'act flowers']);
  s.reader.acted({ steps: 3, done: true });
  s.run(12);
  assert.ok(s.seen.includes('read'));
});

test('a game with more to do than sentences is waited for after its last one, and helped', () => {
  const s = setup();
  s.open(1);
  s.run(4);
  // All three sentences are let go, and the game is not over.
  s.reader.acted({ steps: 3, done: false });
  s.run(8);
  assert.equal(s.reader.holding, true);
  assert.equal(s.reader.read, false);
  s.run(ITSELF_AFTER);
  assert.ok(s.seen.includes('itself'));
  s.reader.acted({ steps: 3, done: true });
  assert.equal(s.reader.holding, false);
  s.run(10);
  assert.equal(s.reader.read, true);
});

test('leaving in the middle of a game and opening again starts the page afresh', () => {
  const s = setup();
  s.open(1);
  s.run(4);
  s.open(1);
  assert.equal(s.reader.holding, false);
  assert.equal(s.reader.at, 0);
  s.seen.length = 0;
  s.run(3);
  assert.deepEqual(s.seen, ['line 0', 'hold', 'act flowers']);
});

test('a voice that stops for good leaves the page to the reader', () => {
  const s = setup();
  s.open(0);
  s.run(1);
  s.reader.silence();
  s.run(20);
  assert.ok(s.seen.includes('read'));
  assert.ok(!s.seen.includes('turn'));
});

test('who reads alone is waited for: the story does not run past the words that are shown', () => {
  const s = setup('self');
  s.open(1);
  const until = s.reader.times.lines[1][1];
  const tick = (seconds, stop) => {
    for (let t = 0; t < seconds; t += DT) s.reader.tick(DT, null, stop);
  };
  s.reader.tick(DT, null, until);
  // The game of this page comes after its first sentence.
  tick(30, until);
  s.reader.acted({ steps: 3, done: true });
  tick(30, until);
  assert.equal(s.reader.at, until);
  assert.equal(s.reader.read, false);
  // The next words are shown: it goes on where it was.
  tick(30);
  assert.equal(s.reader.read, true);
});

test('a game before the first sentence is waited for at once', () => {
  const s = setup();
  s.open(3);
  s.run(3);
  assert.deepEqual(s.seen, ['hold', 'act three']);
});

test('a game may tell its sentences in any order, and the story goes on after them all', () => {
  const s = setup();
  s.open(3);
  s.run(1);
  const chosen = [1, 3, 2];
  chosen.forEach((line, i) => {
    s.reader.acted({ steps: i + 1, done: i === 2, say: [line, line] });
    s.run(3);
  });
  s.run(8);
  assert.deepEqual(s.seen.filter((one) => one.startsWith('line')), ['line 1', 'line 3', 'line 2', 'line 4']);
  assert.ok(s.seen.includes('read'));
});

test('a game that ends on the last of its sentences does not jump', () => {
  const s = setup();
  s.open(3);
  s.run(1);
  [1, 2, 3].forEach((line, i) => {
    s.reader.acted({ steps: i + 1, done: i === 2, say: [line, line] });
    s.run(3);
  });
  s.run(8);
  assert.deepEqual(s.seen.filter((one) => one.startsWith('line')), ['line 1', 'line 2', 'line 3', 'line 4']);
});

test('a game can come before the first sentence', () => {
  const s = setup();
  s.open(4);
  s.run(2);
  assert.deepEqual(s.seen, ['hold', 'act key']);
  s.reader.acted({ steps: 0, done: true });
  s.run(3.6);
  assert.deepEqual(s.seen.slice(2), ['go', 'line 0', 'line 1', 'read']);
});
