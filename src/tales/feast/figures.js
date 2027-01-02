/**
 * @file Cinderella as she works and as she goes to the ball, her stepmother and the two sisters. Their own
 * look: her apron with leaves comes back as a gown of ochre with leaves that shine, and the slippers are of
 * glass with a button. The sisters have hair and a bow that can grow.
 */

import { Group } from 'three';
import { person } from '../../render/figures/people.js';
import { ball, flat, loop, plank, rope, solid } from '../../render/figures/shapes.js';
import { DRESS, frown, frontOf, gown, neck, sleeves } from './dress.js';

const SKIN = '#ffdcbf';
const HAIR = '#4a2a1e';
const LEAF = ['#8fae4b', '#6f9a3d', '#a9c25a'];
const GOLD = '#d99c2e';
const SHINE = ['#ffe58a', '#f7cf52', '#c8d86a'];

/** One leaf, flat, pointed at both ends, lying along `angle` round the dress. */
export const leaf = (c, angle, size, colour, tip = 0) =>
  flat(c, [size * 0.5, size, size * 0.16], colour, [0.1, angle, tip]);

/** Soot on her cheek and her forehead. */
const SOOT = [
  flat([0.2, 0.22, 0.318], [0.05, 0.03, 0.012], '#8b7f78', [0, 0.55, 0.3]),
  flat([0.17, 0.19, 0.33], [0.025, 0.018, 0.012], '#8b7f78', [0, 0.5, 0]),
  flat([-0.09, 0.53, 0.32], [0.055, 0.022, 0.012], '#8b7f78', [-0.4, -0.25, -0.2]),
];

export function cinders() {
  const dress = '#a58a72';
  const apron = '#efe3c8';
  const kerchief = '#b9664a';
  return person({
    height: 1.16,
    dress,
    apron,
    hair: HAIR,
    shoes: '#8a6446',
    socks: SKIN,
    manner: { quick: 1.05, stride: 0.54, stoop: 0.03 },
    wear: {
      head: [
        // A kerchief over her hair, knotted at the back.
        ball([0, 0.47, -0.08], [0.45, 0.39, 0.42], kerchief, (v, u) => {
          if (u.z > 0.12 && u.y < 0.5) v.z = Math.min(v.z, 0.0);
          if (u.y < -0.3) v.y = -0.12 - (-0.12 - v.y) * 0.2;
        }),
        ball([0, 0.38, -0.5], [0.075, 0.06, 0.055], kerchief),
        ...[-1, 1].map((s) => ball([s * 0.08, 0.27, -0.5], [0.04, 0.1, 0.028], kerchief, null, [0.2, 0, s * -0.4])),
      ],
      trim: SOOT,
      // One loose braid over her shoulder.
      hang: [
        {
          at: [0.31, 0.2, 0.17],
          parts: [
            ...[0, 1, 2, 3].map((i) => ball([0.012 * i, -0.05 - i * 0.11, 0.012 * i], [0.082 - i * 0.008, 0.078, 0.074 - i * 0.006], HAIR)),
            ball([0.052, -0.5, 0.05], [0.055, 0.03, 0.05], kerchief),
            ball([0.062, -0.57, 0.056], [0.045, 0.065, 0.04], HAIR),
          ],
        },
      ],
      torso: [...neck(SKIN, dress, 0.23), ball([0, 0.72, 0.12], [0.12, 0.05, 0.08], '#e3d3b4')],
    },
    also: ({ skirt, arms, legs }) => {
      sleeves(arms, dress);
      // Glass slippers that go over her brown shoes, hidden until they fit.
      const glass = legs.map((leg) => {
        const one = new Group();
        one.add(solid([ball([0, 0.022, 0.052], [0.114, 0.1, 0.18], '#86cdf4')], [
          flat([0.04, 0.09, 0.16], [0.024, 0.018, 0.05], '#ffffff', [0.3, 0.4, 0]),
          flat([0, 0.12, 0.09], [0.036, 0.022, 0.036], '#f2b52e'),
        ]));
        one.scale.setScalar(0.00001);
        leg.foot.add(one);
        return one;
      });
      // Leaves stitched flat on her apron: a little twig with three on it, and one low down.
      const apronAt = (x, y, lift = 0.005) => [x, y, frontOf({ y: 0.315, z: 0.085, rx: 0.27, ry: 0.46, rz: 0.35, flare: 0.85 }, x, y) + lift];
      const stitched = (x, y, size, turn, colour) => flat(apronAt(x, y), [size * 0.5, size, 0.006], colour, [(y - 0.36) * 1.2, x * 2.2, turn]);
      skirt.add(solid([], [
        rope([[-0.08, 0.17], [-0.03, 0.23], [0, 0.29], [0.015, 0.36]].map(([x, y]) => apronAt(x, y, 0.002)), 0.008, '#7c6a3a', 8),
        stitched(-0.075, 0.28, 0.062, 0.75, LEAF[0]),
        stitched(0.055, 0.24, 0.06, -0.85, LEAF[1]),
        stitched(0.02, 0.4, 0.052, -0.1, LEAF[2]),
        stitched(0.1, 0.14, 0.048, -1.1, LEAF[0]),
      ]));
      return { glassL: glass[0], glassR: glass[1] };
    },
  });
}

