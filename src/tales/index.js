/**
 * @file The six tales of the wood, in its order. A tale that can be told has `load`; only here is a tale
 * imported, and each is fetched when it is opened.
 */

import './messages.js';

/**
 * @typedef {Object} Entry
 * @property {string} id its name in the code and the save
 * @property {null | (() => Promise<typeof import('./red/index.js')>)} load null: not made yet
 * @property {string[]} [spoken] the languages it is read aloud in
 */

/** @type {readonly Readonly<Entry>[]} */
export const TALES = Object.freeze([
  { id: 'red', load: () => import('./red/index.js'), spoken: ['nl', 'fr'] },
  { id: 'pigs', load: () => import('./pigs/index.js'), spoken: ['nl', 'fr'] },
  { id: 'bears', load: () => import('./bears/index.js'), spoken: ['nl', 'fr'] },
  { id: 'cake', load: () => import('./cake/index.js'), spoken: ['nl', 'fr'] },
  { id: 'band', load: () => import('./band/index.js'), spoken: ['nl', 'fr'] },
  { id: 'feast', load: () => import('./feast/index.js'), spoken: ['nl'] },
]);
