/** @file What the places of this tale are made of besides the scenery that every place shares: mother's basket. */

import { Group } from 'three';
import { bake, show } from '../../../render/figures/bake.js';
import { ball, loop, rod, solid } from '../../../render/figures/shapes.js';
import { unlined } from '../cake-props.js';

export { backdrop, distance, farTrunk, flower, ground, path, reseed, ridge, rnd, still, tuft } from '../../../render/scenery.js';

/** The little bottle of juice with its neck and cork, standing on `x, y, z`. */
export const juice = (x, y, z) => [
  rod([x, y + 0.07, z], 0.05, 0.14, '#f2a03d'),
  ball([x, y + 0.14, z], [0.05, 0.03, 0.05], '#f2a03d'),
  rod([x, y + 0.18, z], 0.022, 0.07, '#f2a03d'),
  rod([x, y + 0.23, z], 0.027, 0.035, '#8d5630'),
  ball([x, y + 0.06, z + 0.046], [0.032, 0.036, 0.012], '#fff3e2'),
];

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
    ]),
  );
  // The cake and the bottle each on a bone of their own: at the table they come out.
  const inside = [
    [
      ball([-0.02, 0.03, 0], [0.14, 0.09, 0.115], '#d9984f'),
      ball([-0.02, 0.06, 0], [0.137, 0.02, 0.113], '#e05c5c'),
      ball([-0.02, 0.085, 0], [0.115, 0.05, 0.095], '#fff3e2'),
      ball([0, 0.14, 0], 0.03, '#d8262f'),
    ],
    juice(0.14, -0.02, 0.05),
  ].map((shapes) => {
    const one = new Group();
    one.add(solid(shapes));
    g.add(one);
    return one;
  });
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
  const [cake, bottle] = inside.map(tree.bone);
  /** Shows flower `i` in it, or with -1 empties it. */
  const flower = (i) => {
    if (i < 0) bones.forEach((one) => show(one, false));
    else show(bones[i], true);
  };
  flower(-1);
  return Object.assign(unlined(tree.object), {
    flower,
    /** @param {boolean} on */
    cake: (on) => show(cake, on),
    /** @param {boolean} on */
    bottle: (on) => show(bottle, on),
  });
}
