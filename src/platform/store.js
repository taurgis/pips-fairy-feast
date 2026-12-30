/**
 * @file The save: what this game keeps, and under which key. The storage itself, with its backup copy,
 * export and restore, is the engine's (`pips-engine/platform/store.js`).
 * The other Pip games live on the same origin: only the key below and its backup are ever read or
 * written, and storage is never cleared.
 *
 * A field that is not listed in `sanitize()` is not stored.
 */

import { createFields, isObject } from 'pips-engine/platform/save-fields.js';
import { cleanLog } from 'pips-engine/platform/play-log.js';
import { createStore } from 'pips-engine/platform/store.js';
import { LOCALE_IDS } from '../i18n/index.js';
import { BREAK_CHOICES, LIMIT_CHOICES } from '../shared/play-time.js';
import { DEFAULT_VOLUMES, QUALITY_CHOICES } from '../shared/settings.js';

const KEY = 'pip-fairy-feast.v1';
/** In every copy, and part of its checksum: a copy of another Pip game is refused here, and ours there. */
const GAME = 'pips-fairy-feast';
/** Never raise it on its own: a new field needs no new version. */
const VERSION = 1;

/** The fields that every Pip game keeps in the same way. This game has no clever moments. */
const fields = createFields({
  volumes: DEFAULT_VOLUMES, locales: LOCALE_IDS, qualities: QUALITY_CHOICES, limits: LIMIT_CHOICES, breaks: BREAK_CHOICES,
  feats: [],
});

/** The short name of a tale. Any such name is kept, also one that a newer version knows. */
const TALE = /^[a-z][a-z-]{0,23}$/;
const WAYS = /** @type {const} */ (['aloud', 'self', 'evening']);
/** A tale has eight pages; far above that, so that a longer one of a newer version is kept. */
const LAST_PAGE = 30;
const FACE_LENGTH = 8;

/**
 * @typedef {Object} Save
 * @property {string[]} read the tales read to the end, each once. Never taken away
 * @property {import('../contracts.js').At | null} at where the child stopped
 * @property {import('../contracts.js').Way} way how a tale is read
 * @property {number[]} face the eyes and mouth that the child cut out of the pumpkin, a few numbers
 * @property {boolean} muted sound starts off, so that nothing plays unasked
 * @property {boolean} soundChosen someone switched the sound on or off themselves
 * @property {{ master: number, music: number, sfx: number }} mix the volume sliders, each from 0 to 1
 * @property {string} locale only used when `localeChosen`
 * @property {boolean} localeChosen someone picked a language
 * @property {'auto'|'high'|'balanced'|'saver'} quality graphics
 * @property {boolean} calm less motion
 * @property {boolean} extraClear a calmer background and thicker lines
 * @property {boolean} readAloud show the read-aloud buttons
 * @property {boolean} leftHanded buttons on the other side
 * @property {{ limitMin: number, breakEvery: number }} parental daily limit and break reminder, 0 = off
 * @property {{ day: string, seconds: number, bonus: number, levels: number, sinceBreak: number }} playToday today's counters
 * @property {boolean} crashReports always false: this game reports nothing
 * @property {boolean} crashPromptDismissed always false: nothing is asked
 * @property {import('pips-engine/platform/play-log.js').PlayLog} playLog the days before today, four weeks
 */

const taleList = (input) => [...new Set((Array.isArray(input) ? input : []).filter((id) => typeof id === 'string' && TALE.test(id)))];

function place(input) {
  if (!isObject(input) || typeof input.tale !== 'string' || !TALE.test(input.tale)) return null;
  const page = input.page;
  return Number.isInteger(page) && page >= 0 && page <= LAST_PAGE ? { tale: input.tale, page } : null;
}

const face = (input) => (Array.isArray(input) && input.length <= FACE_LENGTH && input.every((n) => Number.isInteger(n) && n >= 0 && n <= 99)
  ? [...input]
  : []);

/**
 * Any value in, a complete and safe save out. A bad field falls back on its own. The order of the fields
 * is part of the checksum of a save: never sort them.
 *
 * @param {unknown} input
 * @returns {Save}
 */
// Exported for the tests, which make saves with it.
// fallow-ignore-next-line unused-export
export function sanitize(input) {
  const raw = isObject(input) ? input : {};
  return {
    read: taleList(raw.read),
    at: place(raw.at),
    way: WAYS.find((way) => way === raw.way) ?? WAYS[0],
    face: face(raw.face),
    ...fields.settings(raw),
    playLog: cleanLog(raw.playLog),
  };
}

/** What the game does with its save: `pips-engine/platform/store.js` says what each does. The settings (T10) use the last four. */
// fallow-ignore-next-line unused-export
export const {
  loadStore, readStored, watchStore, saveStore, storageWorks, exportSave, importSave, resetProgress,
} = createStore({
  key: KEY,
  game: GAME,
  version: VERSION,
  sanitize,
  // What starting again empties; the grown-up's choices and today's play time stay.
  fresh: () => ({ read: [], at: null, face: [], playLog: {} }),
});
