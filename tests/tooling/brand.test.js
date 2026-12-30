/** @file The drawing of the loading screen: one drawing, made by `npm run images`. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BOX, drawings, iconSvg } from '../../tools/brand/art.mjs';

const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');

test('index.html holds the drawing as tools/brand/art.mjs makes it (npm run images)', () => {
  assert.ok(html.includes(drawings()));
  assert.equal(readFileSync(new URL('../../public/favicon.svg', import.meta.url), 'utf8'), iconSvg({ rounded: true }));
});

test('every screen shows the whole drawing', () => {
  assert.equal(html.split(`class="brand-pip" viewBox="${BOX}"`).length, 3);
});
