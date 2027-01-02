/**
 * @file Films a page of a tale on the built game as rows of pictures, each with its second and its sentence. A hand plays
 * the games as the hint shows them. The audits in docs/audit/ give the second of each finding, and this shows it.
 * The sheets land in film/, which is not in the repository.
 *
 *   npm run build                                     once after each change
 *   npm run film -- cake 9                            page 9, a picture every half second
 *   npm run film -- cake 1-13 --every 1               the whole tale
 *   npm run film -- cake 9 --from 16 --to 19 --every 0.1 --crop 0.5,0.25,0.5,0.75
 *   npm run film -- cake 9 --full 17.5,19             whole pictures of the screen, with the text, twice as sharp
 *
 *   --size phone      tablet 1024x768 (else), phone 375x667, side 667x375, small 320x568
 *   --calm            with the calm version on
 *   --play none       nobody touches; step: the game goes on by itself; hand: the finger plays (else)
 *   --finger "2:down@0.5,0.6;3:up"   a finger of your own: second, down, move, up or step, and where (0 to 1)
 *   --read red,pigs   which tales were read before (else all tales before this one)
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { launch, servePreview } from 'pips-engine/testing/browser/game.mjs';
import { fakeSound, makeFilm, makeSheet, openTale } from './film/page.mjs';

const text = (value) => ({ type: /** @type {const} */ ('string'), default: value });
const { values: ask, positionals: [tale = 'red', pages = '1'] } = parseArgs({
  allowPositionals: true,
  options: {
    size: text('tablet'),
    calm: { type: 'boolean', default: false },
    play: text('hand'),
    finger: { type: 'string' },
    from: text('0'),
    to: text('999'),
    every: text('0.5'),
    crop: { type: 'string' },
    full: { type: 'string' },
    cols: text('3'),
    rows: text('4'),
    cell: { type: 'string' },
    read: { type: 'string' },
    quality: text('high'),
    out: text('film'),
  },
});
const SIZES = { tablet: [1024, 768], phone: [375, 667], side: [667, 375], small: [320, 568] };
const TALES = ['red', 'pigs', 'bears', 'cake', 'band', 'feast'];
if (!SIZES[ask.size] || !TALES.includes(tale)) throw new Error(`Give a tale (${TALES.join(', ')}) and a size (${Object.keys(SIZES).join(', ')}).`);
const [width, height] = SIZES[ask.size];
const [first, last = first] = pages.split('-').map(Number);
const numbers = (list) => list.split(',').map(Number);
const read = ask.read === undefined ? TALES.slice(0, TALES.indexOf(tale)) : ask.read.split(',').filter(Boolean);
const script = ask.finger?.split(';').map((one) => {
  const [t, rest] = one.split(':');
  const [what, at = '0,0'] = rest.split('@');
  const [x, y] = numbers(at);
  return { t: Number(t), what, x, y };
});

mkdirSync(ask.out, { recursive: true });
const server = await servePreview();
const browser = await launch();
const context = await browser.newContext({
  viewport: { width, height },
  deviceScaleFactor: ask.full || ask.crop ? 2 : 1,
  hasTouch: true,
  locale: 'nl-NL',
  serviceWorkers: 'block',
});
if (ask.size === 'side') {
  // A phone on its side, not a low window.
  await context.addInitScript(() => {
    Object.defineProperty(window.screen, 'width', { get: () => 768 });
    Object.defineProperty(window.screen, 'height', { get: () => 1024 });
  });
}
await context.addInitScript(fakeSound);
const page = await context.newPage();
page.on('pageerror', (error) => console.error('PAGE ERROR', error.message));
await page.goto(server.resolvedUrls.local[0]);
await page.waitForFunction(() => /** @type {any} */ (window).__pip);
await page.waitForFunction(() => document.getElementById('loading')?.classList.contains('is-done') ?? true);
await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
await page.click('[data-key="go"]');
const screen = await page.evaluate(openTale, [tale, first - 1, ask.calm, read, ask.quality]);
if (screen !== 'tale') throw new Error(`The tale did not open: ${screen}`);
await page.evaluate(makeFilm, /** @type {any} */ ([ask.play, script ?? null]));

const name = (number, end) => `${ask.out}/${tale}-p${String(number).padStart(2, '0')}-${ask.size}${ask.calm ? '-calm' : ''}-${end}`;
for (const second of ask.full ? numbers(ask.full) : []) {
  await page.evaluate(async (t) => {
    await /** @type {any} */ (window).__film.to(t);
    /** @type {any} */ (window).__pip.engine.render(true);
  }, second);
  const path = name(first, `${second}s.png`);
  await page.screenshot({ path });
  console.log(path);
}
for (let number = first; number <= last && !ask.full; number += 1) {
  let at = Number(ask.from);
  let more = true;
  for (let part = 1; more; part += 1) {
    const sheet = await page.evaluate(makeSheet, [
      at, Number(ask.to), Number(ask.every), Number(ask.cols), Number(ask.rows), ask.cell ? Number(ask.cell) : null, ask.crop ? numbers(ask.crop) : null,
    ]);
    ({ at, more } = sheet);
    if (!sheet.picture) break;
    const path = name(number, `${String(part).padStart(2, '0')}.jpg`);
    writeFileSync(path, Buffer.from(sheet.picture.split(',')[1], 'base64'));
    console.log(path);
  }
}
await browser.close();
await server.close();