/** Her ball gown: long and wide, just clear of the ground, so that the slippers show. */
export const BALL = gown({ top: 0.48, high: 0.74, waist: 0.34, hem: 0.64, deep: 0.92 });

export function belle() {
  // Her gown is long: it folds over her lap when she sits.
  return Object.assign(person({
    height: 1.16,
    dress: GOLD,
    hair: HAIR,
    shoes: '#86cdf4',
    socks: SKIN,
    gown: true,
    manner: { quick: 0.92, stride: 0.4, out: 0.45 },
    wear: {
      // Her hair up, with a circle of shining leaves.
      head: [
        ball([0, 0.76, -0.14], [0.19, 0.17, 0.19], HAIR),
        ball([0, 0.9, -0.16], [0.1, 0.09, 0.1], HAIR),
        ...Array.from({ length: 11 }, (_, i) => {
          const a = -1.75 + (i / 10) * 3.5;
          const x = Math.sin(a) * 0.335;
          const z = Math.cos(a) * 0.26 + 0.01;
          return leaf([x, 0.685 - Math.abs(a) * 0.035, z], a, 0.065, SHINE[i % 3], i % 2 ? 0.9 : -0.9);
        }),
      ],
      trim: [flat([0, 0.735, 0.285], [0.032, 0.032, 0.02], '#ff9d7a')],
      torso: [...neck(SKIN, GOLD, 0.23), ball([0, 0.765, 0.085], [0.17, 0.04, 0.1], '#f4d384')],
    },
    also: ({ skirt, arms, legs }) => {
      sleeves(arms, GOLD);
      for (const arm of arms) arm.upper.add(solid([ball([0, -0.02, 0], [0.135, 0.11, 0.135], '#e8b44a')]));
      const leaves = [];
      const glints = [];
      // Wreaths of leaves that lie on the cloth: a few high up, more toward the hem.
      [[0.28, 8, 0.05], [0.56, 13, 0.062], [0.84, 19, 0.07]].forEach(([k, n, size], row) => {
        for (let i = 0; i < n; i += 1) {
          const a = ((i + row * 0.5) / n) * Math.PI * 2;
          const down = k + (i % 2) * 0.05;
          leaves.push(flat(BALL.at(a, down, 1.012), [size * 0.5, size, 0.007], SHINE[(i + row) % 3], [-0.42, a, i % 2 ? 0.8 : -0.6]));
          if (i % 3 === row) glints.push(flat(BALL.at(a + 0.12, down - 0.07, 1.02), [0.014, 0.014, 0.006], '#fffbe6', [0, a, 0]));
        }
      });
      skirt.add(solid([BALL.cloth(GOLD)]), solid([], [...leaves, ...glints, BALL.hoop(0.985, 0.022, '#f4d384')]));
      skirt.add(solid([loop([0, 0.49, 0], 0.34, 0.032, '#7f9a3f', { rot: [Math.PI / 2, 0, 0] })]));
      // The foot that has lost its slipper: bare, over the shoe, and hidden until then.
      const bare = new Group();
      bare.add(solid([ball([0, 0.022, 0.052], [0.112, 0.105, 0.177], SKIN)]));
      bare.scale.setScalar(0.00001);
      legs[1].foot.add(bare);
      // The slippers: glass, with a glint and a button.
      for (const leg of legs) {
        leg.foot.add(solid([], [
          flat([0.04, 0.07, 0.15], [0.022, 0.018, 0.05], '#ffffff', [0.3, 0.4, 0]),
          flat([0, 0.1, 0.085], [0.032, 0.02, 0.032], '#f2b52e'),
        ]));
      }
      return { bare };
    },
  }), { trails: true });
}

