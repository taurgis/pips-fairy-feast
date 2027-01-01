/**
 * The whole tale in a browser: with one finger, with the keyboard alone, by doing nothing, and hidden in
 * the middle of a sentence. The game's own loop stands still, so that the test is the clock.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LATEST_MS } from 'pips-engine/ui/play/settle.js';
import { BAND_TALE } from '../../src/tales/band/tale.js';
import { BEARS_TALE } from '../../src/tales/bears/tale.js';
import { CAKE_TALE } from '../../src/tales/cake/tale.js';
import { FEAST_TALE } from '../../src/tales/feast/tale.js';
import { PIGS_TALE } from '../../src/tales/pigs/tale.js';
import { RED } from '../../src/tales/red/tale.js';
import { key, openTale, PHONE, rested, serveGame, stopClock, TABLET, untilTale } from './game.mjs';

const game = serveGame();
/** A story frame in seconds, and how many a game may wait: short of the 15 s after which it plays itself. */
const FRAME = 1 / 30;
const PATIENCE = 14 / FRAME;
const TALES = [RED, PIGS_TALE, BEARS_TALE, CAKE_TALE, BAND_TALE, FEAST_TALE];

async function opened(size, way, tale = 'red') {
  const { page, problems } = await game.open(size);
  await stopClock(page);
  await openTale(page, way, tale);
  return { page, problems };
}

/** Runs the story, `frames` at most, until it waits for the child, the page is read or the end is there. */
const run = (page, frames = 6000) => page.evaluate(([most, frame]) => {
  const { screens, engine } = /** @type {any} */ (window).__pip;
  const story = screens.story;
  for (let i = 0; i < most; i += 1) {
    story.update(frame);
    const s = story.state;
    if (most > 100 && (s.holding || s.read || s.waiting || s.screen !== 'story')) break;
  }
  // A tap is measured against the picture as it is now.
  engine.camera.updateMatrixWorld();
  return story.state;
}, [frames, FRAME]);

/** Taps all over the picture, never aiming, until the story goes on. */
async function tapThrough(page) {
  const box = await page.locator('#scene').boundingBox();
  let waited = 0;
  for (let i = 0; waited < PATIENCE; i += 1) {
    // A walk through a grid of six by five places, in an order that jumps about.
    const spot = (i * 13) % 30;
    await page.touchscreen.tap(box.x + ((spot % 6) + 0.5) * (box.width / 6), box.y + (Math.floor(spot / 6) + 0.5) * (box.height / 5));
    const s = await run(page, 3);
    waited += 3;
    if (!s.holding) return;
  }
  assert.fail('a finger alone did not finish the game in time');
}

/** A tap on the arrow, when it counts. The arrow beats when the page is read, and a test would wait for it to stand still. */
async function turn(page) {
  await rested(page, 'next');
  await page.tap(key('next'), { force: true });
}

/** Plays to the end screen; `hand` says how a page is turned and a game is played. */
async function toTheEnd(page, hand) {
  const seen = new Set();
  let games = 0;
  for (let turns = 0; turns < 80; turns += 1) {
    const s = await run(page);
    if (s.screen === 'end') return { pages: seen.size, games };
    seen.add(s.page);
    if (s.holding) {
      games += 1;
      await hand.play(page);
    } else if (s.read || s.waiting) await hand.turn(page);
  }
  return assert.fail('the tale did not reach its end');
}

