/**
 * The budget of docs/architecture.md section 6: draw calls and triangles of a picture, for each quality, at
 * the fullest moment of every page, with its game. Counts, not frames per second: nobody measured an iPad.
 * When it is over, make the picture lighter; the budget is not raised without asking the owner.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { RED } from '../../src/tales/red/tale.js';
import { key, serveGame, TABLET } from './game.mjs';

const game = serveGame();
/** Draw calls and triangles a picture may take, shadow and line passes included. */
const BUDGET = { high: [80, 200_000], balanced: [60, 100_000], saver: [40, 40_000] };
/** Story time between two looks, and in one frame, in seconds. */
const LOOK = 0.5;
const FRAME = 1 / 30;

for (const [quality, [calls, triangles]] of Object.entries(BUDGET)) {
  test(`every page on ${quality} stays under ${calls} draw calls and ${triangles} triangles`, async () => {
    const { page, problems } = await game.open(TABLET);
    await page.evaluate((name) => /** @type {any} */ (window).__pip.state.change({ quality: name }), quality);
    await page.reload();
    await page.waitForFunction(() => /** @type {any} */ (window).__pip);
    await page.click(key('self'));
    const over = [];
    for (let n = 0; n < RED.pages.length; n += 1) {
      const most = await page.evaluate(([number, look, frame]) => {
        const { story, engine } = /** @type {any} */ (window).__pip;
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
      console.log(`${quality} page ${n + 1}: ${most.calls} draw calls, ${most.triangles} triangles`);
      assert.equal(most.quality, quality);
      assert.ok(most.read, `page ${n + 1} was read to its end`);
      if (most.calls > calls || most.triangles > triangles) over.push(`page ${n + 1}: ${most.calls} and ${most.triangles}`);
    }
    assert.deepEqual(over, []);
    assert.deepEqual(problems, []);
    await page.close();
  });
}
