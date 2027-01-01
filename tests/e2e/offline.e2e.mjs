/**
 * The game as it is online, under its own folder, from a server of its own: a tale that was opened once
 * plays without a connection, sound included, so do all after “Keep all tales”, and a new version takes
 * over on the tap on a house.
 * PIP_BROWSER=webkit runs it in Safari's engine.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, rm } from 'node:fs/promises';
import * as playwright from 'playwright';
import { answerGate } from 'pips-engine/testing/browser/gate.mjs';
import { nextVersion, serveFolder } from 'pips-engine/testing/browser/update.mjs';
import { TALES } from '../../src/tales/index.js';
import { key, openTale, PHONE, SIDEWAYS, SMALL, stopClock, TABLET, untilTale } from './game.mjs';

const BASE = '/pips-fairy-feast/';
const ENGINE = process.env.PIP_BROWSER === 'webkit' ? 'webkit' : 'chromium';
const launch = () => (ENGINE === 'webkit'
  ? playwright.webkit.launch()
  : playwright.chromium.launch({ executablePath: process.env.PIP_CHROMIUM || undefined }));

/** A first visit on a fresh device, with the worker in charge of the page. */
async function visit(browser, url) {
  const context = await browser.newContext({ viewport: PHONE, hasTouch: true, locale: 'nl-NL' });
  await context.addInitScript(() => {
    window.__PIP_TEST__ = { attach: (api) => { window.__pip = api; } };
  });
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (error) => problems.push(error.message));
  await page.goto(url);
  await page.waitForFunction(() => window.__pip);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.reload();
  await page.waitForFunction(() => window.__pip && navigator.serviceWorker.controller);
  return { context, page, problems };
}

