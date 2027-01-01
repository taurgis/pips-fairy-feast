/**
 * The start and the wood: at four sizes, with every button whole and large enough, no name over another or
 * over a door, no error and no other host. A house that sleeps answers in a friendly way, to its name and
 * to a finger on the picture.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { key, PHONE, serveGame, shot, SIDEWAYS, SMALL, stopClock, TABLET } from './game.mjs';

const game = serveGame();
const HOUSES = ['red', 'pigs', 'bears', 'cake', 'band', 'feast'];

/** The game's own time, without waiting for it. */
const pass = (page, seconds) => page.evaluate((frames) => {
  const { screens, engine } = /** @type {any} */ (window).__pip;
  for (let i = 0; i < frames; i += 1) screens.update(1 / 30);
  engine.camera.updateMatrixWorld();
}, Math.round(seconds * 30));

/** Whether a button is all in the picture and large enough for a child's finger. */
async function whole(page, name, size, least = 44, within = '') {
  const box = await page.locator(`${within}${key(name)}`).boundingBox();
  assert.ok(box, `${name} is there`);
  const inside = box.x >= -1 && box.y >= -1 && box.x + box.width <= size.width + 1 && box.y + box.height <= size.height + 1;
  assert.ok(box.height >= least - 0.5 && box.width >= least - 0.5 && inside, `${name} is whole and large enough: ${JSON.stringify(box)}`);
  return box;
}

for (const [name, size] of Object.entries({ small: SMALL, phone: PHONE, sideways: SIDEWAYS, tablet: TABLET })) {
  test(`the start leads into the wood with six houses, ${name}`, async () => {
    const { page, problems } = await game.open(size);
    await page.waitForSelector('#loading.is-done', { state: 'attached' });
    assert.ok((await page.textContent(key('name'))).length > 5);
    await whole(page, 'go', size);
    for (const id of ['language', 'fullscreen', 'sound', 'settings']) await whole(page, id, size, 44, '.home ');
    await shot(page, `start-${name}`);
    await stopClock(page);
    await page.tap(key('go'));
    await pass(page, 4);
    const boxes = [];
    for (const id of HOUSES) boxes.push([id, await whole(page, `house-${id}`, size)]);
    // The start has a button for the sound too: these are the wood's own.
    for (const id of ['wood-home', 'way', 'fullscreen', 'sound']) await whole(page, id, size, 44, '.wood-bar ');
    for (const [i, [one, a]] of boxes.entries()) {
      for (const [other, b] of boxes.slice(i + 1)) {
        const apart = a.x + a.width <= b.x + 1 || b.x + b.width <= a.x + 1 || a.y + a.height <= b.y + 1 || b.y + b.height <= a.y + 1;
        assert.ok(apart, `the names of ${one} and ${other} do not overlap`);
      }
    }
    // A finger on the door of a house reaches the picture, and that house answers.
    const covered = await page.evaluate(() => {
      const { wood, engine } = /** @type {any} */ (window).__pip;
      return Object.entries(wood.tags()).filter(([id, { door }]) => [door.top, (door.top + door.foot) / 2, door.foot]
        .some((y) => document.elementFromPoint(door.x, y) !== engine.canvas || wood.touch(door.x, y) !== id)).map(([id]) => id);
    });
    assert.deepEqual(covered, [], 'every door is free');
    // Every house says its tale and how it stands, for a screen reader too.
    assert.match(await page.getAttribute(key('house-red'), 'aria-label'), /Roodkapje, hier brandt licht/);
    assert.match(await page.getAttribute(key('house-pigs'), 'aria-label'), /^De drie biggetjes$/);
    assert.match(await page.getAttribute(key('house-cake'), 'aria-label'), /^Hans en Grietje$/);
    assert.match(await page.getAttribute(key('house-band'), 'aria-label'), /^De Bremer stadsmuzikanten$/);
    assert.match(await page.getAttribute(key('house-feast'), 'aria-label'), /nog niet klaar/);
    await shot(page, `wood-${name}`);
    await page.tap(key('wood-home'));
    await whole(page, 'go', size);
    assert.deepEqual(problems, []);
    await page.close();
  });
}

test('a finger on the picture of a house sends Pip there', async () => {
  const { page, problems } = await game.open(PHONE);
  await page.waitForSelector('#loading.is-done', { state: 'attached' });
  await stopClock(page);
  await page.tap(key('go'));
  await pass(page, 4);
  const { x, y } = await page.evaluate(() => {
    const { door } = /** @type {any} */ (window).__pip.wood.tags().cake;
    return { x: door.x, y: (door.top + door.foot) / 2 };
  });
  await page.touchscreen.tap(x, y);
  await pass(page, 20);
  assert.equal(await page.evaluate(() => /** @type {any} */ (window).__pip.wood.spot), 'cake');
  assert.deepEqual(problems, []);
  await page.close();
});

test('when the painted wood does not come, the game starts with a bare one and fetches it again', async () => {
  // Without a worker, which would hand out the pictures it kept.
  const { context, page, problems } = await game.open(PHONE, undefined, { serviceWorkers: 'block' });
  await context.route('**/wood/*.webp', (route) => route.abort());
  await page.reload();
  await page.waitForSelector('#loading.is-done', { state: 'attached' });
  await stopClock(page);
  const calls = () => page.evaluate(() => {
    const { engine } = /** @type {any} */ (window).__pip;
    engine.render(true);
    return engine.renderer.info.render.calls;
  });
  const bare = await calls();
  await context.unroute('**/wood/*.webp');
  const fetched = page.waitForResponse('**/wood/things.webp');
  await page.tap(key('go'));
  await fetched;
  await page.tap(key('wood-home'));
  await page.waitForFunction((least) => {
    const { engine } = /** @type {any} */ (window).__pip;
    engine.render(true);
    return engine.renderer.info.render.calls > least;
  }, bare, { polling: 100 });
  assert.deepEqual(problems.filter((text) => !text.startsWith('Failed to load resource')), []);
  await page.close();
});

test('a house that sleeps answers, and Pip goes there and stays in the wood', async () => {
  const { page, problems } = await game.open(PHONE);
  await stopClock(page);
  await page.tap(key('go'));
  await pass(page, 4);
  await page.tap(key('house-feast'));
  assert.match(await page.textContent(key('say')), /slapen/);
  // Another tap on the way only makes him hurry.
  await page.tap(key('house-red'), { force: true });
  await pass(page, 20);
  const where = await page.evaluate(() => {
    const { screens, wood } = /** @type {any} */ (window).__pip;
    return { screen: screens.screen, walking: wood.walking, spot: wood.spot };
  });
  assert.deepEqual(where, { screen: 'wood', walking: false, spot: 'feast' });
  assert.deepEqual(problems, []);
  await page.close();
});
