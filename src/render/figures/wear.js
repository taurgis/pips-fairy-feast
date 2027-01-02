/** @file What people of one piece wear besides: a knitted cap, a patch with its stitches. */

import { loft } from './loft.js';
import { ball, plank, solid } from './shapes.js';

const { cos, PI } = Math;

/** A knitted cap with a turned-up edge and a bobble, down over the ears of the hair. */
export const knitted = (colour, edge, bobble) => [
  loft([
    { y: 0.95, z: -0.11, rx: 0.05 }, { y: 0.92, z: -0.1, rx: 0.2, rz: 0.2 }, { y: 0.84, z: -0.075, rx: 0.345, rz: 0.335, tilt: -0.08 },
    { y: 0.72, z: -0.05, rx: 0.435, rz: 0.42, tilt: -0.12 }, { y: 0.6, z: -0.04, rx: 0.43, rz: 0.42, tilt: -0.16 },
  ], colour, { around: 26, steps: 2, least: 12, fold: (a, k) => 1 + 0.012 * cos(a * 13) * k }),
  loft([
    { y: 0.665, z: -0.04, rx: 0.43, rz: 0.42, tilt: -0.16 }, { y: 0.655, z: -0.04, rx: 0.47, rz: 0.458, tilt: -0.16 }, { y: 0.6, z: -0.035, rx: 0.478, rz: 0.468, tilt: -0.17 },
    { y: 0.55, z: -0.03, rx: 0.46, rz: 0.45, tilt: -0.18 }, { y: 0.56, z: -0.03, rx: 0.425, rz: 0.415, tilt: -0.18 },
  ], edge, { around: 30, steps: 1, least: 14, fold: (a) => 1 + 0.01 * cos(a * 15) }),
  ball([0, 1.0, -0.12], [0.085, 0.08, 0.085], bobble, (v, u) => v.multiplyScalar(1 + 0.07 * cos(Math.atan2(u.x, u.z) * 5) * cos(u.y * PI * 2)), null, [16, 10]),
];

/** A patch with its stitches, facing forward. */
export const stitched = (c, size, colour) => solid([], [
  plank(c, [size, size, 0.014], colour, 0.004),
  ...[-1, 1].flatMap((s) => [
    plank([c[0] + s * size * 0.5, c[1], c[2] + 0.008], [0.008, size * 0.8, 0.006], '#fdf0d8', 0.002),
    plank([c[0], c[1] + s * size * 0.5, c[2] + 0.008], [size * 0.8, 0.008, 0.006], '#fdf0d8', 0.002),
  ]),
]);