/** Lets the tale run by the clock of its sound, `seconds` of them. */
const listen = (page, seconds) => page.evaluate(async (frames) => {
  const { screens } = /** @type {any} */ (window).__pip;
  for (let i = 0; i < frames; i += 1) {
    screens.update(1 / 10);
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  return screens.story.state;
}, seconds * 10);

const kept = (page) => page.evaluate(async () => (await (await caches.open('pips-fairy-feast-voice')).keys()).length);

test(`a tale that was opened once plays without a connection, sound included (${ENGINE})`, { timeout: 180_000 }, async () => {
  const site = await serveFolder(BASE);
  const browser = await launch();
  try {
    const { context, page, problems } = await visit(browser, site.url);
    await stopClock(page);
    await page.tap(key('go'));
    await page.tap(key('house-red'));
    assert.equal(await untilTale(page), 'tale');
    // The first page at once, the others after it.
    const recorded = (await readdir('public/voice/red/nl')).filter((name) => name.endsWith('.mp3')).length;
    for (const until = Date.now() + 30_000; (await kept(page)) < recorded;) {
      assert.ok(Date.now() < until, `every page of sound is kept (${await kept(page)})`);
      await page.waitForTimeout(200);
    }

    // No server is no connection. Playwright's own offline switch also cuts the worker off in WebKit.
    await site.close();
    await page.reload();
    await page.waitForFunction(() => window.__pip);
    await stopClock(page);
    await page.tap(key('go'));
    await page.tap(key('house-red'));
    assert.equal(await untilTale(page), 'tale');
    const first = await listen(page, 4);
    assert.ok(first.at > 1.5, `the voice reads the first page (${first.at} s)`);
    await page.tap(key('next'), { force: true });
    const second = await listen(page, 4);
    assert.equal(second.page, 1);
    assert.ok(second.at > 1.5, `and the next one (${second.at} s)`);
    assert.deepEqual(problems, []);
    await context.close();
  } finally {
    await browser.close();
    await site.close();
  }
});

test(`after “Keep all tales” every tale is read aloud without a connection (${ENGINE})`, { timeout: 420_000 }, async () => {
  const made = TALES.filter((tale) => tale.load).map((tale) => tale.id);
  let recorded = 0;
  for (const id of made) recorded += (await readdir(`public/voice/${id}/nl`)).filter((name) => name.endsWith('.mp3')).length;
  const site = await serveFolder(BASE);
  const browser = await launch();
  try {
    const { context, page, problems } = await visit(browser, site.url);
    await page.tap(key('settings'));
    await page.tap(key('grownups'));
    await answerGate(page, { locale: 'nl' });
    await page.tap(key('tab-game'));
    await page.tap(key('keep-tales'));
    await page.waitForSelector(key('keep-tales'), { state: 'hidden', timeout: 120_000 });
    assert.equal(await kept(page), recorded, 'every page of every tale is kept');

    await site.close();
    for (const id of made) {
      await page.reload();
      await page.waitForFunction(() => window.__pip);
      await stopClock(page);
      await openTale(page, 'aloud', id);
      const heard = await listen(page, 4);
      assert.ok(heard.at > 1.5, `the voice reads ${id} (${heard.at} s)`);
    }
    assert.deepEqual(problems, []);
    await context.close();
  } finally {
    await browser.close();
    await site.close();
  }
});

test(`without a connection a tale that was never opened says so, and reading it yourself works (${ENGINE})`, { timeout: 120_000 }, async () => {
  const site = await serveFolder(BASE);
  const browser = await launch();
  try {
    const { context, page, problems } = await visit(browser, site.url);
    await site.close();
    await stopClock(page);
    await page.tap(key('go'));
    await page.tap(key('house-red'));
    assert.equal(await untilTale(page, 12), 'wood');
    assert.match(await page.textContent(key('say')), /internet/);
    await page.tap(key('way'));
    await page.tap(key('house-red'));
    assert.equal(await untilTale(page), 'tale');
    // WebKit reports the worker's own failed fetch of a sound that is not there on the page; that is all.
    assert.deepEqual(problems.filter((line) => !line.includes('voice/red/')), []);
    await context.close();
  } finally {
    await browser.close();
    await site.close();
  }
});

test(`a new version shows itself with a bar on the start, and the bar takes it (${ENGINE})`, { timeout: 120_000 }, async () => {
  const site = await serveFolder(BASE);
  const next = await nextVersion();
  const browser = await launch();
  try {
    const { context, page, problems } = await visit(browser, site.url);
    await page.evaluate(() => {
      window.__samePage = true;
    });
    assert.equal(await page.isVisible(key('update')), false);

    site.folder = next;
    await page.evaluate(() => navigator.serviceWorker.getRegistration().then((found) => found.update()));
    await page.waitForSelector(key('update'), { timeout: 30_000 });
    assert.ok(await page.evaluate(() => window.__samePage), 'nothing happens before the tap');
    // The bar has its stylesheet, and hides neither the name nor Play, also on a tablet.
    for (const size of [TABLET, SMALL, SIDEWAYS, PHONE]) {
      await page.setViewportSize(size);
      const seen = await page.evaluate(() => {
        const box = (name) => document.querySelector(name).getBoundingClientRect();
        const bar = box('.update-banner');
        const over = (other) => bar.bottom > other.top && bar.top < other.bottom && bar.right > other.left && bar.left < other.right;
        return {
          border: getComputedStyle(document.querySelector('.update-banner')).borderTopWidth,
          font: getComputedStyle(document.querySelector('.update-button')).fontFamily === getComputedStyle(document.body).fontFamily,
          inView: bar.top >= 0 && bar.bottom <= window.innerHeight,
          over: ['.home-top', '.home-title .wordmark', '[data-key="go"]'].filter((name) => over(box(name))),
        };
      });
      assert.deepEqual(seen, { border: '3px', font: true, inView: true, over: [] }, `the bar at ${size.width}x${size.height}`);
    }
    await page.tap(key('update'));
    await page.waitForFunction(() => window.__pip && !window.__samePage && document.querySelector('meta[name="next-version"]'));
    assert.deepEqual(problems, []);
    await context.close();
  } finally {
    await browser.close();
    await site.close();
    await rm(next, { recursive: true, force: true });
  }
});

test(`a new version takes over on the tap on a house, and nothing is lost (${ENGINE})`, { timeout: 120_000 }, async () => {
  const site = await serveFolder(BASE);
  const next = await nextVersion();
  const browser = await launch();
  try {
    const { context, page, problems } = await visit(browser, site.url);
    await page.evaluate(() => {
      const { state } = /** @type {any} */ (window).__pip;
      state.finished('red');
      state.change({ way: 'self' });
      window.__samePage = true;
    });
    await page.tap(key('go'));

    site.folder = next;
    await page.evaluate(() => navigator.serviceWorker.getRegistration().then((found) => found.update()));
    for (const until = Date.now() + 30_000; !(await page.evaluate(() => navigator.serviceWorker.getRegistration().then((found) => Boolean(found.waiting))));) {
      assert.ok(Date.now() < until, 'the new version waits');
      await page.waitForTimeout(100);
    }
    // Another tab, or an iPad that stopped the page half way: the new worker takes over under this one.
    await page.evaluate(async () => {
      const taken = new Promise((resolve) => navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true }));
      (await navigator.serviceWorker.getRegistration()).waiting.postMessage({ type: 'SKIP_WAITING' });
      await taken;
    });
    await page.waitForTimeout(3000);
    assert.ok(await page.evaluate(() => window.__samePage), 'no reload while somebody looks');

    await page.tap(key('house-red'));
    await page.waitForFunction(() => window.__pip && !window.__samePage && document.querySelector('meta[name="next-version"]'));
    const save = await page.evaluate(() => /** @type {any} */ (window).__pip.state.save);
    assert.deepEqual([save.read, save.way], [['red'], 'self']);
    assert.deepEqual(problems, []);
    await context.close();
  } finally {
    await browser.close();
    await site.close();
    await rm(next, { recursive: true, force: true });
  }
});
