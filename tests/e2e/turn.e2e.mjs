/**
 * Turning the page with quick taps: a child who taps the arrow three times turns one page, and who leafs
 * at a normal pace is not held up. The taps are not awaited one by one, or a slow machine spreads them out.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { key, openTale, PHONE, rested, serveGame, stopClock, TABLET } from './game.mjs';

const game = serveGame();

/** The red tale at its first page, and a count of the taps that reach each arrow. */
async function opened(size) {
  const { page, problems } = await game.open(size);
  await stopClock(page);
  await openTale(page, 'self', 'red');
  await page.evaluate(() => {
    const counted = { next: 0, back: 0 };
    /** @type {any} */ (window).__turns = counted;
    for (const name of /** @type {const} */ (['next', 'back'])) {
      document.querySelector(`[data-key="${name}"]`).addEventListener('click', () => { counted[name] += 1; });
    }
  });
  return { page, problems };
}

/**
 * Five taps on one spot, one straight after the other: each is heard before the next finger lands, as
 * with a child. Sent all at once, the browser hands out five fingers before the first click.
 */
async function burst(page, name) {
  const box = await page.locator(key(name)).boundingBox();
  for (let i = 0; i < 5; i += 1) await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
}

const turns = (page) => page.evaluate(() => /** @type {any} */ (window).__turns);
const where = (page) => page.evaluate(() => {
  const { screens } = /** @type {any} */ (window).__pip;
  return { screen: screens.story?.state.screen ?? screens.screen, page: screens.story?.state.page };
});

for (const [name, size] of Object.entries({ phone: PHONE, tablet: TABLET })) {
  test(`a burst of taps turns once, forwards and back, ${name}`, async () => {
    const { page, problems } = await opened(size);
    await rested(page, 'next');
    await burst(page, 'next');
    assert.equal((await turns(page)).next, 1);
    // Who waits, as a parent who leafs does, goes on with one tap.
    await rested(page, 'next');
    await page.tap(key('next'), { force: true });
    assert.equal((await turns(page)).next, 2);
    await rested(page, 'back');
    await burst(page, 'back');
    assert.equal((await turns(page)).back, 1);
    assert.deepEqual(problems, []);
  });
}

test('the end does not take the taps that turned the last page', async () => {
  const { page, problems } = await opened(PHONE);
  // To the last part of the last page, without a finger: once to the end to count the turns, then one less.
  await page.evaluate(() => {
    const { story } = /** @type {any} */ (window).__pip.screens;
    let turned = 0;
    for (; turned < 99 && story.state.screen === 'story'; turned += 1) story.next();
    story.again();
    for (let i = 1; i < turned; i += 1) story.next();
  });
  // Longer than the arrows of the last page rest.
  await page.waitForTimeout(700);
  await page.tap(key('next'), { force: true });
  assert.equal((await where(page)).screen, 'end');
  await page.tap(key('to-wood'), { force: true });
  await page.tap(key('done'), { force: true });
  assert.equal((await where(page)).screen, 'end', 'the buttons of the end are still resting');
  await rested(page, 'to-wood');
  await page.tap(key('to-wood'), { force: true });
  assert.equal((await where(page)).screen, 'wood');
  assert.deepEqual(problems, []);
});
