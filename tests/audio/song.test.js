/** The themes: each tune sings, the band keeps moving, nothing rubs, and it takes long to come back. */
import { songRules } from 'pips-engine/testing/sound-rules.js';
import { createAudio } from '../../src/audio/index.js';
import { THEMES } from '../../src/audio/themes.js';

songRules({
  themes: THEMES,
  createAudio,
  // The second part of the waltz is at home on its V, and its question stays open one step above that.
  tunesOf: (theme) => theme.parts ?? [theme],
  openOn: (home) => (home === 4 ? 5 : 4),
  broken: 7,
  changes: ['pigs', 'feast'],
  starts: [16, 32],
  restart: [['menu', true], ['feast', true]],
});
