/**
 * What the browser tests share: the built game on a fresh device. The server, the browser and the record
 * of what went wrong are pips-engine's test kit. Buttons are found by their `data-key`, never by their text.
 * PIP_SHOTS=<folder> keeps pictures.
 */
import { serveGame as serve } from 'pips-engine/testing/browser/game.mjs';

export { key, shot } from 'pips-engine/testing/browser/game.mjs';

export const PHONE = { width: 375, height: 667 };
export const TABLET = { width: 1024, height: 768 };
export const SMALL = { width: 320, height: 568 };
export const SIDEWAYS = { width: 667, height: 375 };

export const serveGame = () => serve({ saveKey: 'pip-fairy-feast.v1' });

/** The game's own loop stands still from here on: the test is the clock. */
export const stopClock = (page) => page.evaluate(() => {
  window.requestAnimationFrame = () => 0;
});

/**
 * Lets the game run, a picture at a time, until Pip is at the door and the tale is up, or `most` seconds passed.
 * The tale is fetched on the way, which takes time of its own.
 */
export const untilTale = (page, most = 30) => page.evaluate(async (frames) => {
  const { screens } = /** @type {any} */ (window).__pip;
  for (let i = 0; i < frames && screens.screen !== 'tale'; i += 1) {
    screens.update(1 / 30);
    if (i % 3 === 0) await new Promise((resolve) => setTimeout(resolve, 4));
  }
  return screens.screen;
}, most * 30);

/** From the start into the wood and to the house of a tale. @param {import('../../src/contracts.js').Way} [way] */
export async function openTale(page, way = 'self', tale = 'red') {
  if (await page.isVisible('[data-key="go"]')) {
    await page.click('[data-key="go"]');
    // The camera goes back to the whole wood: on a phone the far houses are off the picture until then.
    await page.evaluate(() => {
      for (let i = 0; i < 90; i += 1) /** @type {any} */ (window).__pip.screens.update(1 / 30);
    });
  }
  await page.evaluate((chosen) => /** @type {any} */ (window).__pip.state.change({ way: chosen }), way);
  // The names hang where their houses are only once the wood was drawn.
  await page.evaluate(() => {
    for (let i = 0; i < 30; i += 1) /** @type {any} */ (window).__pip.screens.update(1 / 30);
  });
  await page.click(`[data-key="house-${tale}"]`);
  const screen = await untilTale(page);
  if (screen !== 'tale') throw new Error(`the tale did not open: ${screen}`);
}

/**
 * Waits as a person does until a button that has just come counts (ui/book rests it). Polled by a timer:
 * `stopClock` has taken the frames away.
 */
export const rested = (page, name) => page.waitForFunction(
  (button) => !document.querySelector(`[data-key="${button}"]`).hasAttribute('data-settling'), name, { polling: 50 },
);
