/** The cover of the book: at four sizes, with no error and no other host, and a second time without a connection. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { key, PHONE, serveGame, shot, SIDEWAYS, SMALL, TABLET } from './game.mjs';

const game = serveGame();

for (const [name, size] of Object.entries({ small: SMALL, phone: PHONE, sideways: SIDEWAYS, tablet: TABLET })) {
  test(`the cover shows the tale and both ways to read it, ${name}`, async () => {
    const { page, problems } = await game.open(size);
    assert.ok((await page.textContent(key('name'))).startsWith('Roodkapje'));
    await page.waitForSelector('#loading.is-done', { state: 'attached' });
    for (const way of ['listen', 'self']) {
      const box = await page.locator(key(way)).boundingBox();
      assert.ok(box.height >= 44 && box.y + box.height <= size.height && box.x + box.width <= size.width, `${way} is whole and large enough`);
    }
    await shot(page, `start-${name}`);
    await page.tap(key('self'));
    await page.waitForFunction(() => window.__pip.story.state.screen === 'story');
    await shot(page, `story-${name}`);
    await page.tap(key('home'));
    assert.equal(await page.evaluate(() => window.__pip.story.state.screen), 'start');
    assert.deepEqual(problems, []);
    await page.close();
  });
}

test('after one visit the game opens without a connection', async () => {
  const { page, problems } = await game.open(PHONE);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.context().setOffline(true);
  await page.reload();
  await page.waitForFunction(() => window.__pip);
  assert.ok((await page.textContent(key('name'))).startsWith('Roodkapje'));
  assert.deepEqual(problems, []);
  await page.close();
});
