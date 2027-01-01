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
  yay: () => [523, 659, 784, 1046].map((f, i) => soft(i * 0.1, i === 3 ? 0.4 : 0.14, f, f * 1.02, 0.06, 'triangle')),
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
  cluck: () => [soft(0, 0.07, 520, 700, 0.08, 'square'), soft(0.1, 0.07, 500, 660, 0.07, 'square'), soft(0.22, 0.16, 620, 380, 0.08, 'square')],
  boing: () => [soft(0, 0.22, 240, 620, 0.09, 'triangle')],
  // The owl: two soft calls, the second one longer.
  hoot: () => [soft(0, 0.22, 420, 380, 0.09), soft(0.36, 0.45, 400, 340, 0.1)],
  oink: () => [tone(0, 0.1, 330, 250, 0.1, 'sawtooth', 0.01), tone(0.14, 0.13, 360, 230, 0.09, 'sawtooth', 0.01)],
  // A frightened pig: two high notes that shoot up.
  squeal: () => [soft(0, 0.2, 800, 1500, 0.06, 'triangle'), soft(0.22, 0.3, 950, 1750, 0.05, 'triangle')],
  // The wolf draws breath, blows a little, blows hard, and the wind passes.
  inhale: () => [whoosh(0, 1, 350, 1600, 0.13, 1.1)],
  puff: () => [whoosh(0, 0.8, 1500, 500, 0.2, 0.8)],
  gust: () => [whoosh(0, 1.5, 1800, 450, 0.28, 0.6), noise(0.05, 0.9, 900, 0.1)],
  wind: () => [whoosh(0, 1.2, 300, 900, 0.09, 0.8), whoosh(1.1, 1.3, 850, 260, 0.08, 0.8)],
  pant: () => each([0, 0.34, 0.68, 1.02], (at) => whoosh(at, 0.2, 1400, 700, 0.09, 0.9)),
  // Stalks, a board and many boards.
  straw: () => each([0, 0.07, 0.13, 0.22, 0.34, 0.5], (at) => noise(at, 0.09, 3000, 0.14)),
  creak: () => [soft(0, 0.3, 260, 390, 0.05, 'sawtooth')],
  plank: () => [tone(0, 0.14, 240, 160, 0.16, 'triangle'), noise(0, 0.05, 700, 0.2)],
  planks: () => each([0, 0.11, 0.19, 0.33, 0.47, 0.66], (at) => tone(at, 0.13, 260 - at * 130, 150, 0.13, 'triangle')),
  grunt: () => [soft(0, 0.3, 190, 140, 0.09, 'sawtooth')],
  thud: () => [tone(0, 0.3, 140, 55, 0.3), noise(0, 0.14, 600, 0.25)],
  stomp: () => [tone(0, 0.16, 170, 80, 0.22), noise(0.01, 0.07, 800, 0.2)],
  scrape: () => [whoosh(0, 0.3, 900, 1300, 0.08, 2), noise(0.02, 0.25, 700, 0.12)],
  clink: () => [tone(0, 0.18, 1250, 1180, 0.07), tone(0.03, 0.14, 1900, 1860, 0.04)],
  splash: () => [whoosh(0, 0.7, 3200, 700, 0.24, 0.7), noise(0.05, 0.4, 1800, 0.18), ...[0.3, 0.42, 0.57].map((at, i) => tone(at, 0.07, 700 + i * 180, 1200 + i * 250, 0.05))],
  // `Heet!`: up and over.
  yelp: () => [soft(0, 0.18, 500, 1300, 0.09, 'triangle'), soft(0.18, 0.35, 1280, 620, 0.07, 'triangle')],
  // `Ha, ha, hatsjoe`.
  sneeze: () => [soft(0, 0.2, 330, 440, 0.05), soft(0.42, 0.24, 390, 580, 0.06), whoosh(1.05, 0.35, 3000, 600, 0.26, 0.7)],
  // A barrel organ, note by note: the game plays them as fast as the merry-go-round turns.
  ...Object.fromEntries([659, 784, 784, 880, 784, 659, 587, 523].map((f, i) => [`tune${i}`, () => [soft(0, 0.24, f, f, 0.06, 'triangle'), tone(0, 0.2, f * 2, f * 2, 0.018)]])),
  quack: () => [tone(0, 0.14, 460, 330, 0.09, 'sawtooth', 0.01), tone(0.17, 0.16, 440, 300, 0.08, 'sawtooth', 0.01)],
  // A small bird: two quick high notes.
  chirp: () => [soft(0, 0.08, 1900, 2500, 0.04), soft(0.12, 0.1, 2200, 1800, 0.035)],
  trill: () => Array.from({ length: 9 }, (_, i) => soft(i * 0.07, 0.07, i % 2 ? 1320 : 1568, i % 2 ? 1330 : 1575, 0.04, 'triangle')),
  // Five bells of one chord, low to high, and a deeper one.
  ...Object.fromEntries([523, 659, 784, 1046, 1318].map((f, i) => [`bell${i}`, () => [soft(0, 0.7, f, f, 0.07), tone(0, 0.35, f * 3, f * 3, 0.012)]])),
  deep: () => [soft(0, 0.8, 392, 392, 0.08), tone(0, 0.35, 1176, 1176, 0.012)],
  // Six ticks of pebbles, each a step higher.
  ...Object.fromEntries([587, 659, 740, 831, 932, 1046].map((f, i) => [`tick${i}`, () => [noise(0, 0.03, 2600, 0.28), tone(0.01, 0.16, f, f, 0.08, 'triangle')]])),
  // A pancake lands, a biscuit snaps, a shutter crunches, a toffee lets go.
  flap: () => [noise(0, 0.09, 500, 0.4), tone(0, 0.08, 190, 120, 0.12)],
  snap: () => [noise(0, 0.05, 2200, 0.45), tone(0, 0.08, 520, 260, 0.1, 'triangle')],
  crunch: () => each([0, 0.05, 0.11, 0.17], (at) => noise(at, 0.06, 1100 + at * 4000, 0.32)),
  toffee: () => [soft(0, 0.35, 280, 620, 0.06, 'sawtooth'), tone(0.36, 0.14, 700, 240, 0.12)],
  trumpet: () => [soft(0, 0.3, 233, 250, 0.11, 'sawtooth'), soft(0.34, 0.55, 310, 294, 0.11, 'sawtooth')],
  // A bubble that bursts in porridge.
  blub: () => [tone(0, 0.11, 180, 420, 0.13), tone(0.09, 0.07, 260, 520, 0.07)],
  // A drainpipe that is knocked on.
  dong: () => [tone(0, 0.7, 392, 385, 0.14), tone(0, 0.5, 1020, 1000, 0.04), noise(0, 0.03, 900, 0.2)],
  thunder: () => [noise(0, 0.8, 170, 0.5), tone(0.05, 0.6, 90, 45, 0.2, 'triangle'), noise(0.35, 0.6, 240, 0.25)],
  squeak: () => [soft(0, 0.1, 980, 1450, 0.06, 'triangle'), soft(0.12, 0.13, 1200, 1650, 0.05, 'triangle')],
  // Teeth that chatter.
  chatter: () => each([0, 0.08, 0.16, 0.24, 0.32, 0.4, 0.5, 0.58, 0.66], (at) => noise(at, 0.025, 2400, 0.3)),
  // A small foot on the path.
  tick: () => [tone(0, 0.05, 520, 380, 0.07, 'triangle'), noise(0, 0.02, 1400, 0.12)],
  // Four who want to be musicians. `I-a`: up, and down for longer.
  bray: () => [soft(0, 0.22, 420, 620, 0.08, 'sawtooth'), noise(0.2, 0.08, 500, 0.12), soft(0.28, 0.48, 300, 210, 0.09, 'sawtooth')],
  woof: () => each([0, 0.27], (at) => [tone(at, 0.13, 330, 160, 0.12, 'sawtooth', 0.012), noise(at, 0.08, 700, 0.18)]).flat(),
  miaow: () => [soft(0, 0.18, 520, 900, 0.07, 'triangle'), soft(0.15, 0.4, 890, 560, 0.07, 'triangle')],
  // `Ku-ke-le-ku`, on the notes of G, in which this tale's tune stands.
  crow: () => [soft(0, 0.1, 587, 590, 0.07, 'sawtooth'), soft(0.14, 0.09, 587, 600, 0.06, 'sawtooth'), soft(0.25, 0.09, 494, 500, 0.06, 'sawtooth'), soft(0.38, 0.7, 784, 740, 0.08, 'sawtooth')],
  // The same from a cock who has no breath left.
  wheeze: () => [soft(0, 0.5, 520, 380, 0.04, 'sawtooth'), whoosh(0, 0.6, 1800, 700, 0.07, 0.9)],
  howl: () => [soft(0, 0.6, 294, 494, 0.07), soft(0.55, 1, 494, 470, 0.08), soft(1.5, 0.6, 470, 330, 0.05)],
  // Four strings of a lute, and a drum.
  ...Object.fromEntries(['lute', 'lute2', 'lute3', 'lute4'].map((name, i) => {
    const f = [196, 247, 294, 392][i];
    return [name, () => [tone(0, 0.7, f, f * 0.997, 0.11, 'triangle'), tone(0, 0.25, f * 2, f * 2, 0.04, 'triangle'), noise(0, 0.015, 2000, 0.1)]];
  })),
  drum: () => [tone(0, 0.28, 130, 74, 0.28), noise(0, 0.05, 900, 0.2)],
  // A window gives way: nothing sharp, a few high bells that fall.
  glass: () => [noise(0, 0.12, 2800, 0.25), ...[1568, 1318, 1175, 988].map((f, i) => tone(0.06 + i * 0.07, 0.16, f, f * 0.98, 0.035))],
  bonk: () => [tone(0, 0.18, 360, 110, 0.22, 'triangle'), noise(0, 0.04, 800, 0.2)],
  carve: () => [whoosh(0, 0.16, 1500, 2600, 0.09, 1.4), noise(0.12, 0.05, 900, 0.15)],
  chime: () => [784, 988, 1175].map((f, i) => soft(i * 0.11, 0.5, f, f, 0.05)),
};

/** @type {Readonly<Record<string, import('pips-engine/audio/effects.js').Sound>>} */
export const SOUNDS = Object.freeze(Object.fromEntries(Object.entries(PLANS).map(([name, plan]) => [name, { trim: 1, plan }])));
