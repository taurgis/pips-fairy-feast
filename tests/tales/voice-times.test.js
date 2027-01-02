/** @file Every recording has a time for every shown word, and is silent where the book waits for a game. */

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loudAt, restAfter } from '../../src/core/clock.js';
import { setLocale, t } from '../../src/i18n/index.js';
import { TALES } from '../../src/tales/index.js';

const at = (path) => fileURLToPath(new URL(`../../${path}`, import.meta.url));

for (const { id, spoken = [] } of TALES) {
  await import(`../../src/tales/${id}/text.js`);
  const made = await import(`../../src/tales/${id}/tale.js`);
  const tale = Object.values(made).find((value) => value?.pages);
  for (const locale of ['nl', 'en', 'fr']) {
    const file = at(`src/tales/${id}/voice/${locale}.json`);
    if (!existsSync(file)) continue;
    const recorded = JSON.parse(readFileSync(file, 'utf8')).pages;

    test(`${id} in ${locale}: a time for every word, and silence where the voice waits`, () => {
      // The tale that has no `spoken` yet is still read in Dutch.
      if (spoken.length) assert.ok(spoken.includes(locale), 'the list of tales says it is read in this language');
      assert.equal(recorded.length, tale.pages.length);
      setLocale(locale);
      tale.pages.forEach((page, n) => {
        const times = recorded[n];
        const url = `public/voice/${id}/${locale}/${n}.mp3`;
        assert.ok(existsSync(at(url)), url);
        const words = page.lines.flatMap(([, key]) => t(key).split(' '));
        assert.equal(times.words.length, words.length, `page ${n + 1}: words`);
        assert.equal(times.lines.length, page.lines.length, `page ${n + 1}: sentences`);
        times.words.forEach(([start, end], i) => {
          assert.ok(end > start && start >= (times.words[i - 1]?.[0] ?? 0), `page ${n + 1}, word ${i + 1}: ${start} to ${end}`);
        });
        const { act } = page;
        if (!act) return;
        for (let line = Math.max(0, act.after); line <= act.after + (act.says ?? 0); line += 1) {
          if (line >= page.lines.length - 1 || line < 0 || act.after < 0) continue;
          const rest = restAfter(times, line);
          assert.equal(loudAt(times.loud, rest), 0, `page ${n + 1}: the voice cannot wait after sentence ${line + 1}`);
        }
      });
      setLocale('nl');
    });
  }
}
