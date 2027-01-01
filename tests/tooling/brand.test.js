/** @file The drawings of the game: one drawing each, made by `npm run images`. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BOXES, drawings, iconSvg } from '../../tools/brand/art.mjs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

test('index.html holds the drawings as tools/brand/art.mjs makes them (npm run images)', () => {
  assert.ok(read('index.html').includes(drawings()));
  assert.equal(read('public/favicon.svg'), iconSvg({ rounded: true }));
});

test('every screen shows the whole of each drawing', () => {
  const html = read('index.html');
  assert.equal(html.split(`class="brand-pip" viewBox="${BOXES.pip}"`).length, 3);
  assert.ok(html.includes(`class="brand-name" viewBox="${BOXES.name}"`));
  const screens = read('src/ui/base/brand.js');
  assert.ok(screens.includes(`'${BOXES.pip}'`));
  assert.ok(screens.includes(`'${BOXES.name}'`));
});
