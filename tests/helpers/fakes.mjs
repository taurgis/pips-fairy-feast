/** @file What the tests share: the game's state on a fake device. */
import { installBrowser } from 'pips-engine/testing/fake-browser.js';
import { createState } from '../../src/app/state.js';

/** The game's state, on a device of its own unless `keep` says another tab of the one that is there. */
export function newState({ keep = false } = {}) {
  if (!keep) installBrowser();
  return createState({ audio: { setVolumes() {}, setMuted() {} }, board: null }, { onApplied() {} });
}
