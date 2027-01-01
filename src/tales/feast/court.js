/**
 * @file The fairy, the prince, the king and the people of the town. The fairy is an old little woman in a
 * cape of leaves with an acorn cup for a cap and the wings of a maple seed: nobody else's fairy.
 */

import { Group } from 'three';
import { person } from '../../render/figures/people.js';
import { ball, flat, loop, rod, rope, solid } from '../../render/figures/shapes.js';
import { bell, frontOf, neck, sleeves } from './dress.js';
import { leaf } from './figures.js';

const SKIN = '#ffd9bc';

/** One wing: a flat seed blade with veins, thick where it grows. Points away from her back. */
function wing(side) {
  const blade = new Group();
  blade.position.set(side * 0.1, 0.62, -0.24);
  const at = (far, up) => [side * far, up, -far * 0.28];
  blade.add(solid(
    [
      ball(at(0.06, 0.02), [0.075, 0.06, 0.04], '#a8763c'),
      ball(at(0.32, 0.12), [0.28, 0.115, 0.018], '#e8d9a8', (v, u) => {
        v.y *= 0.55 + 0.45 * ((u.x * side + 1) / 2);
      }, [0, side * 0.27, side * 0.36]),
    ],
    [0, 1, 2].map((i) => rope([at(0.07, 0.03), at(0.28, 0.08 + i * 0.045), at(0.5 - i * 0.03, 0.13 + i * 0.07)], 0.007, '#b59a58', 6)),
  ));
  return blade;
}

export function fairy() {
  const dress = '#5f8644';
  const leaves = ['#c9742e', '#d9a02e', '#a9542b', '#8f9f3a'];
  const hair = '#e9e6ef';
  return person({
    height: 1.02,
    skin: SKIN,
    dress,
    hair,
    shoes: '#8a5a32',
    socks: '#f1e6c8',
    manner: { quick: 1.1, stride: 0.44, out: 0.25 },
    wear: {
      head: [
        // The cup of an acorn, with its stalk.
        ball([0, 0.72, -0.02], [0.33, 0.2, 0.32], '#9a6b35', (v, u) => {
          if (u.y < -0.15) v.y *= 0.15;
        }),
        loop([0, 0.71, -0.02], 0.3, 0.045, '#7d5326', { rot: [Math.PI / 2 - 0.08, 0, 0] }),
        rod([0.02, 0.945, -0.02], 0.03, 0.13, '#6b4520', { rot: [0, 0, -0.35], sides: 6 }),
      ],
      // Curls of white hair from under the cup.
      hang: [-1, 1].map((side) => ({
        at: [side * 0.33, 0.42, 0.02],
        parts: [0, 1, 2].map((i) => ball([side * (0.02 + (i % 2) * 0.02), -0.04 - i * 0.085, i * 0.012], [0.07, 0.065, 0.065], hair)),
        long: 0.4,
      })),
      trim: Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return flat([Math.sin(a) * 0.25, 0.79 + (i % 2) * 0.045, Math.cos(a) * 0.245 - 0.02], [0.045, 0.03, 0.03], '#b5833f', [-0.4, a, 0]);
      }),
      torso: neck(SKIN, dress, 0.25),
    },
    also: ({ skirt, torso, arms }) => {
      sleeves(arms, dress);
      skirt.add(solid([ball([0, 0.37, 0], [0.5, 0.43, 0.45], dress, bell)]));
      // A cape of autumn leaves, two rows over her shoulders and back.
      const cape = [];
      for (let row = 0; row < 3; row += 1) {
        for (let i = 0; i < 11 + row * 2; i += 1) {
          const a = 0.85 + (i / (10 + row * 2)) * (Math.PI * 2 - 1.7);
          const r = 0.27 + row * 0.08;
          cape.push(leaf([Math.sin(a) * r, 0.68 - row * 0.13, Math.cos(a) * r * 0.92], a, 0.11, leaves[(i + row) % 4], i % 2 ? 0.25 : -0.25));
        }
      }
      torso.add(solid(cape, [flat([0, 0.7, 0.24], [0.04, 0.04, 0.02], '#d9a02e')]));
      // Her wand: a hazel twig with a berry that glows.
      arms[1].hand.add(solid(
        [rope([[0, -0.06, 0], [0.01, 0.06, 0.05], [-0.02, 0.24, 0.12], [0.015, 0.36, 0.17]], 0.018, '#8a5f36', 8), ball([0.015, 0.4, 0.18], [0.05, 0.05, 0.05], '#ffe27a')],
        [leaf([0.06, 0.26, 0.13], 0.4, 0.06, '#8f9f3a', -0.9), flat([0.03, 0.42, 0.22], [0.013, 0.013, 0.013], '#ffffff')],
      ));
      const [left, right] = [-1, 1].map((s) => wing(s));
      torso.add(left, right);
      return { wingL: left, wingR: right };
    },
  });
}

const crown = (y, r, colour = '#f2b52e') => [
  rod([0, y, -0.02], r, 0.08, colour, { top: r * 1.08, sides: 12 }),
  ...Array.from({ length: 5 }, (_, i) => {
    const a = (i / 5) * Math.PI * 2;
    return rod([Math.sin(a) * r, y + 0.085, Math.cos(a) * r - 0.02], 0.04, 0.1, colour, { top: 0.006, sides: 6 });
  }),
  ...Array.from({ length: 5 }, (_, i) => {
    const a = (i / 5) * Math.PI * 2;
    return ball([Math.sin(a) * r, y + 0.14, Math.cos(a) * r - 0.02], [0.022, 0.022, 0.022], '#ffe58a');
  }),
];

/** His coat, as the builder of people makes a short one. */
const COAT = { y: 0.46, rx: 0.4, ry: 0.34, rz: 0.33, flare: 0.7 };

