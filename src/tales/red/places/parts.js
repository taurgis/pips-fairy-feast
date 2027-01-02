/** @file What the places of this tale are made of besides the scenery that every place shares: mother's basket. */

import { Group } from 'three';
import { bake, show } from '../../../render/figures/bake.js';
import { ball, loop, rod, solid } from '../../../render/figures/shapes.js';

export { backdrop, distance, farTrunk, flower, ground, path, reseed, ridge, rnd, still, tuft } from '../../../render/scenery.js';

/** Mother's basket, with a cake in it. One picture, so that the flowers in it cost nothing more to draw. */
export function basket() {
  const g = new Group();
  g.add(
    solid([
      ball([0, -0.03, 0], [0.21, 0.13, 0.16], '#b9813f', (v, u) => {
        if (u.y > 0.2) v.y = 0.026;
      }),
      loop([0, 0, 0], 0.19, 0.022, '#9a6530', { rot: [Math.PI / 2, 0, 0] }),
      loop([0, 0, 0], 0.18, 0.017, '#9a6530', { arc: Math.PI }),
      ball([0, 0.03, 0], [0.15, 0.09, 0.12], '#d9984f'),
      ball([0, 0.08, 0], [0.12, 0.05, 0.095], '#fff3e2'),
      ball([0.02, 0.135, 0], 0.03, '#d8262f'),
    ]),
  );
  // What she picks sticks out of it, one for each flower.
  const blooms = ['#ff7d92', '#b58be8', '#ffb347'].map((colour, i) => {
    const x = (i - 1) * 0.11;
    const one = new Group();
    one.add(
      solid([
        rod([x, 0.1, -0.05], 0.012, 0.22, '#4f9a45', { rot: [0, 0, -x * 1.6] }),
        ...[0, 1, 2, 3, 4].map((k) => {
          const a = (k / 5) * Math.PI * 2;
          return ball([x * 1.5 + Math.cos(a) * 0.05, 0.23 + Math.sin(a) * 0.05, -0.04], [0.038, 0.038, 0.02], colour);
        }),
        ball([x * 1.5, 0.23, -0.015], 0.03, '#ffd24d'),
      ]),
    );
    g.add(one);
    return one;
  });
  const tree = bake(g);
  const bones = blooms.map(tree.bone);
  /** Shows flower `i` in it, or with -1 empties it. */
  const flower = (i) => {
    if (i < 0) bones.forEach((one) => show(one, false));
    else show(bones[i], true);
  };
  flower(-1);
  return Object.assign(tree.object, { flower });
}
