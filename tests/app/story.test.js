/** When the tune of a tale sounds: in a game and after the last word, very soft under the reading. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createStory } from '../../src/app/story.js';

const pages = [
  { lines: [['teller', 'a'], ['teller', 'b']], act: { after: 1, run: 'game' } },
  { lines: [['teller', 'c'], ['teller', 'd']] },
];
const times = { words: [[0, 0.9]], lines: [[0, 1], [1, 2]], loud: '' };

/** A story of two pages on nothing: a voice that runs by the clock, and a game that ends when it is told to. */
function setup({ way = 'aloud', tune = false } = {}) {
  const game = { steps: 0, done: false, tune, start() {}, step() {}, help() {}, byItself() {}, coach: () => null };
  const voice = {
    playing: false, time: 0, muted: false, halfway: true,
    load() { voice.time = 0; }, play() { voice.playing = true; }, pause() { voice.playing = false; }, update: () => false,
  };
  const heard = { loud: null };
  const nothing = () => {};
  const ui = { coach: null, follow: nothing, light: nothing, ready: nothing, screen: nothing, anew: nothing, page: nothing, playing: nothing, unseen: () => null };
  const set = { say: nothing, open: nothing, loud: nothing, update: nothing, start: () => game };
  const story = createStory(/** @type {any} */ ({
    book: { tale: { id: 'red', pages }, createSet: () => set, voiceOf: () => ({ times, url: 'x' }) },
    theatre: {}, ui, voice,
    audio: { unlock: nothing, sfx: nothing, music: (loud) => { heard.loud = loud; } },
    state: { save: { muted: false, way }, finished: nothing, stoppedAt: nothing },
  }));
  /** So many seconds go by, and what happened to the tune in them. */
  const pass = (seconds) => {
    const said = new Set();
    for (let t = 0; t < seconds; t += 0.05) {
      if (voice.playing) voice.time += 0.05;
      story.update(0.05);
      said.add(heard.loud);
    }
    return [...said];
  };
  return { story, game, voice, heard, pass };
}

test('soft while the voice reads, up in the game a moment later, and soft when it reads on', () => {
  const { story, game, voice, heard, pass } = setup();
  story.start('aloud');
  assert.deepEqual(pass(0.9), ['soft']);
  while (!story.state.holding) pass(0.05);
  assert.deepEqual(pass(0.9), ['soft'], 'not between two sentences');
  pass(0.6);
  assert.equal(heard.loud, 'full', 'in the game');
  game.done = true;
  pass(0.1);
  assert.equal(voice.playing, true);
  assert.equal(heard.loud, 'soft', 'the voice reads on');
});

test('a game that makes music itself has it to itself', () => {
  const { story, pass } = setup({ tune: true });
  story.start('aloud');
  assert.deepEqual(pass(0.9), ['soft']);
  while (!story.state.game) pass(0.05);
  assert.deepEqual(pass(5), ['off']);
});

test('after the last word the tune comes back, and stays at the end', () => {
  const { story, voice, heard, pass } = setup();
  story.start('aloud', 1);
  assert.deepEqual(pass(1.9), ['soft']);
  voice.time = 2;
  voice.playing = false;
  story.voiceEnded();
  pass(1.6);
  assert.equal(heard.loud, 'full');
  pass(4);
  assert.equal(story.state.screen, 'end');
  assert.equal(heard.loud, 'full');
});

test('who reads alone has it soft under the words too', () => {
  const { story, heard, pass } = setup({ way: 'self' });
  story.start('self');
  assert.equal(pass(0.5).join(), 'soft');
  while (!story.state.holding) assert.equal(pass(0.05)[0], 'soft');
  pass(1.6);
  assert.equal(heard.loud, 'full', 'in the game');
});