export function stepmother() {
  const dress = '#6d3f70';
  const hair = '#453844';
  const lace = '#f1e7d8';
  // Her gown is long: it folds over her lap when she sits.
  return Object.assign(person({
    height: 1.4,
    dress,
    hair,
    shoes: '#2f2533',
    gown: true,
    manner: { quick: 0.85, stride: 0.44 },
    wear: {
      head: [
        ball([0, 0.82, -0.06], [0.2, 0.22, 0.2], hair),
        ball([0, 1.01, -0.07], [0.12, 0.1, 0.12], hair),
        loop([0, 0.9, -0.06], 0.14, 0.03, '#c9a54a', { rot: [Math.PI / 2, 0, 0] }),
      ],
      trim: [-1, 1].map((s) => flat([s * 0.35, 0.22, 0.05], [0.028, 0.04, 0.028], '#c9a54a')),
      torso: [...neck(SKIN, dress, 0.26), loop([0, 0.79, 0], 0.125, 0.045, lace, { rot: [Math.PI / 2 - 0.15, 0, 0] })],
    },
    also: ({ head, skirt, arms }) => {
      sleeves(arms, dress);
      const long = gown({ top: 0.48, high: 0.82, waist: 0.34, hem: 0.56, deep: 0.92 });
      skirt.add(solid([long.cloth(dress)]), solid([], [long.hoop(0.8, 0.016, '#53305a'), long.hoop(0.93, 0.016, '#53305a')]));
      return { frown: frown(head) };
    },
  }), { trails: true });
}

/** Three round turns of hair, one on the other, each a bone of its own so that it can grow and wobble. */
function tower(head, colour) {
  const turn = (r, high) => [ball([0, high * 0.5, 0], [r, high * 0.72, r * 0.9], colour), loop([0, high * 0.45, 0], r * 0.93, 0.022, '#a85524', { rot: [Math.PI / 2, 0, 0], seg: [4, 20] })];
  const first = new Group();
  first.position.set(0, 0.68, -0.04);
  first.add(solid(turn(0.24, 0.2)));
  const second = new Group();
  second.position.set(0, 0.18, 0);
  second.add(solid(turn(0.18, 0.18)));
  const third = new Group();
  third.position.set(0, 0.16, 0);
  third.add(solid([...turn(0.12, 0.14), ball([0.03, 0.17, 0.02], [0.065, 0.065, 0.065], colour)]));
  second.add(third);
  first.add(second);
  head.add(first);
  return { tower1: first, tower2: second, tower3: third };
}

/** A bow with two loops and two tails, round its knot. */
function bowShapes(colour, dark) {
  return [
    ...[-1, 1].flatMap((s) => [
      ball([s * 0.15, 0.015, 0], [0.14, 0.095, 0.05], colour, (v, u) => {
        const pinch = 0.45 + 0.55 * Math.abs((u.x * s + 1) / 2);
        v.y *= pinch;
        v.z *= pinch;
      }, [0, 0, s * 0.22]),
      flat([s * 0.16, 0.02, 0.048], [0.07, 0.03, 0.012], dark, [0, 0, s * 0.22]),
      plank([s * 0.07, -0.13, -0.005], [0.07, 0.19, 0.025], colour, 0.01, [0, 0, s * 0.42]),
    ]),
    ball([0, 0, 0.015], [0.055, 0.055, 0.055], dark),
  ];
}

