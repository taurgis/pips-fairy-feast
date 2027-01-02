/**
 * @file The feet that stick out from under the curtain, and whose they are: a pair for each of six, one of
 * them to try. A beast stands on two paws or trotters; a person has one shoe off.
 */

import { Group } from 'three';
import { ball, rod, solid } from '../../render/figures/shapes.js';

const SKIN = '#f2c4a0';
const row = (n, wide, make) => Array.from({ length: n }, (_, i) => make(((i - (n - 1) / 2) / (n - 1 || 1)) * wide, i));

/** A furry paw with four toes, and claws of any colour. */
const paw = (fur, claw, size = 1) => ({
  foot: [ball([0, 0.085, 0], [0.13 * size, 0.085 * size, 0.15 * size], fur)],
  toes: row(4, 0.22 * size, (x) => ball([x, 0.06, 0.13 * size], [0.042 * size, 0.045 * size, 0.06 * size], fur)),
  tips: row(4, 0.22 * size, (x) => ball([x, 0.075, 0.185 * size], [0.018 * size, 0.018 * size, 0.026 * size], claw)),
  leg: fur,
  thick: 0.085 * size,
});

/** A bare foot with five toes. */
const bare = (skin, size = 1) => ({
  foot: [ball([0, 0.07, 0], [0.095 * size, 0.07 * size, 0.15 * size], skin)],
  toes: row(5, 0.17 * size, (x, i) => ball([x, 0.055, 0.15 * size - Math.abs(i - 1) * 0.008], [0.026 * size, 0.03 * size, 0.036 * size], skin)),
  tips: [],
  leg: skin,
});

const FEET = Object.freeze({
  // He had his nails done.
  wolf: () => paw('#8d8f9b', '#ff5d8f', 1.3),
  pig1: () => ({
    foot: [ball([0, 0.09, 0], [0.1, 0.09, 0.11], '#f4a9b4')],
    toes: row(2, 0.1, (x) => ball([x, 0.05, 0.09], [0.052, 0.055, 0.07], '#8a5a52')),
    tips: [],
    leg: '#f4a9b4',
  }),
  babybear: () => paw('#b07a48', '#4a3326'),
  hound: () => paw('#d9a25e', '#4a3326', 0.85),
  gretel: () => bare(SKIN, 0.9),
  gran: () => bare('#ffdcbf'),
  fairy: () => bare('#f6d2bb', 0.7),
  king: () => ({
    // A sock with holes, and his toes look out.
    foot: [ball([0, 0.08, -0.01], [0.115, 0.085, 0.16], '#7d5bb5'), ball([0, 0.082, -0.07], [0.118, 0.087, 0.04], '#f2c14e'), ball([0, 0.082, 0.04], [0.118, 0.087, 0.03], '#f2c14e')],
    toes: row(3, 0.1, (x) => ball([x, 0.075, 0.155], [0.034, 0.036, 0.04], SKIN)),
    tips: [],
    leg: '#7d5bb5',
  }),
  hatter: () => bare('#dca27c', 1.05),
  baker: () => bare('#fbe3cd', 1.1),
  mouse: () => bare('#f4a9b4', 0.45),
});
/** What the other foot of a person has on: the shoe and the stocking of their own clothes. */
const SHOD = Object.freeze({
  gretel: ['#8a2b2b', '#f6ead2', 0.9],
  gran: ['#d77a94', '#ffdcbf', 1],
  fairy: ['#8a5a32', '#f1e6c8', 0.7],
  king: ['#4a2f22', '#5f3f6e', 1.1],
  hatter: ['#5a3a2a', '#f1e4c6', 1.05],
  baker: ['#5a3a2a', '#7b6a58', 1.1],
});
/** Who sticks a foot out first, when their tale was read; and who fills the places that are left. */
const FIRST = ['wolf', 'pig1', 'babybear', 'hound', 'gretel', 'gran'];
const REST = ['fairy', 'king', 'hatter', 'baker', 'mouse'];

/**
 * Who stands behind the curtain, from left to right: the wolf is always one of them.
 * @param {Record<string, any>} actors
 */
export function owners(actors) {
  const six = [...FIRST.filter((who) => actors[who]), ...REST].slice(0, 6);
  // The large one stands a little right of the middle.
  six.splice(0, 1);
  six.splice(3, 0, 'wolf');
  return six;
}

/** The leg goes back and up from the ankle, so that it is behind the cloth above the hem. */
const shin = (colour, thick) => [
  ball([0, 0.08, -0.07], thick, colour),
  rod([0, 0.2, -0.19], thick, 0.34, colour, { rot: [-0.785, 0, 0], sides: 10 }),
];

/** A leg and a foot, toe toward +z. The toes are a bone of their own, so that they can spread. */
export function foot(who) {
  const parts = FEET[who]();
  const g = new Group();
  g.add(solid([...parts.foot, ...shin(parts.leg, parts.thick ?? 0.065)]));
  const toes = new Group();
  toes.add(solid(parts.toes, parts.tips));
  g.add(toes);
  return { group: g, toes };
}

/** The other foot: a person's has a shoe on, and a beast's is the same paw again. */
export function mate(who) {
  if (!SHOD[who]) return foot(who).group;
  const [shoe, stocking, size] = SHOD[who];
  return solid([
    ball([0, 0.065, 0.02], [0.105 * size, 0.07 * size, 0.17 * size], shoe, (v, u) => {
      if (u.y < -0.3) v.y = -0.05 * size;
    }),
    ...shin(stocking, 0.065),
  ]);
}

/** How far each of a pair stands from the middle between them. @param {string} who */
export const apart = (who) => (who === 'wolf' ? 0.19 : who === 'mouse' ? 0.06 : 0.12);