export function prince() {
  const coat = '#8e2f4c';
  const hair = '#8a5428';
  return person({
    height: 1.36,
    skin: '#f6caa0',
    dress: coat,
    short: true,
    socks: '#2f4a63',
    shoes: '#4a2a1c',
    boots: true,
    hair,
    manner: { quick: 1, stride: 0.6 },
    wear: {
      head: [
        ...[-0.14, 0, 0.14].map((x, i) => ball([x, 0.73, 0.18], [0.09, 0.085, 0.09], hair, null, [0, 0, (i - 1) * 0.5])),
        ...crown(0.76, 0.14),
      ],
      torso: [
        ...neck('#f6caa0', coat, 0.27),
        ball([0, 0.2, 0], [0.2, 0.15, 0.17], '#2f4a63'),
        // The flare of his coat, and the belt over it.
        rod([0, 0.29, 0], 0.36, 0.2, coat, { top: 0.3, sides: 18 }),
        loop([0, 0.41, 0], 0.3, 0.036, '#f2b52e', { rot: [Math.PI / 2, 0, 0] }),
        // A sash over one shoulder, close along his coat.
        rope([[0.2, 0.74], [0.09, 0.64], [-0.06, 0.54], [-0.2, 0.43]].map(([x, y]) => [x, y, frontOf(COAT, x, y) + 0.006]), 0.028, '#3f7d5c', 12),
        ...[0.66, 0.57, 0.48].map((y) => flat([0.09, y, frontOf(COAT, 0.09, y) + 0.01], [0.022, 0.022, 0.012], '#ffe58a')),
        ...[-1, 1].map((s) => ball([s * 0.28, 0.76, 0.02], [0.1, 0.035, 0.085], '#f2b52e')),
      ],
    },
    also: ({ arms }) => {
      sleeves(arms, coat);
      for (const arm of arms) arm.fore.add(solid([], [loop([0, -0.13, 0], 0.085, 0.022, '#f2b52e', { rot: [Math.PI / 2, 0, 0], seg: [5, 14] })]));
      return {};
    },
  });
}

export function king() {
  const coat = '#3f5f9e';
  const red = '#b33a3a';
  const white = '#f4f1ea';
  return person({
    height: 1.4,
    skin: '#f6c7a2',
    dress: coat,
    cape: red,
    socks: '#5f3f6e',
    shoes: '#4a2f22',
    boots: true,
    headSize: 1.02,
    manner: { quick: 0.75, stride: 0.5, out: 0.3 },
    wear: {
      head: [
        // A white beard and moustache, and a crown on a bald head with white at the sides.
        ball([0, 0.04, 0.22], [0.22, 0.14, 0.12], white),
        ...[-1, 1].flatMap((s) => [
          ball([s * 0.22, 0.12, 0.19], [0.13, 0.12, 0.11], white),
          ball([s * 0.36, 0.3, 0.02], [0.08, 0.14, 0.13], white),
          ball([s * 0.075, 0.25, 0.368], [0.085, 0.036, 0.035], white, null, [0, 0, s * -0.3]),
        ]),
        ...crown(0.72, 0.19),
      ],
      torso: [
        ...neck('#f6c7a2', coat, 0.31),
        ball([0, 0.38, 0.1], [0.34, 0.29, 0.28], coat),
        loop([0, 0.78, 0], 0.19, 0.07, white, { rot: [Math.PI / 2 - 0.12, 0, 0] }),
        ...[-1, 0, 1].map((s) => ball([s * 0.13, 0.765 - Math.abs(s) * 0.005, 0.2 - Math.abs(s) * 0.03], [0.018, 0.03, 0.018], '#26323a')),
        loop([0, 0.3, 0.07], 0.34, 0.035, '#f2b52e', { rot: [Math.PI / 2, 0, 0] }),
      ],
    },
    also: ({ arms }) => sleeves(arms, coat, 1.1),
  });
}

/** Somebody of the town: the baker in white, or the woman with the straw hat. */
export function folk(kind) {
  const baker = kind === 'baker';
  const dress = baker ? '#f2ead8' : '#5f7fb8';
  const hair = baker ? '#6b4a32' : '#b07a3a';
  return person({
    height: baker ? 1.3 : 1.18,
    dress,
    apron: baker ? '#ffffff' : '#f7e1b0',
    hair,
    short: baker,
    socks: baker ? '#7b6a58' : '#f1e4c6',
    shoes: '#5a3a2a',
    braids: !baker,
    bow: '#d96a4a',
    manner: { quick: baker ? 0.85 : 1.1, stride: 0.56 },
    wear: {
      head: baker
        ? [ball([0, 0.84, -0.04], [0.3, 0.2, 0.28], '#fffdf6'), rod([0, 0.72, -0.04], 0.24, 0.14, '#fffdf6'), ball([-0.06, 0.255, 0.355], [0.07, 0.03, 0.03], hair, null, [0, 0, 0.25]), ball([0.06, 0.255, 0.355], [0.07, 0.03, 0.03], hair, null, [0, 0, -0.25])]
        : [ball([0, 0.7, -0.03], [0.55, 0.05, 0.52], '#e3bd5e', (v, u) => {
          // The brim hangs a little at the sides.
          v.y -= (u.x * u.x + u.z * u.z * 0.4) * 0.11;
        }, null, [30, 10]), ball([0, 0.72, -0.03], [0.34, 0.17, 0.33], '#e9c76c'), loop([0, 0.72, -0.03], 0.335, 0.03, '#c9573f', { rot: [Math.PI / 2, 0, 0] })],
      torso: neck(SKIN, dress, baker ? 0.29 : 0.24),
    },
    also: ({ arms }) => sleeves(arms, dress),
  });
}
