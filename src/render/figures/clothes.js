/** @file What the people of several tales put on over the builder's shapes: hips, a neck, a collar and sleeves. */

import { ball, rod, solid } from './shapes.js';

/** Hips under a coat or a dress, so that the legs do not start in the air. The torso turns about them. */
export const hips = (colour, wide = 0.21, high = 0.2) => [ball([0, high, 0], [wide, high * 0.95, wide * 0.8], colour)];

/** A short neck, and puffed shoulders where the sleeves start: a head sits on a body, not on a point. */
export const neck = (skin, coat, wide = 0.27) => [
  ball([0, 0.85, 0.01], [0.092, 0.11, 0.09], skin),
  ball([0, 0.73, 0], [wide * 0.85, 0.13, wide * 0.65], coat),
  ...[1, -1].map((s) => ball([s * wide, 0.675, 0.02], [0.12, 0.11, 0.12], coat)),
];

/** The two leaves of a collar. */
export const collar = (colour) => [1, -1].map((s) => ball([s * 0.085, 0.805, 0.13], [0.09, 0.035, 0.055], colour, null, [0.55, s * 0.45, -s * 0.3]));

/** Sleeves that are one line from shoulder to wrist, with no waist at the elbow. */
export function sleeves(arms, colour, wide = 1) {
  for (const arm of arms) {
    arm.upper.add(solid([], [rod([0, -0.1, 0], 0.092 * wide, 0.21, colour, { top: 0.096 * wide, sides: 10 })]));
    arm.fore.add(solid([], [rod([0, -0.07, 0], 0.074 * wide, 0.16, colour, { top: 0.09 * wide, sides: 10 })]));
  }
}
