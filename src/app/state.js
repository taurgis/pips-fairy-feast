/**
 * @file The save as it is now, and what reading brings. Only this file stores it
 * (`platform/store.js` itself writes a reset and an import). What has to hear about a
 * change, and another tab's save, are pips-engine's.
 */

import { applyPreferences } from 'pips-engine/app/preferences.js';
import { createState as createSaveState } from 'pips-engine/app/state.js';
import { loadStore, readStored, saveStore, watchStore } from '../platform/store.js';
import { mergeSaves } from './merge-saves.js';

/**
 * @param {Parameters<typeof applyPreferences>[2]} parts the sound and the picture
 * @param {{ onApplied(save: import('../platform/store.js').Save): void, onTakenOver?(): void }} hooks
 *   `onApplied` hears of every change, `onTakenOver` after it when another tab's save came in
 */
export function createState(parts, { onApplied, onTakenOver }) {
  const state = createSaveState({
    store: { loadStore, readStored, saveStore, watchStore },
    merge: mergeSaves,
    prefer: (save, previous) => applyPreferences(save, previous, parts),
    // This game sends no crash reports.
    crash: () => ({ apply() {} }),
    onApplied,
    onTakenOver,
  });

  /** Another tab may have changed the save: work from what is there now. @param {() => object} patch */
  const onFresh = (patch) => {
    state.fresh();
    state.change(patch());
  };

  return Object.assign(state, {
    /** A tale was read to the end: there is nothing to go back to. @param {string} tale */
    finished(tale) {
      onFresh(() => ({ read: state.save.read.includes(tale) ? state.save.read : [...state.save.read, tale], at: null }));
    },
    /** The child cut a face into the pumpkin: it comes back in the last tale. @param {number[]} face */
    faced(face) {
      onFresh(() => ({ face }));
    },
    /** The child is on this page. @param {string} tale @param {number} page */
    stoppedAt(tale, page) {
      onFresh(() => ({ at: { tale, page } }));
    },
  });
}
