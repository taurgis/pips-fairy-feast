/** @file Everything you hear except the voice (`createSound` of pips-engine). Silent until the first tap, and while muted. */

import { createSound } from 'pips-engine/audio/sound.js';
import { speechBus } from 'pips-engine/audio/speech-bus.js';
import { SOUNDS } from './effects.js';
import { TaleMusic } from './music.js';
import { THEMES, themeForScene } from './themes.js';

/** Where the volume sliders start. */
const VOLUMES = { master: 1, music: 1, sfx: 0.8 };

/** @param {Object} [env] stand-ins for a test */
export function createAudio(env = {}) {
  /** @type {import('./music.js').Loud} */
  let loud = 'full';
  let music = null;
  let speaking = false;
  const sound = createSound({
    themes: THEMES,
    themeForScene,
    sounds: SOUNDS,
    volumes: VOLUMES,
    createMusic: (ctx, graph, options) => {
      music = new TaleMusic(ctx, graph, options);
      music.under(speaking);
      return music;
    },
    tune: (_, scene) => {
      music.setTheme(themeForScene(scene));
      music.play(loud);
    },
    env,
  });
  const unhear = speechBus.onChange((next) => {
    speaking = next;
    music?.under(next);
  });
  return {
    ...sound,
    /** Where the tune is in its beat, or null. */
    beat: () => music?.beat() ?? null,
    /** How loud the tune is: by itself, very soft under the reading, or not there. @param {import('./music.js').Loud} next */
    music(next) {
      if (next === loud) return;
      loud = next;
      sound.retune();
    },
    close() {
      unhear();
      music = null;
      sound.close();
    },
  };
}
