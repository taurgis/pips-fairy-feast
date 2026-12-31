/** @file What the places of this tale are made of besides the scenery that every place shares: mother's basket. */

import { Group } from 'three';
import { ball, loop, solid } from '../../../render/figures/shapes.js';

export { backdrop, distance, farTrunk, flower, ground, path, reseed, ridge, rnd, still, tuft } from '../../../render/scenery.js';

/** Mother's basket, with a cake in it that can be taken out. */
export function basket() {
  const g = new Group();
  const cake = solid([
    ball([0, 0.03, 0], [0.15, 0.09, 0.12], '#d9984f'),
    ball([0, 0.08, 0], [0.12, 0.05, 0.095], '#fff3e2'),
    ball([0.02, 0.135, 0], 0.03, '#d8262f'),
  ]);
  g.add(
    solid([
      ball([0, -0.03, 0], [0.21, 0.13, 0.16], '#b9813f', (v, u) => {
        if (u.y > 0.2) v.y = 0.026;
      }),
      loop([0, 0, 0], 0.19, 0.022, '#9a6530', { rot: [Math.PI / 2, 0, 0] }),
      loop([0, 0, 0], 0.18, 0.017, '#9a6530', { arc: Math.PI }),
    ]),
    cake,
  );
  return Object.assign(g, { cake });
}