/** The sister who wants her hair higher. */
export function tall() {
  const dress = '#df6f6a';
  const hair = '#c4682c';
  // Her gown is long: it folds over her lap when she sits.
  return Object.assign(person({
    height: 1.24,
    dress,
    hair,
    shoes: '#8c3440',
    gown: true,
    manner: { quick: 1.2, stride: 0.52, out: 0.25 },
    wear: {
      head: [...[-1, 1].map((s) => ball([s * 0.35, 0.24, 0.02], [0.08, 0.16, 0.08], hair))],
      trim: [-1, 1].map((s) => flat([s * 0.405, 0.15, 0.08], [0.028, 0.028, 0.028], '#ffe58a')),
      torso: [...neck(SKIN, dress, 0.24), loop([0, 0.775, 0.01], 0.125, 0.03, '#ffd9c9', { rot: [Math.PI / 2 - 0.2, 0, 0] })],
    },
    also: ({ head, skirt, arms }) => {
      sleeves(arms, dress);
      const skirted = gown({ top: 0.48, high: 0.72, waist: 0.33, hem: 0.55, deep: 0.92 });
      skirt.add(solid([skirted.cloth(dress)]), solid([], Array.from({ length: 16 }, (_, i) => flat(skirted.at((i / 16) * Math.PI * 2, 0.76 + (i % 2) * 0.12, 1.005), [0.035, 0.035, 0.014], '#ffe2d6', [-0.4, (i / 16) * Math.PI * 2, 0]))));
      return { ...tower(head, hair), frown: frown(head) };
    },
  }), { trails: true });
}

/** The sister who wants her bow bigger. */
export function small() {
  const dress = '#3f9a82';
  const hair = '#3a2620';
  // Her gown is long: it folds over her lap when she sits.
  return Object.assign(person({
    height: 1.1,
    dress,
    hair,
    bun: true,
    shoes: '#1f5c50',
    gown: true,
    manner: { quick: 1.3, stride: 0.5, out: 0.3 },
    wear: {
      head: [
        // Ringlets beside her face.
        ...[-1, 1].flatMap((s) => [0, 1, 2].map((i) => ball([s * (0.36 + (i % 2) * 0.02), 0.28 - i * 0.09, 0.1], [0.065, 0.06, 0.065], hair))),
      ],
      torso: neck(SKIN, dress, 0.25),
    },
    also: ({ head, skirt, arms, legs }) => {
      sleeves(arms, dress);
      const skirted = gown({ top: 0.48, high: 0.72, waist: 0.34, hem: 0.56, deep: 0.92 });
      skirt.add(solid([skirted.cloth(dress)]), solid([], [skirted.hoop(0.82, 0.018, '#c9f0df'), skirted.hoop(0.95, 0.018, '#c9f0df')]));
      // Three buttons down her chest.
      skirt.add(solid([], [0.66, 0.58, 0.5].map((y) => flat([0, y, frontOf(DRESS, 0, y) + 0.006], [0.028, 0.028, 0.016], '#ffe58a'))));
      const bow = new Group();
      bow.position.set(0, 0.795, 0.15);
      bow.rotation.x = -0.25;
      bow.add(solid(bowShapes('#ffca45', '#e59a1c')));
      head.add(bow);
      // The foot she tries the slipper on, bare, over her shoe and hidden until then.
      const bare = new Group();
      bare.add(solid([ball([0, 0.022, 0.052], [0.112, 0.1, 0.178], SKIN)]));
      bare.scale.setScalar(0.00001);
      legs[0].foot.add(bare);
      return { bow, frown: frown(head), bare };
    },
  }), { trails: true });
}