for (const tale of TALES) {
  for (const [name, size] of Object.entries({ phone: PHONE, tablet: TABLET })) {
    test(`the whole tale of ${tale.id} plays with one finger, ${name}`, { timeout: 900_000 }, async () => {
      const { page, problems } = await opened(size, 'self', tale.id);
      const done = await toTheEnd(page, {
        play: tapThrough,
        turn,
      });
      assert.equal(done.pages, tale.pages.length);
      assert.ok(done.games >= tale.pages.filter((one) => one.act).length);
      // Back in the wood, the house shows that its tale was read.
      await page.tap(key('to-wood'));
      assert.match(await page.getAttribute(key(`house-${tale.id}`), 'aria-label'), /already read|al gelezen/);
      assert.deepEqual(problems, []);
      await page.close();
    });
  }

  test(`the whole tale of ${tale.id} plays with the keyboard alone`, { timeout: 900_000 }, async () => {
    const { page, problems } = await game.open(TABLET);
    await stopClock(page);
    // Start, the way of reading and the house, all with keys. Focus goes by Tab in the order of the page.
    await page.focus(key('go'));
    await page.keyboard.press('Enter');
    await page.focus(key('way'));
    await page.keyboard.press('Enter');
    await page.focus(key(`house-${tale.id}`));
    await page.keyboard.press('Enter');
    assert.equal(await untilTale(page), 'tale');
    const done = await toTheEnd(page, {
      play: async (p) => {
        for (let i = 0; i < 12; i += 1) {
          await p.keyboard.press('Space');
          if (!(await run(p, 45)).holding) return;
        }
        assert.fail('the keyboard alone did not finish the game');
      },
      turn: (p) => p.keyboard.press('ArrowRight'),
    });
    assert.equal(done.pages, tale.pages.length);
    // The end buttons are reached with Tab, and the wood is there again.
    await page.focus(key('to-wood'));
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => /** @type {any} */ (window).__pip.screens.screen), 'wood');
    assert.deepEqual(problems, []);
    await page.close();
  });
}

test('a house is only marked as read after the last page', async () => {
  const { page, problems } = await opened(PHONE, 'self');
  const read = () => page.evaluate(() => /** @type {any} */ (window).__pip.state.save.read);
  await run(page);
  await page.tap(key('home'));
  assert.doesNotMatch(await page.getAttribute(key('house-red'), 'aria-label'), /al gelezen/);
  assert.deepEqual(await read(), []);
  await openTale(page);
  // The same arrow was rested a moment ago, and that timer of the engine frees it early: a tap then does not
  // count, and a test that taps on keeps it resting. From LATEST_MS on a tap counts, however the taps came.
  await page.waitForTimeout(LATEST_MS);
  await toTheEnd(page, { play: tapThrough, turn });
  assert.deepEqual(await read(), ['red']);
  assert.deepEqual(problems, []);
  await page.close();
});

for (const tale of TALES) {
  test(`doing nothing brings the tale of ${tale.id} to its end too`, { timeout: 900_000 }, async () => {
    const { page, problems } = await opened(PHONE, 'aloud', tale.id);
    // Where a voice reads, the story follows its sound, which takes its own time.
    let s = await run(page, 1);
    // (Enough turns for the longest recording: the pigs talk for five minutes.)
    for (let i = 0; i < 12_000 && s.screen !== 'end'; i += 1) {
      s = await run(page, 30);
      await page.waitForTimeout(40);
    }
    assert.equal(s.screen, 'end');
    assert.deepEqual(problems, []);
    await page.close();
  });
}

test('hiding the page in the middle of a sentence loses nothing', async () => {
  const { page, problems } = await opened(PHONE, 'aloud');
  const listen = async (seconds) => {
    let s;
    for (let i = 0; i < seconds * 10; i += 1) {
      s = await run(page, 3);
      await page.waitForTimeout(100);
    }
    return s;
  };
  const show = (hidden) => page.evaluate((value) => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => value });
    document.dispatchEvent(new Event('visibilitychange'));
    window.requestAnimationFrame = () => 0;
  }, hidden);
  const before = await listen(4);
  assert.ok(before.at > 2, `the voice reads (${before.at} s)`);
  await show(true);
  const away = await listen(2);
  assert.ok(away.at - before.at < 0.3, 'nothing went on while nobody looked');
  await show(false);
  await page.tap(key('play'));
  const after = await listen(3);
  assert.equal(after.page, before.page);
  assert.ok(after.at > away.at + 1 && after.at < away.at + 6, `it went on where it was (${away.at} then ${after.at})`);
  assert.deepEqual(problems, []);
  await page.close();
});
