/**
 * @file The music: one theme for the start screen and the wood, one for each tale, and one for the evening.
 * Each has a written tune (tunes.js). They are soft (-23 to -25 LUFS, about as loud as the voice), and the tune
 * of a tale sounds round the story, not through it (music.js).
 */

import { composeSongBar, songRanges } from 'pips-engine/audio/music/song.js';
import { TUNES } from './tunes.js';

const SHARED = {
  harmony: 'major', melody: 'pentatonic', swing: 0, reverb: 0.34, leadOctave: 12, cadence: 4,
};
/** A song writes its own loudness into every note; these only turn a whole layer down. */
const SONG_LAYERS = { pad: 1, keys: 1, arp: 1, melody: 1, counter: 1, bass: 1, shaker: 1, tick: 1, bell: 1, fill: 1 };

/**
 * A theme with a written tune. `band` says which instrument does what; `low` in it is the weight of the
 * bass, and `level` turns the whole theme up or down.
 */
const song = (id, { band, level = 1, reverb, tune = id }) => {
  const { tonic, bpm, ...written } = TUNES[tune];
  const layers = Object.fromEntries(Object.entries(SONG_LAYERS).map(([name, weight]) => [name, weight * level]));
  return { ...SHARED, id, tonic, bpm, reverb, swing: (band.swing ?? 0) * 2, layers, song: { ...written, band } };
};

/** One theme with two tunes: question and answer of the first, then of the second, and round again. */
function inTurn(first, second) {
  const both = [first, second];
  const tuneAt = (index) => both[Math.floor(index / 2) % 2];
  return Object.freeze({
    ...first,
    parts: both,
    arrange: (_, seed, index) => {
      const theme = tuneAt(index);
      return { ...composeSongBar(theme, seed, index * 4).plan, song: theme.song };
    },
    ranges: () => {
      const [one, two] = both.map(songRanges);
      return one.map(([voice, layer, low, high], i) => [voice, layer, Math.min(low, two[i][2]), Math.max(high, two[i][3])]);
    },
  });
}

const WALTZ = {
  level: 0.76, reverb: 0.42,
  band: { lead: 'flute', lead2: 'celesta', keys: 'pizz', arp: 'pizz', counter: 'clarinet', top: 'celesta', pad: true, low: 0.6 },
};

export const THEMES = Object.freeze({
  // The wood by day, and the start screen: thumb piano, a flute, a felt piano that walks along.
  menu: song('menu', {
    reverb: 0.4,
    band: { lead: 'kalimba', lead2: 'flute', keys: 'felt', arp: 'pizz', counter: 'clarinet', top: 'celesta', pad: true, low: 0.6 },
  }),
  // Little Red Riding Hood: a clarinet strolls down the path, plucked strings under it.
  red: song('red', {
    level: 0.7, reverb: 0.34,
    band: { lead: 'clarinet', lead2: 'kalimba', keys: 'pizz', arp: 'pizz', counter: 'felt', top: 'celesta', pad: true, swing: 0.05, low: 0.62 },
  }),
  // The Three Little Pigs: a marimba and a wood block, as if somebody is hammering.
  pigs: song('pigs', {
    level: 1.1, reverb: 0.28,
    band: { lead: 'marimba', lead2: 'clarinet', keys: 'pizz', arp: 'pizz', counter: 'felt', top: 'celesta', wood: true, pad: true, swing: 0.05, low: 0.64 },
  }),
  // Goldilocks: marimba on tiptoe, a felt piano.
  bears: song('bears', {
    level: 1.12, reverb: 0.34,
    band: { lead: 'marimba', lead2: 'felt', keys: 'felt', arp: 'pizz', counter: 'clarinet', top: 'celesta', pad: true, low: 0.62 },
  }),
  // Hansel and Gretel: small bells, like the pebbles that shine.
  cake: song('cake', {
    level: 1.16, reverb: 0.44,
    band: { lead: 'celesta', lead2: 'flute', keys: 'felt', arp: 'pizz', counter: 'clarinet', top: 'celesta', pad: true, low: 0.56 },
  }),
  // The Bremen Town Musicians: thumb piano for the lute, an organ for the squeeze box, brushes.
  band: song('band', {
    level: 0.82, reverb: 0.28,
    band: { lead: 'kalimba', lead2: 'organ', keys: 'pizz', arp: 'pizz', counter: 'clarinet', top: 'celesta', shaker: true, wood: true, pad: true, low: 0.66 },
  }),
  // Cinderella and the feast: a waltz in two parts.
  feast: inTurn(song('feast', WALTZ), song('feast', { ...WALTZ, tune: 'feast2' })),
  // The evening: a music box, very little under it.
  evening: song('evening', {
    level: 0.92, reverb: 0.48,
    band: { lead: 'celesta', lead2: 'felt', keys: 'felt', arp: 'felt', counter: 'clarinet', top: 'celesta', pad: true, low: 0.5 },
  }),
});

/** @param {string} scene 'menu' (the start screen and the wood), a tale, or 'evening' */
export function themeForScene(scene) {
  return Object.prototype.hasOwnProperty.call(THEMES, scene) ? scene : 'menu';
}
