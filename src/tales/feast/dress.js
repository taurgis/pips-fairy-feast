/** @file What the clothes of the people of this tale share: a neck and shoulders, whole sleeves, a wide skirt. */

import { ball, rod, rope, solid } from '../../render/figures/shapes.js';

/** A short neck and puffed shoulders: a head sits on a body, not on a point. */
export const neck = (skin, coat, wide = 0.25) => [
  ball([0, 0.85, 0.01], [0.086, 0.11, 0.084], skin),
  ball([0, 0.73, 0], [wide * 0.85, 0.13, wide * 0.65], coat),
  ...[1, -1].map((s) => ball([s * wide, 0.675, 0.02], [0.115, 0.105, 0.115], coat)),
];

/** Sleeves that are one line from shoulder to wrist, with no waist at the elbow. */
export function sleeves(arms, colour, wide = 1) {
  for (const arm of arms) {
    arm.upper.add(solid([], [rod([0, -0.1, 0], 0.09 * wide, 0.21, colour, { top: 0.094 * wide, sides: 10 })]));
    arm.fore.add(solid([], [rod([0, -0.07, 0], 0.072 * wide, 0.16, colour, { top: 0.088 * wide, sides: 10 })]));
  }
}

/** A skirt that runs out from the waist to a round, straight hem. */
export function bell(v, u) {
  const down = (1 - u.y) / 2;
  const wide = 0.42 + 0.7 * down ** 0.9;
  v.x *= wide;
  v.z *= wide;
  if (v.y < -0.26) v.y = -0.26 - (-0.26 - v.y) * 0.15;
}

/** How far forward the head reaches at `x`, `y`: where a thing on the face lies. */
export const headFront = (x, y) => Math.sqrt(Math.max(0, 1 - (x / 0.4) ** 2 - ((y - 0.36) / 0.38) ** 2)) * 0.368;

/** The short dress that every person wears under a gown, as the builder of people makes it. */
export const DRESS = Object.freeze({ y: 0.355, rx: 0.42, ry: 0.5, rz: 0.36, flare: 0.85 });

/** A mouth that turns down, for who is cross. It takes the place of the smile (`self.cross`). */
export function frown(head) {
  const curve = Array.from({ length: 9 }, (_, i) => {
    const x = (i - 4) * 0.018;
    const y = 0.207 - (x / 0.072) ** 2 * 0.032;
    return [x, y, headFront(x, y) + 0.008];
  });
  const group = solid([], [rope(curve, 0.012, '#8a3b35', 16)]);
  head.add(group);
  return group;
}

/** Where the surface of a ball of cloth with a bell's hem is in front, at `x`, `y`: to lay a thing flat on it. */
export function frontOf({ x: cx = 0, y: cy, z: cz = 0, rx, ry, rz, flare }, x, y) {
  const uy = Math.max(-1, Math.min(1, (y - cy) / ry));
  const wide = 0.42 + flare * ((1 - uy) / 2) ** 0.8;
  return cz + rz * wide * Math.sqrt(Math.max(0, 1 - uy * uy - ((x - cx) / (rx * wide)) ** 2));
}

/**
 * A long gown from the waist to its hem, as a bell: `at(a, k)` is the point `a` round it from the front and
 * `k` of the way down, and `shape` makes a ball into it.
 */
export function gown({ top, high, waist, hem, deep = 0.9 }) {
  // Waist and hem are wide enough to go round the short dress under it, so that no seam of that shows.
  const radius = (k) => waist + (hem - waist) * k ** 0.75;
  const at = (a, k, out = 1) => [Math.sin(a) * radius(k) * out, top - k * high, Math.cos(a) * radius(k) * deep * out];
  const shape = (v, u) => {
    const down = (1 - u.y) / 2;
    const flat = Math.hypot(u.x, u.z) || 1;
    const a = Math.atan2(u.x, u.z);
    // The last part of the ball closes the hem from below.
    const k = Math.min(1, down / 0.86);
    const r = down <= 0.86 ? radius(k) * Math.min(1, flat * 3) : radius(1) * ((1 - down) / 0.14);
    v.set(Math.sin(a) * r, top - k * high + (down > 0.86 ? 0.02 * (down - 0.86) : 0), Math.cos(a) * r * deep);
  };
  const hoop = (k, thick, colour) => rope(Array.from({ length: 29 }, (_, i) => at((i / 28) * Math.PI * 2, k, 1.005)), thick, colour, 40);
  return { at, shape, hoop, cloth: (colour) => ball([0, 0, 0], [1, 1, 1], colour, shape, null, [34, 18]) };
}
