/**
 * @file Goldilocks: built like the other people, with a head full of golden ringlets and wild flowers in them,
 * a cream blouse, a rose pinafore and dusty brown boots. She has walked far.
 */

import { person } from './people.js';
import { ball, flat, rope } from './shapes.js';

const HAIR = '#f2bd3c';
const SHINE = '#f9d566';
const ROSE = '#c9737c';
const DARK_ROSE = '#a95663';
const CREAM = '#fff3dc';
const SKIN = '#ffdcbf';

/** A ringlet: one lock wound like a corkscrew, thinner towards its end. It hangs from `[0, 0, 0]`. */
function ringlet(long, thick, turns, phase, shade = HAIR) {
  const path = Array.from({ length: 20 }, (_, i) => {
    const k = i / 19;
    const a = phase + k * turns * Math.PI * 2;
    const wide = thick * 0.62 * (1 - k * 0.35);
    return [Math.cos(a) * wide, -long * k, Math.sin(a) * wide];
  });
  const end = path[path.length - 1];
  return [
    rope(path, (t) => thick * (1 - t * 0.5), shade, 44),
    ball(end, thick * 0.55, shade),
    ball(path[0], thick * 0.95, shade),
  ];
}

/** Where the ringlets hang: how far round from the face, how high, how long and how thick. */
const LOCKS = [
  [1.25, 0.46, 0.42, 0.07], [-1.25, 0.46, 0.42, 0.07],
  [1.78, 0.4, 0.42, 0.075], [-1.78, 0.4, 0.42, 0.075],
  [2.3, 0.34, 0.4, 0.078], [-2.3, 0.34, 0.4, 0.078],
  [2.78, 0.32, 0.38, 0.078], [-2.78, 0.32, 0.38, 0.078],
  [Math.PI, 0.3, 0.38, 0.078],
];

const hang = () => LOCKS.map(([a, y, long, thick], i) => ({
  at: [Math.sin(a) * 0.39, y, Math.cos(a) * 0.36 - 0.04],
  parts: ringlet(long, thick, 2.4, i * 1.3, i % 2 ? SHINE : HAIR),
  long: 0.55,
}));

const hair = () => [
  // It covers the whole back of her head, so that no skin shows between the locks.
  ball([0, 0.4, -0.085], [0.42, 0.37, 0.37], HAIR),
  ...[1, -1].map((s) => ball([s * 0.35, 0.52, 0.05], [0.12, 0.16, 0.16], HAIR)),
  // Small curls on the brow.
  ...[-0.17, -0.02, 0.13].map((x, i) => ball([x, 0.665 - Math.abs(x) * 0.12, 0.3], [0.085, 0.06, 0.07], i % 2 ? HAIR : SHINE, null, [0.3, 0, 0.5 - i * 0.4])),
];

/** A few flowers from the side of the path, stuck in above one ear. */
const flowers = () => [
  [-0.27, 0.66, 0.25, '#ffffff', '#ffd24d'],
  [-0.36, 0.57, 0.2, '#8fb6ee', '#fff6cf'],
  [-0.16, 0.74, 0.22, '#f49ab0', '#ffd24d'],
].flatMap(([x, y, z, petal, heart]) => [
  ...[0, 1, 2, 3, 4].map((i) => {
    const a = (i / 5) * Math.PI * 2;
    return flat([x + Math.cos(a) * 0.045, y + Math.sin(a) * 0.045, z], [0.034, 0.034, 0.018], petal, [-0.4, -0.55, 0]);
  }),
  flat([x, y, z + 0.016], [0.027, 0.027, 0.02], heart),
  flat([x - 0.04, y - 0.05, z - 0.02], [0.05, 0.022, 0.012], '#5f9e4a', [0, 0, 0.7]),
]);

/** How wide and how deep she is at a height: the skirt and, above it, the shoulders (people.js). */
function around(y) {
  const up = Math.max(-1, Math.min(1, (y - 0.355) / 0.5));
  const skirt = (0.42 + 0.85 * ((1 - up) / 2) ** 0.8) * Math.sqrt(Math.max(0, 1 - up * up));
  const top = Math.sqrt(Math.max(0, 1 - ((y - 0.615) / 0.2) ** 2));
  return [Math.max(0.42 * skirt, 0.36 * top), Math.max(0.36 * skirt, 0.31 * top)];
}
const on = (y, a, out) => {
  const [x, z] = around(y);
  return [Math.sin(a) * (x + out), y, Math.cos(a) * (z + out)];
};

/** A line round her, all the way or from one angle to the other. */
const band = (y, thick, colour, from = -Math.PI, to = Math.PI, out = 0.008) => rope(
  Array.from({ length: 25 }, (_, i) => on(y, from + ((to - from) * i) / 24, out)),
  thick,
  colour,
  40,
);

/** The bib of the pinafore: a patch that lies on the blouse, wider below. */
const bib = () => ball([0, 0, 0], 1, ROSE, (v, u) => {
  const across = Math.max(-1, Math.min(1, Math.atan2(u.x, u.z) / 1.5));
  const up = Math.asin(Math.max(-1, Math.min(1, u.y))) / Math.PI + 0.5;
  v.set(...on(0.45 + 0.24 * up, across * (0.62 - 0.22 * up), Math.abs(Math.atan2(u.x, u.z)) <= 1.6 ? 0.026 : -0.04));
}, null, [28, 14]);

const frock = () => [
  // A short neck and a little collar over the join.
  ball([0, 0.85, 0.01], [0.088, 0.1, 0.088], SKIN),
  ...[1, -1].map((s) => ball([s * 0.075, 0.806, 0.14], [0.088, 0.035, 0.055], '#ffffff', null, [0.55, s * 0.45, -s * 0.3])),
  // Puffed sleeves at the shoulders.
  ...[1, -1].map((s) => ball([s * 0.27, 0.675, 0.03], [0.12, 0.11, 0.12], CREAM)),
  bib(),
  ...[1, -1].map((s) => rope([on(0.66, s * 0.4, 0.03), on(0.755, s * 0.55, 0.022), on(0.8, s * 1.2, 0.012), on(0.76, s * 2.2, 0.02), on(0.6, s * 2.75, 0.028), on(0.47, s * 2.9, 0.026)], 0.022, DARK_ROSE, 16)),
  band(0.465, 0.026, DARK_ROSE),
  band(0.07, 0.016, DARK_ROSE),
];

/** The edge of the pinafore is embroidered: little flowers and leaves all round. */
const stitches = () => Array.from({ length: 22 }, (_, i) => {
  const a = (i / 22) * Math.PI * 2;
  const [x, y, z] = on(0.13, a, 0.012);
  return flat([x, y, z], [0.026, 0.026, 0.012], ['#fff6e4', '#8fb6ee', '#fff6e4', '#8cc06a'][i % 4], [0, a, 0]);
});

/** How tall she is, against a grown-up. */
export const GOUD_SIZE = 0.74;

export const goldilocks = () =>
  person({
    height: GOUD_SIZE,
    headSize: 0.88,
    dress: ROSE,
    shawl: CREAM,
    hair: HAIR,
    shoes: '#8b5e3c',
    boots: true,
    socks: '#fbeede',
    wear: {
      head: hair(),
      hang: hang(),
      trim: flowers(),
      torso: frock(),
      stitched: stitches(),
    },
    // Short steps with a soft knee: so her foot reaches the ground all the way and stays put.
    manner: { quick: 1.2, stride: 0.48 },
  });
