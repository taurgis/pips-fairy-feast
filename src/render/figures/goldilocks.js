/**
 * @file Goldilocks: a child with a body of one piece, a head full of golden ringlets with wild flowers in them,
 * a cream blouse, a rose pinafore and dusty brown boots. She has walked far.
 */

import { BUILD, trunkRings } from './body.js';
import { dome, loft, sheet, strand } from './loft.js';
import { person } from './person.js';
import { rope, solid, sparing } from './shapes.js';

const HAIR = '#f2bd3c';
const SHINE = '#f9d566';
const ROSE = '#c9737c';
const DARK_ROSE = '#a95663';
const CREAM = '#fff3dc';

const { sin, cos, PI } = Math;

/** A ringlet: a lock wound like a corkscrew, thinner to its end. It hangs from `[0, 0, 0]`, which lies at `at`. */
function ringlet(at, long, thick, turns, phase, colour) {
  const wide = thick * 0.7;
  const path = Array.from({ length: 16 }, (_, i) => {
    const k = i / 15;
    const a = phase + k * turns * PI * 2;
    const r = wide * Math.min(1, 0.3 + k * 4) * (1 - k * 0.3);
    return [cos(a) * r, -long * k, sin(a) * r];
  });
  return strand(path, thick, colour, { flat: 0.85, steps: 21, sides: 8, tip: 0.25, root: 0.9, from: [-at[0], 0.36 - at[1], -at[2]] });
}

/** Where the ringlets hang: how far round from the face, how high, how long and how thick. */
const LOCKS = [
  [1.26, 0.47, 0.44, 0.068], [-1.26, 0.47, 0.44, 0.068],
  [1.8, 0.41, 0.47, 0.076], [-1.8, 0.41, 0.47, 0.076],
  [2.36, 0.35, 0.45, 0.078], [-2.36, 0.35, 0.45, 0.078],
  [2.86, 0.31, 0.44, 0.078], [-2.86, 0.31, 0.44, 0.078],
];

const hang = () => LOCKS.map(([a, y, long, thick], i) => {
  const at = [sin(a) * 0.405, y, cos(a) * 0.375 - 0.04];
  return { at, parts: [ringlet(at, long, thick, 1.9, i * 1.3, i % 2 ? SHINE : HAIR)], long: 0.55 };
});

/** Small curls over the brow, on top of the hair that is swept from her parting. */
const curls = () => [[-0.17, 0.655, 1], [0.02, 0.69, -1], [0.17, 0.65, -1]].map(([x, y, turn], i) => strand(
  Array.from({ length: 10 }, (_, j) => {
    const k = j / 9;
    const a = PI * 0.75 - turn * k * PI * 1.7;
    const r = 0.062 * (1 - k * 0.55);
    return [x + turn * (cos(a) * r), y + sin(a) * r - 0.02, 0.335 - Math.abs(x) * 0.18 + 0.02 * k];
  }),
  0.032,
  i % 2 ? HAIR : SHINE,
  { flat: 0.7, steps: 14, sides: 6, tip: 0.25, root: 0.8 },
));

/** A few flowers from the side of the path, stuck in above one ear. */
const flowers = () => [
  [-0.29, 0.68, 0.27, '#ffffff', '#ffd24d'],
  [-0.39, 0.58, 0.22, '#8fb6ee', '#fff6cf'],
  [-0.18, 0.76, 0.25, '#f49ab0', '#ffd24d'],
].flatMap(([x, y, z, petal, heart]) => [
  ...[0, 1, 2, 3, 4].map((i) => {
    const a = (i / 5) * PI * 2;
    return dome([x + cos(a) * 0.042, y + sin(a) * 0.042, z], [0.035, 0.035, 0.018], petal, { corners: 10, yaw: -0.55, pitch: -0.45 });
  }),
  dome([x - 0.008, y + 0.007, z + 0.016], [0.028, 0.028, 0.02], heart, { corners: 10, yaw: -0.55, pitch: -0.45 }),
  dome([x - 0.04, y - 0.055, z - 0.012], [0.055, 0.026, 0.012], '#5f9e4a', { corners: 10, yaw: -0.55, pitch: -0.45 }),
]);

const RINGS = trunkRings(BUILD.child);

/** The point `off` above her trunk at height `y` and angle `a` from the front. */
function on(y, a, off) {
  const i = Math.max(1, RINGS.findIndex((r) => r.y <= y));
  const [hi, lo] = [RINGS[i - 1], RINGS[i]];
  const k = Math.max(0, Math.min(1, (hi.y - y) / (hi.y - lo.y)));
  const mix = (key) => hi[key] + (lo[key] - hi[key]) * k;
  return [sin(a) * (mix('rx') + off), y, mix('z') + cos(a) * (mix('rz') + off)];
}

/** Her blouse over the upper half of the trunk, and on it the bib of the pinafore with its two straps. */
const frock = () => [
  loft(RINGS.slice(0, 6).map((r) => ({ ...r, rx: r.rx + 0.007, rz: r.rz + 0.007 })), CREAM, { around: 16, steps: 2, least: 9 }),
  sheet(RINGS.slice(3, 6), ROSE, { from: -0.72, to: 0.72, off: 0.01, thick: 0.014, around: 11, steps: 2, edge: (k) => 0.78 + 0.22 * k }),
  ...[1, -1].map((s) => rope(
    [on(0.635, s * 0.5, 0.03), on(0.73, s * 0.7, 0.026), on(0.772, s * 1.5, 0.02), on(0.72, s * 2.3, 0.022), on(0.58, s * 2.9, 0.024), on(0.39, s * -2.75, 0.024)],
    0.019,
    DARK_ROSE,
    18,
  )),
];

/** The edge of the pinafore: a dark band, and little flowers and leaves stitched all round above it. */
function hem({ skirt, fall }) {
  const count = sparing() ? 12 : 18;
  const dots = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * PI * 2;
    return dome(fall.at(a, 0.77, 0.012), [0.027, 0.027, 0.012], ['#fff6e4', '#8fb6ee', '#fff6e4', '#8cc06a'][i % 4], { corners: 10, yaw: a });
  });
  skirt.add(solid([], [fall.over(DARK_ROSE, { from: 0.86, to: 0.95, b: PI, off: 0.002, thick: 0.01, around: 26 }), ...dots]));
  return {};
}

/** How tall she is, against a grown-up. */
export const GOUD_SIZE = 0.74;

export const goldilocks = () =>
  person({
    height: GOUD_SIZE,
    headSize: 0.89,
    dress: ROSE,
    sleeveColour: CREAM,
    puff: 0.75,
    cuff: '#ffffff',
    collar: '#ffffff',
    belt: DARK_ROSE,
    cut: { hem: 0.01, wide: 0.385 },
    hair: HAIR,
    style: 'swept',
    face: { iris: '#47718f', lash: 0.6 },
    shoes: '#8b5e3c',
    boots: true,
    socks: '#fbeede',
    wear: {
      head: curls(),
      hang: hang(),
      trim: flowers(),
      torso: frock(),
    },
    also: hem,
    // Short steps with a soft knee: so her foot reaches the ground all the way and stays put.
    manner: { quick: 1.2, stride: 0.48 },
  });
