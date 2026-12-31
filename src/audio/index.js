/** @file Everything you hear except the voice (`createSound` of pips-engine). Silent until the first tap, and while muted. */

import { createSound } from 'pips-engine/audio/sound.js';
import { SOUNDS } from './effects.js';

/** Where the volume sliders start. */
const VOLUMES = { master: 1, music: 1, sfx: 0.8 };

/** No tune yet: this stands where the engine's music would. */
const silent = () => /** @type {any} */ ({
  themeId: 'menu', setTheme() {}, onStep() {}, stepSeconds: () => 0.25, restart() {}, build() {},
});

/** @param {Object} [env] stand-ins for a test */
export const createAudio = (env = {}) => createSound({
  themes: { menu: {} },
  themeForScene: () => 'menu',
  sounds: SOUNDS,
  volumes: VOLUMES,
  createMusic: silent,
  env,
});
