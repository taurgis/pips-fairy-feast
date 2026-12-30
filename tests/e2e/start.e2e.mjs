/** The first screen: Pip on his floor answers a tap and a key, at four sizes, with no error and no other host. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { key, PHONE, serveGame, shot, SIDEWAYS, SMALL, TABLET } from './game.mjs';

const game = serveGame();

const pose = (page) => page.evaluate(() => window.__pip.stage.pose);

for (const [name, size] of Object.entries({ small: SMALL, phone: PHONE, sideways: SIDEWAYS, tablet: TABLET })) {
  test(`the name is shown and Pip answers a tap, ${name}`, async () => {
    const { page, problems } = await game.open(size);
    assert.equal(await page.textContent(key('name')), 'Pip’s Fairy Feast');
    await page.waitForSelector('#loading.is-done', { state: 'attached' });
    await shot(page, `start-${name}`);
    assert.equal(await pose(page), 'idle');
    // Anywhere on the picture counts: a finger never has to aim.
    await page.touchscreen.tap(20, size.height / 2);
    await page.waitForFunction(() => window.__pip.stage.pose !== 'idle', null, { timeout: 30_000 });
    assert.deepEqual(problems, []);
    await page.close();
  });
}

test('a keyboard reaches Pip too', async () => {
  const { page, problems } = await game.open(PHONE);
  await page.focus(key('hello'));
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__pip.stage.pose !== 'idle', null, { timeout: 30_000 });
  assert.deepEqual(problems, []);
  await page.close();
});

test('after one visit the game opens without a connection', async () => {
  const { page, problems } = await game.open(PHONE);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.context().setOffline(true);
  await page.reload();
  await page.waitForFunction(() => window.__pip);
  assert.equal(await page.textContent(key('name')), 'Pip’s Fairy Feast');
  assert.deepEqual(problems, []);
  await page.close();
});
