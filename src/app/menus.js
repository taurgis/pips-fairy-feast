/** @file The settings, the grown-ups corner and the cards: pips-engine's `app/around.js`, with this game's parts. */

import { createAround } from 'pips-engine/app/around.js';
import { levelLimits } from 'pips-engine/platform/play-limits.js';
import { exportSave, importSave, resetProgress, storageWorks } from '../platform/store.js';
import { progressOf } from './progress.js';
import { createPrompts } from '../ui/prompts/index.js';
import { createSettings } from '../ui/settings/index.js';

/** Built into the game by tools/privacy/: the page about what is kept. */
const privacyPage = () => './privacy.html';

/**
 * @param {Object} deps
 * @param {HTMLElement} deps.root
 * @param {{ push(kind: string, onBack: () => void): () => void }} deps.back the device's back button
 * @param {ReturnType<typeof import('pips-engine/platform/shell.js').createInstall>} deps.install
 * @param {() => ReturnType<typeof import('./state.js').createState>} deps.state
 * @param {() => boolean} deps.playing a tale is on the screen
 * @param {(name: any, detail?: any) => void} deps.sfx
 * @param {() => void} deps.onClose the settings were closed
 * @param {ReturnType<typeof import('pips-engine/audio/read-aloud.js').createReader>} deps.reader
 * @param {import('../ui/settings/game-more.js').Keeper} deps.keeper
 */
export function createMenus({ root, back, install, state, playing, sfx, onClose, reader, keeper }) {
  const around = createAround({
    back, install, state, playing, sfx,
    reader,
    privacyPage,
    createPrompts,
    createSettings: (callbacks) => createSettings(root, callbacks, keeper),
    limits: levelLimits,
    store: { exportSave, importSave, resetProgress, storageWorks },
    // This game sends no crash reports.
    crashAvailable: () => false,
    onSettingsClosed: onClose,
    more: { progress: () => progressOf(state().save) },
  });
  around.mountSettings();
  return around;
}
