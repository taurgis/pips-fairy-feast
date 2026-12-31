/**
 * The start, the wood, a house that sleeps and a page of the story, opened on the built game on a phone and a tablet (pips-engine,
 * tools/check/screens.mjs).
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
  screens: {
    start: null,
    wood: async (page) => {
      await page.click('[data-key="go"]');
    },
    sleeping: async (page) => {
      await page.click('[data-key="go"]');
      await page.click('[data-key="house-bears"]');
    },
    // Pip walks there first. Without a voice in this language, the tale is read by oneself.
    story: async (page) => {
      await page.click('[data-key="go"]');
      await page.click('[data-key="house-red"]');
      await page.waitForSelector('body[data-screen="story"]');
    },
  },
});
