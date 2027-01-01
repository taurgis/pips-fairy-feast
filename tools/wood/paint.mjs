/**
 * @file Paints the pictures of the wood: `npm run paint`, or `npm run paint -- things wide tall` for some of
 * them. The browser draws them, from `atlas.js` and `ground.js`; `cells.js` says where everything lies.
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../../', import.meta.url));
const only = process.argv.slice(2);
const wanted = (name) => !only.length || only.includes(name);

const server = await createServer({ root, server: { port: 5198, hmr: false }, logLevel: 'error' });
await server.listen();
const base = `http://localhost:5198${server.config.base}`;
const browser = await chromium.launch();
const page = await browser.newPage();
page.on('pageerror', (error) => console.error(error.message));
await page.route('**/blank.html', (request) => request.fulfill({ contentType: 'text/html', body: '<html></html>' }));
await page.goto(`${base}blank.html`);
mkdirSync(`${root}public/wood`, { recursive: true });

function save(name, url) {
  const data = Buffer.from(url.split(',')[1], 'base64');
  writeFileSync(`${root}public/wood/${name}.webp`, data);
  console.log(`${name}: ${Math.round(data.length / 1024)} kB`);
}

if (wanted('things')) {
  const made = await page.evaluate(async (at) => {
    const { atlas, SIZE } = await import(`${at}tools/wood/atlas.js`);
    const { grade } = await import(`${at}tools/wood/grade.js`);
    const sheet = atlas();
    return { url: grade(sheet.canvas).toDataURL('image/webp', 0.86), cells: sheet.cells, size: SIZE };
  }, base);
  save('things', made.url);
  const cells = Object.entries(made.cells).map(([name, cell]) => `  ${name}: [${cell.slice(0, 4).join(', ')}],`);
  writeFileSync(`${root}src/render/wood/cells.js`, `/** @file Where each painted thing is on \`public/wood/things.webp\`: \`[x, y, width, height]\` in pixels. Written by the painter in \`tools/wood\`: do not edit. */

export const SIZE = ${made.size};

/** @type {Record<string, number[]>} */
export const CELLS = {
${cells.join('\n')}
};
`);
}

if (wanted('land')) {
  const made = await page.evaluate(async (at) => {
    const { land, meadow, track } = await import(`${at}tools/wood/land.js`);
    const { grade } = await import(`${at}tools/wood/grade.js`);
    const sheet = land();
    const deep = ['deep', 'trunk', 'trunk2'].map((name) => sheet.cells[name]);
    return { url: grade(sheet.canvas, deep).toDataURL('image/webp', 0.86), cells: sheet.cells, meadow: grade(meadow()).toDataURL('image/webp', 0.8), track: grade(track()).toDataURL('image/webp', 0.84) };
  }, base);
  save('land', made.url);
  save('meadow', made.meadow);
  save('track', made.track);
  const cells = Object.entries(made.cells).map(([name, cell]) => `  ${name}: [${cell.join(', ')}],`);
  writeFileSync(`${root}src/render/land/cells.js`, `/** @file Where each painted thing is on \`public/wood/land.webp\`: \`[x, y, width, height]\` in pixels. Written by the painter in \`tools/wood\`: do not edit. */

/** @type {Record<string, number[]>} */
export const LAND = {
${cells.join('\n')}
};
`);
}

if (wanted('indoors')) {
  const made = await page.evaluate(async (at) => {
    const { indoors, SIZE } = await import(`${at}tools/wood/indoors.js`);
    const { boards, lime, wall } = await import(`${at}tools/wood/walls.js`);
    const sheet = indoors();
    return { url: sheet.canvas.toDataURL('image/webp', 0.86), cells: sheet.cells, size: SIZE, wall: wall().toDataURL('image/webp', 0.84), boards: boards().toDataURL('image/webp', 0.84), lime: lime().toDataURL('image/webp', 0.84) };
  }, base);
  save('indoors', made.url);
  save('wall', made.wall);
  save('boards', made.boards);
  save('lime', made.lime);
  const cells = Object.entries(made.cells).map(([name, cell]) => `  ${name}: [${cell.join(', ')}],`);
  mkdirSync(`${root}src/render/room`, { recursive: true });
  writeFileSync(`${root}src/render/room/cells.js`, `/** @file Where each painted thing is on \`public/wood/indoors.webp\`: \`[x, y, width, height]\` in pixels. Written by the painter in \`tools/wood\`: do not edit. */

export const SIZE = [${made.size.join(', ')}];

/** @type {Record<string, number[]>} */
export const INDOORS = {
${cells.join('\n')}
};
`);
}

for (const name of ['wide', 'tall'].filter(wanted)) {
  save(name, await page.evaluate(async ([at, layout]) => {
    const { ground } = await import(`${at}tools/wood/ground.js`);
    const { HOUSES } = await import(`${at}src/render/wood/houses/index.js`);
    const doors = Object.fromEntries(Object.entries(HOUSES).map(([id, make]) => [id, make('before').door]));
    return ground(layout, doors).toDataURL('image/webp', 0.84);
  }, [base, name]));
}
await browser.close();
await server.close();
