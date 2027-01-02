/**
 * @file Shows figures without a tale: a row each, with front, turned, side and back at rest and then a movement in
 * steps, and prints what each costs. Put an old and a new one under each other before and after a change of a body.
 * The sheet lands in film/, which is not in the repository.
 *
 *   npm run figures                               everybody, walking
 *   npm run figures -- red new-red                two of them under each other
 *   npm run figures -- new-hans --act jump --every 0.1 --steps 10
 *   npm run figures -- new-hans --act sit --calm
 *   npm run figures -- new-hans --act sit --turn 90    the movement seen from the side
 *   npm run figures -- new-red --quality saver    high (else), balanced or saver
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const text = (value) => ({ type: /** @type {const} */ ('string'), default: value });
const { values: ask, positionals: wanted } = parseArgs({
  allowPositionals: true,
  options: {
    act: text('walk'),
    steps: text('6'),
    every: text('0.14'),
    turn: text('0'),
    cell: text('200'),
    quality: text('high'),
    out: text('film/figures.png'),
    calm: { type: 'boolean', default: false },
  },
});
const cell = Number(ask.cell);

const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'error', optimizeDeps: { entries: ['tools/figures/index.html'] }, server: { port: 0, host: '127.0.0.1' } });
await server.listen();
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: cell, height: Math.round(cell * 1.35) } });
  page.on('pageerror', (e) => console.error(e.message));
  await page.goto(`${server.resolvedUrls.local[0]}tools/figures/index.html`);
  await page.waitForFunction('window.figures');
  const names = await page.evaluate('window.figures.names');
  const unknown = wanted.filter((name) => !names.includes(name));
  if (unknown.length) throw new Error(`Not known: ${unknown.join(', ')}. Choose from: ${names.join(', ')}`);
  await page.evaluate((q) => window['figures'].setDetail(q), ask.quality);
  const rows = [];
  for (const name of wanted.length ? wanted : names) {
    const row = await page.evaluate(([who, how]) => window['figures'].row(who, how), [
      name,
      { act: ask.act, steps: Number(ask.steps), every: Number(ask.every), cell, calm: ask.calm, turn: (Number(ask.turn) * Math.PI) / 180 },
    ]);
    console.log(`${name.padEnd(16)} ${row.triangles} triangles, ${row.meshes} meshes, ${row.bones} bones (${ask.quality})`);
    rows.push(row.picture);
  }
  const sheet = await page.evaluate(async (pictures) => {
    const images = pictures.map((src) => Object.assign(new Image(), { src }));
    await Promise.all(images.map((i) => i.decode()));
    const canvas = document.createElement('canvas');
    canvas.width = images[0].width;
    canvas.height = images[0].height * images.length;
    images.forEach((image, i) => canvas.getContext('2d').drawImage(image, 0, i * image.height));
    return canvas.toDataURL('image/png');
  }, rows);
  mkdirSync('film', { recursive: true });
  writeFileSync(ask.out, Buffer.from(sheet.split(',')[1], 'base64'));
  console.log(ask.out);
} finally {
  await browser.close();
  await server.close();
}
