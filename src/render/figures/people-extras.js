/** @file What only some people have: boots, a hood, and more that hangs loose from the head than a braid or a bun. */

import { BONE } from './pose.js';
import { ball, loop, placed, solid } from './shapes.js';

/** A boot comes up over the ankle and has a turned edge: what goes with the shin. @param {string} leather */
export const boot = (leather) => [
  ball([0, -BONE.shin + 0.045, 0.004], [0.09, 0.095, 0.094], leather),
  loop([0, -BONE.shin + 0.125, 0.002], 0.072, 0.017, '#c99a6b', { rot: [Math.PI / 2, 0, 0], seg: [5, 14] }),
];

/**
 * Hangs things from the head that swing after it, each about the point it hangs from.
 * @param {import('three').Object3D} head @param {{ at: number[], parts: any[], long?: number }[]} list
 */
export function hangs(head, list) {
  return list.map(({ at, parts, long = 1 }) => {
    const object = placed(solid(parts), at[0], at[1], at[2]);
    head.add(object);
    return { object, long };
  });
}

/** About where the middle of a hood is, over the neck. */
export const [HOOD_Y, HOOD_Z] = [0.42, -0.1];

/** A hood round its own middle: on a head of size `r` it sits at `HOOD_Y`, `HOOD_Z`. @param {string} colour @param {number} r */
export const hoodShapes = (colour, r) => [
  ball([0, 0, 0], [r * 1.24, r * 1.22, r * 1.16], colour, (v, u) => {
    if (u.z > 0.25) v.z = r * 0.29;
    const k = Math.max(0, u.y - 0.55) * Math.max(0, 0.6 - u.z);
    v.y += k * 0.3;
    v.z -= k * 0.35;
  }),
  loop([0, 0, 0.02 - HOOD_Z], r * 1.17, 0.05, colour, { rot: [-0.06, 0, 0] }),
];
