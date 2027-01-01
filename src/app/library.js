/**
 * @file Fetches a tale when its house is tapped: its code, and the sound of the page it opens at; the rest of
 * the sound comes after. What was fetched once is kept, so that the tale plays without a connection.
 */

import { getLocale } from '../i18n/index.js';
import { fetchLand, fetchRoom } from '../render/pictures.js';
import { stamp } from '../shared/stamp.js';
import { VOICE_CACHE } from '../shared/voice-cache.js';

/**
 * The same tale, with a mark of each recording in its address: a new recording is fetched anew, also
 * when an old one is kept.
 * @param {typeof import('../tales/red/index.js')} book
 */
function marked(book) {
  return {
    tale: book.tale,
    createSet: book.createSet,
    voiceOf(page, locale) {
      const found = book.voiceOf(page, locale);
      return found && { url: `${found.url}?v=${stamp(JSON.stringify(found.times))}`, times: found.times };
    },
  };
}

/**
 * Keeps one file of sound, and lets go of older recordings of the same page.
 * @param {string} url relative to the game
 */
async function keep(url) {
  const full = new URL(url, window.location.href).href;
  const store = window.caches ? await window.caches.open(VOICE_CACHE) : null;
  if (await store?.match(full, { ignoreVary: true })) return;
  const answer = await window.fetch(full);
  // A part of a file (206) cannot be kept.
  if (answer.status !== 200) throw new Error(`${url}: ${answer.status}`);
  if (!store) return;
  await store.put(full, answer);
  const path = new URL(full).pathname;
  for (const request of await store.keys()) {
    if (request.url !== full && new URL(request.url).pathname === path) await store.delete(request);
  }
}

/** @param {readonly import('../tales/index.js').Entry[]} tales */
export function createLibrary(tales) {
  const books = new Map();

  async function bookOf(id) {
    if (!books.has(id)) {
      const entry = tales.find((tale) => tale.id === id);
      const made = entry.load().then(marked);
      books.set(id, made);
      // A failure is not remembered: the next tap tries again.
      made.catch(() => books.delete(id));
    }
    return books.get(id);
  }

  /** The address of every recorded page of every tale that is made, in this language. */
  async function allSound() {
    const locale = getLocale();
    const made = await Promise.all(tales.filter((tale) => tale.load).map((tale) => bookOf(tale.id)));
    return made.flatMap((book) => book.tale.pages.map((_, n) => book.voiceOf(n, locale)?.url).filter(Boolean));
  }

  return {
    /** Whether every tale can be played without a connection. */
    async kept() {
      if (!window.caches) return false;
      const urls = await allSound();
      const store = await window.caches.open(VOICE_CACHE);
      for (const url of urls) {
        if (!(await store.match(new URL(url, window.location.href).href, { ignoreVary: true }))) return false;
      }
      return true;
    },
    /** Fetches the code and the sound of every tale; the pictures came with the game. @param {(done: number, all: number) => void} onStep */
    async keepAll(onStep) {
      const urls = await allSound();
      for (const [i, url] of urls.entries()) {
        await keep(url);
        onStep(i + 1, urls.length);
      }
    },
    /**
     * The tale, ready to open at `page`. Rejects when it is not here and cannot be fetched.
     * @param {string} id @param {number} page @param {import('../contracts.js').Way} way
     */
    async load(id, page, way) {
      const [book] = await Promise.all([bookOf(id), fetchLand(), fetchRoom()]);
      const locale = getLocale();
      const urls = book.tale.pages.map((_, n) => book.voiceOf(n, locale)?.url);
      const first = urls[page];
      const rest = [...urls.slice(page + 1), ...urls.slice(0, page)].filter(Boolean);
      const later = async () => {
        for (const url of rest) await keep(url);
      };
      if (way !== 'self' && first) await keep(first);
      // Who reads alone hears a tapped word too.
      if (way === 'self' && first) rest.unshift(first);
      later().catch(() => {});
      return book;
    },
  };
}
