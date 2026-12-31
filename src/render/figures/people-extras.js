/** @file What only some people have: boots, and more that hangs loose from the head than a braid or a bun. */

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
