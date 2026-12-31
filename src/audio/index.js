/** @file Everything you hear except the voice (`createSound` of pips-engine). Silent until the first tap, and while muted. */

import { createSound } from 'pips-engine/audio/sound.js';
import { SOUNDS } from './effects.js';
import { TaleMusic } from './music.js';
import { THEMES, themeForScene } from './themes.js';

/** Where the volume sliders start. */
const VOLUMES = { master: 1, music: 1, sfx: 0.8 };

/** @param {Object} [env] stand-ins for a test */
export function createAudio(env = {}) {
  let still = false;
  const sound = createSound({
    themes: THEMES,
    themeForScene,
    sounds: SOUNDS,
    volumes: VOLUMES,
    createMusic: (ctx, graph, options) => new TaleMusic(ctx, graph, options),
    tune: (music, scene) => {
      music.setTheme(themeForScene(scene));
      music.hush(still);
    },
    env,
  });
  return {
    ...sound,
    /** The music keeps still, for the voice or for who reads, or may be heard. @param {boolean} next */
    hush(next) {
      if (next === still) return;
      still = next;
      sound.retune();
    },
  };
}
