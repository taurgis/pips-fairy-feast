/** The door before the music: very soft while the voice reads, or shut, and then the tune begins again when it opens. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { FakeContext } from 'pips-engine/testing/fake-audio.js';
import { DUCK_UNDER_SPEECH } from 'pips-engine/audio/mixer.js';
import { TaleMusic } from '../../src/audio/music.js';
import { THEMES, themeForScene } from '../../src/audio/themes.js';

const STEP = 0.15;

function setup(first = 'menu') {
  const ctx = new FakeContext({ sampleRate: 8000 });
  const music = new TaleMusic(ctx, { music: ctx.createGain(), musicIn: ctx.createGain() }, { themes: THEMES, seed: 3 });
  music.setTheme(first);
  let step = 0;
  const heard = () => ctx.nodes.filter((node) => node.kind === 'osc' || node.kind === 'noise').length;
  return {
    ctx,
    music,
    /** Steps of the music, and how many notes they brought. */
    run(count) {
      const before = heard();
      for (let i = 0; i < count; i++, step++) {
        ctx.currentTime = step * STEP;
        music.onStep(step, step * STEP);
      }
      return heard() - before;
    },
  };
}

test('each scene has a theme', () => {
  const scenes = ['menu', 'red', 'pigs', 'bears', 'cake', 'band', 'feast', 'evening'];
  assert.deepEqual(scenes.map(themeForScene), scenes);
  assert.deepEqual(Object.keys(THEMES), scenes);
  assert.equal(themeForScene('toString'), 'menu');
});

test('under the reading it goes on, as soft in a pause as under the voice, and does not begin again', () => {
  const { ctx, music, run } = setup();
  run(20);
  const { song } = music;
  /** What is left of the music: the door, and what the mix takes off while a voice speaks. */
  const left = (speaking) => music.door.gain.at(ctx.currentTime) * (speaking ? DUCK_UNDER_SPEECH : 1);
  music.under(true);
  music.play('soft');
  assert.ok(run(40) > 0, 'it goes on');
  assert.ok(Math.abs(left(true) - 0.1) < 0.01);
  music.under(false);
  run(10);
  assert.ok(Math.abs(left(false) - 0.1) < 0.01);
  music.play('full');
  run(20);
  assert.ok(left(false) > 0.95);
  assert.equal(music.song, song);
});

test('behind a shut door it dies away and then no note is made', () => {
  const { ctx, music, run } = setup();
  assert.ok(run(32) > 0);
  const at = ctx.currentTime;
  music.play('off');
  assert.ok(music.door.gain.at(at + 1.5) < 0.01);
  run(24);
  assert.equal(run(64), 0);
});

test('when the door opens the tune begins again, by turns with its variation', () => {
  const { ctx, music, run } = setup('red');
  run(20);
  for (const bar of [8, 0, 8]) {
    music.play('off');
    run(40);
    music.play('full');
    assert.ok(run(1) >= 0);
    assert.equal(music.bar.barIndex, bar);
    run(20);
    assert.ok(music.door.gain.at(ctx.currentTime) > 0.9);
  }
});

test('a short silence does not begin the tune again', () => {
  const { music, run } = setup();
  run(20);
  const { song } = music;
  music.play('off');
  run(4);
  music.play('full');
  run(4);
  assert.equal(music.song, song);
});

test('another tune comes on the next beat, also behind a shut door', () => {
  const { music, run } = setup();
  run(18);
  music.setTheme('bears');
  run(2);
  assert.equal(music.song.theme.id, 'menu');
  run(1);
  assert.equal(music.song.theme.id, 'bears');
  music.play('off');
  run(40);
  music.setTheme('pigs');
  run(4);
  assert.equal(music.song.theme.id, 'pigs');
});
