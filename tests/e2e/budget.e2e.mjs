/**
 * The budget of docs/architecture.md section 6: draw calls and triangles of a picture, for each quality, of
 * the wood at rest and while Pip walks, and at the fullest moment of every page, with its game. Counts, not
 * frames per second: nobody measured an iPad. When it is over, make the picture lighter; the budget is not
 * raised without asking the owner.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { BAND_TALE } from '../../src/tales/band/tale.js';
import { BEARS_TALE } from '../../src/tales/bears/tale.js';
import { CAKE_TALE } from '../../src/tales/cake/tale.js';
import { FEAST_TALE } from '../../src/tales/feast/tale.js';
import { PIGS_TALE } from '../../src/tales/pigs/tale.js';
import { RED } from '../../src/tales/red/tale.js';
import { key, openTale, PHONE, serveGame, stopClock, TABLET } from './game.mjs';

const game = serveGame();
/** Draw calls and triangles a picture may take, shadow and line passes included. */
const BUDGET = { high: [80, 200_000], balanced: [60, 100_000], saver: [40, 40_000] };
/** Story time between two looks, and in one frame, in seconds. */
const LOOK = 0.5;
const FRAME = 1 / 30;

/** The fullest feast: every tale before it was read, so everybody comes. */
const EVERYBODY = ['red', 'pigs', 'bears', 'cake', 'band'];
const PLAYED = [...[RED, PIGS_TALE, BEARS_TALE, CAKE_TALE, BAND_TALE, FEAST_TALE].map((tale) => ({ tale, read: [] })), { tale: FEAST_TALE, read: EVERYBODY }];

/** A fresh device that draws at `quality`. */
async function at(quality, size) {
  const made = await game.open(size);
  await made.page.evaluate((name) => /** @type {any} */ (window).__pip.state.change({ quality: name }), quality);
  await made.page.reload();
  await made.page.waitForFunction(() => /** @type {any} */ (window).__pip);
  return made;
}

/** The wood at the start, at rest and on Pip's way to the houses furthest apart: the fullest pictures. */
for (const [quality, [calls, triangles]] of Object.entries(BUDGET)) {
  for (const [name, size] of Object.entries({ phone: PHONE, tablet: TABLET })) {
    test(`the wood on ${quality} stays in its budget, ${name}`, async () => {
      const { page, problems } = await at(quality, size);
      await stopClock(page);
      const most = { start: null, rest: null, walking: null };
      const look = (moment, seconds) => page.evaluate(([time]) => {
        const { screens, engine } = /** @type {any} */ (window).__pip;
        const found = { calls: 0, triangles: 0 };
        for (let i = 0; i < time * 30; i += 1) {
          screens.update(1 / 30);
          if (i % 10) continue;
          engine.render(true);
          found.calls = Math.max(found.calls, engine.renderer.info.render.calls);
          found.triangles = Math.max(found.triangles, engine.renderer.info.render.triangles);
        }
        return found;
      }, [seconds]).then((found) => {
        most[moment] = {
          calls: Math.max(found.calls, most[moment]?.calls ?? 0),
          triangles: Math.max(found.triangles, most[moment]?.triangles ?? 0),
        };
      });
      await look('start', 1);
      await page.click(key('go'));
      await look('rest', 4);
      for (const house of ['feast', 'cake']) {
        await page.click(key(`house-${house}`));
        await look('walking', 16);
        // A tale opens when Pip is at its house: back to the wood, where he still stands at that house.
        await page.waitForSelector(key(`house-${house}`), { state: 'hidden' });
        await page.evaluate(() => /** @type {any} */ (window).__pip.screens.toWood());
      }
      for (const [moment, found] of Object.entries(most)) {
        console.log(`${quality} ${name} wood, ${moment}: ${found.calls} draw calls, ${found.triangles} triangles`);
        assert.ok(found.calls <= calls && found.triangles <= triangles, `${moment}: ${found.calls} and ${found.triangles}`);
      }
      assert.deepEqual(problems, []);
      await page.close();
    });
  }

  for (const { tale, read } of PLAYED) {
    const whom = read.length ? `${tale.id} with everybody there` : tale.id;
    test(`every page of ${whom} on ${quality} stays under ${calls} draw calls and ${triangles} triangles`, async () => {
      const { page, problems } = await at(quality, TABLET);
      await stopClock(page);
      await page.evaluate((list) => list.forEach((id) => /** @type {any} */ (window).__pip.state.finished(id)), read);
      await openTale(page, 'self', tale.id);
      const over = [];
      for (let n = 0; n < tale.pages.length; n += 1) {
        const most = await page.evaluate(([number, look, frame]) => {
          const { screens, engine } = /** @type {any} */ (window).__pip;
          const story = screens.story;
          while (story.state.page < number) story.next();
          const found = { calls: 0, triangles: 0, quality: engine.preset };
          let waited = 0;
          // Past the last word, so that what happens after it is seen too.
          for (let i = 0; i < 4000 && waited < 3; i += 1) {
            story.update(frame);
            // The game is played while it is looked at.
            if (story.state.holding && i % 45 === 0) story.step();
            // Who reads alone is waited for at the end of each part of a page.
            if (story.state.waiting) story.next();
            if (story.state.read) waited += frame;
            if (i % Math.round(look / frame)) continue;
            engine.render(true);
            found.calls = Math.max(found.calls, engine.renderer.info.render.calls);
            found.triangles = Math.max(found.triangles, engine.renderer.info.render.triangles);
          }
          return { ...found, read: story.state.read };
        }, [n, LOOK, FRAME]);
        console.log(`${quality} ${whom} page ${n + 1}: ${most.calls} draw calls, ${most.triangles} triangles`);
        assert.equal(most.quality, quality);
        assert.ok(most.read, `page ${n + 1} was read to its end`);
        if (most.calls > calls || most.triangles > triangles) over.push(`page ${n + 1}: ${most.calls} and ${most.triangles}`);
      }
      assert.deepEqual(over, []);
      assert.deepEqual(problems, []);
      await page.close();
    });
  }
}
