/**
 * The first screen, opened on the built game on a phone and a tablet (pips-engine, tools/check/screens.mjs).
 * Run: npm run screens [-- webkit]
 */
import axe from 'axe-core';
import * as playwright from 'playwright';
import * as vite from 'vite';
import { screensCli } from 'pips-engine/check/screens.mjs';

await screensCli({
  root: new URL('..', import.meta.url),
  playwright,
  vite,
  axe,
  screens: { start: null },
});
