/**
 * The start, the wood, a house that sleeps, a page of the story, the settings and the grown-ups corner, opened on the built game on a phone and a tablet (pips-engine,
 * tools/check/screens.mjs).
 * Run: npm run screens [-- webkit]
 */
import axe from 'axe-core';
import * as playwright from 'playwright';
import * as vite from 'vite';
import { screensCli } from 'pips-engine/check/screens.mjs';
import { answerGate } from 'pips-engine/testing/browser/gate.mjs';

await screensCli({
  root: new URL('..', import.meta.url),
  playwright,
  vite,
  axe,
  screens: {
    start: null,
    settings: { open: 'settings', until: '.modal' },
    // Behind the sum. The page is in the language of the browser the tool asks for, English.
    corner: async (page) => {
      await page.click('[data-key="settings"]');
      await page.click('[data-key="grownups"]');
      await answerGate(page, { locale: 'en' });
      await page.waitForSelector('.gate-sum', { state: 'detached' });
    },
    wood: async (page) => {
      await page.click('[data-key="go"]');
    },
    sleeping: async (page) => {
      await page.click('[data-key="go"]');
      await page.click('[data-key="house-cake"]');
    },
    // Pip walks there first. Without a voice in this language, the tale is read by oneself.
    story: async (page) => {
      await page.click('[data-key="go"]');
      await page.click('[data-key="house-red"]');
      await page.waitForSelector('body[data-screen="story"]');
    },
  },
});
