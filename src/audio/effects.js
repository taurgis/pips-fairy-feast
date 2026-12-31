/**
 * @file The sounds of the tales, each as a list of steps (pips-engine/audio/steps.js), all made by code.
 * Those of the trial keep their pitches. Nothing is loud or sharp.
 */

import { noise, tone, whoosh } from 'pips-engine/audio/steps.js';

const soft = (at, dur, from, to, peak, wave = 'sine') => tone(at, dur, from, to, peak, wave, 0.015);
const each = (times, make) => times.map(make);

/** @type {Readonly<Record<string, () => any[]>>} */
const PLANS = {
  pop: () => [soft(0, 0.12, 320, 760, 0.1)],
  yip: () => [soft(0, 0.09, 620, 1050, 0.07, 'triangle'), soft(0.13, 0.1, 760, 1250, 0.06, 'triangle')],
  growl: () => [soft(0, 0.32, 170, 120, 0.12, 'triangle'), soft(0.28, 0.25, 120, 165, 0.09, 'triangle')],
  giggle: () => [660, 780, 700, 880].map((f, i) => soft(i * 0.085, 0.08, f, f * 1.12, 0.05, 'triangle')),
  soft: () => [soft(0, 0.3, 520, 660, 0.05)],
  rattle: () => each([0, 0.11, 0.2, 0.33, 0.42], (at) => noise(at, 0.06, 420, 0.5)),
  door: () => [soft(0, 0.5, 210, 330, 0.03, 'sawtooth'), noise(0.42, 0.1, 300, 0.3)],
  click: () => [noise(0, 0.03, 1900, 0.4), soft(0.02, 0.25, 880, 880, 0.03)],
  munch: () => each([0, 0.14, 0.27], (at) => noise(at, 0.08, 1500, 0.35)),
  sniff: () => each([0, 0.24, 0.42], (at) => noise(at, 0.14, 2600, 0.16)),
  snore: () => [noise(0, 0.9, 260, 0.35), noise(1, 0.7, 900, 0.07)],
  turn: () => [whoosh(0, 0.26, 1200, 2400, 0.12, 0.7)],
  // The knife through the cake, and the scissors through cloth.
  cut: () => [whoosh(0, 0.18, 2600, 900, 0.12, 1), noise(0.16, 0.05, 700, 0.2)],
  snip: () => each([0, 0.16], (at) => noise(at, 0.04, 3200, 0.3)),
  // Three knocks on a wooden door.
  knock: () => each([0, 0.28, 0.56], (at) => tone(at, 0.11, 190, 120, 0.22, 'triangle')),
  // A big gulp: air in, and a low plop. Quick and funny.
  gulp: () => [whoosh(0, 0.22, 500, 1600, 0.2, 0.9), tone(0.2, 0.22, 420, 130, 0.2), noise(0.34, 0.12, 500, 0.2)],
  boing: () => [soft(0, 0.22, 240, 620, 0.09, 'triangle')],
  // The owl: two soft calls, the second one longer.
  hoot: () => [soft(0, 0.22, 420, 380, 0.09), soft(0.36, 0.45, 400, 340, 0.1)],
};

/** @type {Readonly<Record<string, import('pips-engine/audio/effects.js').Sound>>} */
export const SOUNDS = Object.freeze(Object.fromEntries(Object.entries(PLANS).map(([name, plan]) => [name, { trim: 1, plan }])));
