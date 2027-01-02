/**
 * @file What only mother pig wears: a frock in one piece with an apron, sleeves to the elbow and a kerchief.
 * The lower half of the frock hangs on a bone of its own, so that it swings after her steps.
 */

import { Group } from 'three';
import { ramp } from './body.js';
import { loft, sheet, strand } from './loft.js';
import { ball, laid, placed, rope, solid } from './shapes.js';

const { sin, cos, sqrt, PI, max } = Math;
const DRESS = '#6f9bd1';
const EDGE = '#5b84bb';
const APRON = '#fff6e4';
const SCARF = '#8a63b8';
const FOLD = '#75509f';
/** Where the frock starts to hang free. */
const WAIST = 0.16;

/**
 * @param {import('three').Group} trunk
 * @param {(y: number, off: number) => import('./loft.js').Ring} at the trunk at a height
 * @returns {import('three').Group} the part that swings
 */
export function frock(trunk, at) {
  const hem = placed(new Group(), 0, WAIST, 0);
  trunk.add(hem);
  // Round the chest as the trunk is, and flaring out to the hem, which ends above her knees.
  const flare = [
    at(0.48, 0.02), at(0.4, 0.022), at(0.29, 0.024), at(WAIST + 0.04, 0.024),
    { y: 0.07, z: 0.018, rx: 0.318, rz: 0.292 }, { y: -0.02, z: 0.012, rx: 0.348, rz: 0.318 }, { y: -0.085, z: 0.008, rx: 0.368, rz: 0.334 },
  ];
  /** The frock at a height, `off` wider: what the apron lies on. */
  const over = (y, off) => {
    const i = max(1, flare.findIndex((r) => r.y <= y));
    const [a, b] = [flare[i - 1], flare[i]];
    const k = (a.y - y) / (a.y - b.y);
    const mix = (n) => (a[n] ?? 0) + ((b[n] ?? 0) - (a[n] ?? 0)) * k;
    return { y, z: mix('z'), rx: mix('rx') + off, rz: mix('rz') + off };
  };
  /** Soft folds, deeper towards the hem. */
  const folds = (a, k) => 1 + 0.028 * max(0, k - 0.45) * 2 * cos(a * 9);
  const cloth = solid(
    [loft([...flare, { y: -0.097, z: 0.008, rx: 0.34, rz: 0.31 }, { y: -0.07, rx: 0.24, rz: 0.22 }], DRESS, { around: 28, steps: 1, least: 14, fold: folds })],
    [loft([over(-0.055, 0.009), over(-0.075, 0.009)], EDGE, { around: 28, steps: 1, least: 14, fold: (a) => folds(a, 0.93) })],
  );
  const apron = laid([
    // The bib, the band round her middle and the apron itself.
    sheet([over(0.34, 0), over(0.27, 0), over(0.21, 0)], APRON, { from: -0.4, to: 0.4, off: 0.012, thick: 0.01, around: 7, steps: 1 }),
    sheet([over(0.225, 0), over(0.19, 0)], APRON, { from: -PI, to: PI, off: 0.014, thick: 0.012, around: 24, steps: 1 }),
    sheet([over(0.2, 0), over(0.12, 0), over(0.04, 0), over(-0.05, 0)], APRON, { from: -0.66, to: 0.66, off: 0.03, thick: 0.01, around: 11, steps: 2, edge: (k) => 0.82 + 0.18 * k }),
  ], [
    rope([-0.34, -0.17, 0, 0.17, 0.34].map((a) => [sin(a) * over(0.05, 0.044).rx, 0.06 - 0.018 * cos(a * 4), over(0.05, 0.044).z + cos(a) * over(0.05, 0.044).rz]), 0.007, EDGE, 10),
  ]);
  cloth.userData.follow = apron.userData.follow = (_x, y) => {
    const k = ramp(WAIST + 0.06, -0.08, y);
    return [[trunk, 1 - k], [hem, k]];
  };
  trunk.add(cloth, apron);
  return hem;
}

/** A sleeve over the upper arm, down to just above the elbow, with a white cuff. @param {number} s */
export const sleeve = (s) => [
  loft([
    { x: -0.11 * s, y: 0.035, z: -0.02, rx: 0.064, rz: 0.075, turn: s * 1.3 }, { x: -0.045 * s, y: 0.032, z: -0.012, rx: 0.081, rz: 0.087, turn: s * 0.95 }, { x: -0.004 * s, y: -0.008, rx: 0.086, rz: 0.089, turn: s * 0.35 },
    { y: -0.07, rx: 0.081, rz: 0.083 }, { y: -0.105, rx: 0.079, rz: 0.081 }, { y: -0.115, rx: 0.06 },
  ], DRESS, { around: 11, steps: 2, least: 7 }),
  loft([{ y: -0.092, rx: 0.079, rz: 0.081 }, { y: -0.1, rx: 0.087, rz: 0.089 }, { y: -0.118, rx: 0.084, rz: 0.086 }, { y: -0.122, rx: 0.062 }], APRON, { around: 11, steps: 1, least: 7 }),
];

/**
 * A kerchief over the top and back of her head, knotted at the nape with two ends.
 * @param {number[]} c the middle of the skull @param {number[]} r its size
 */
export function kerchief(c, r) {
  const size = r.map((v) => v * 1.055);
  /** How far over the front edge a point of the ball is. */
  const past = (u) => u.z * 0.82 - u.y * 0.57 + 0.04;
  const cover = ball(c, size, SCARF, (v, u) => {
    const d = past(u);
    if (d <= 0) return;
    const [y, z] = [u.y + d * 0.57, u.z - d * 0.82];
    const k = 1 / sqrt(u.x * u.x + y * y + z * z);
    v.set(u.x * k * size[0], y * k * size[1], z * k * size[2]);
  }, null, [30, 22]);
  // The rolled edge: where the plane of the front cuts the head.
  const edge = Array.from({ length: 17 }, (_, i) => {
    const a = -2.25 + (i / 16) * 4.5;
    const [y, z] = [0.82 * cos(a), 0.57 * cos(a)];
    const out = sqrt(1 - 0.04 * 0.04);
    const u = [sin(a) * out, y * out + 0.57 * 0.04, z * out - 0.82 * 0.04];
    return [0, 1, 2].map((k) => c[k] + u[k] * size[k] * 1.006);
  });
  const nape = [c[0], c[1] - r[1] * 0.5, c[2] - r[2] * 0.93];
  const end = (s) => strand(
    [[s * 0.02, nape[1], nape[2] - 0.02], [s * 0.07, nape[1] - 0.055, nape[2] - 0.05], [s * 0.1, nape[1] - 0.14, nape[2] - 0.03]],
    0.046,
    SCARF,
    { flat: 0.35, from: [0, nape[1], 0], tip: 0.25 },
  );
  return [cover, rope(edge, 0.017, FOLD, 28), ball([0, nape[1], nape[2] - 0.022], [0.058, 0.046, 0.042], FOLD), end(1), end(-1)];
}
