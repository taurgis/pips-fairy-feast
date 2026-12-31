/**
 * @file The orchard early in the morning: one old apple tree with three low branches to sit on, red apples
 * in its crown, and a little hill behind which a rolling apple can get out of sight.
 */

import { Group } from 'three';
import { ball, rod, rope } from '../../../render/figures/shapes.js';
import { bush, flutterers, meadow, sky, tree } from './land.js';
import { reseed, rnd, still } from './parts.js';

/** The trunk, and where the hill behind it stands. */
export const TRUNK = Object.freeze([-1.25, -0.45]);
export const HILL = Object.freeze([2.3, -3.6]);

/** How high the hill is under a point of the meadow. */
export function hillAt(x, z) {
  const q = ((x - HILL[0]) / 2.4) ** 2 + ((z - HILL[1]) / 1.3) ** 2;
  return q < 1 ? Math.max(0, -0.25 + 1.15 * Math.sqrt(1 - q)) : 0;
}

function appleTree() {
  const [x, z] = TRUNK;
  const bark = '#8a5c3b';
  const inked = [
    rod([x, 0.9, z], 0.3, 1.9, bark, { top: 0.2 }),
    // Three branches, thick enough to sit on, each with its end a little up.
    rope([[x, 0.8, z], [x - 0.6, 0.98, z + 0.35], [x - 1.15, 1.12, z + 0.5]], 0.11, bark),
    rope([[x, 0.9, z], [x + 0.55, 1.08, z + 0.35], [x + 1.15, 1.22, z + 0.5]], 0.11, bark),
    rope([[x, 1.6, z], [x + 0.05, 1.9, z + 0.3], [x + 0.05, 1.95, z + 0.55]], 0.12, bark),
  ];
  for (const [dx, y, dz, r] of [[-1.25, 2.55, -0.5, 0.9], [1.2, 2.6, -0.55, 0.92], [0, 3.1, -0.65, 1.15], [-0.5, 2.5, -0.85, 0.95], [0.65, 2.3, -0.9, 0.9], [-1.8, 2.0, -0.8, 0.6], [1.85, 2.05, -0.8, 0.6]]) {
    inked.push(ball([x + dx, y, z + dz], [r, r * 0.82, r * 0.7], ['#4c9c55', '#57a858', '#66b660'][Math.abs(Math.round(dx * 3)) % 3]));
  }
  for (const [dx, y, dz] of [[-1.55, 2.35, 0.14], [-0.95, 2.95, 0.04], [-0.2, 3.35, 0.14], [0.55, 3.0, 0.03], [1.35, 2.75, 0.12], [1.75, 2.25, -0.2], [-1.95, 1.9, -0.3], [0.9, 2.35, -0.22]]) {
    inked.push(ball([x + dx, y, z + dz], 0.11, '#e2493f'), rod([x + dx, y + 0.12, z + dz], 0.012, 0.08, bark, { sides: 5 }));
  }
  return inked;
}

export function orchard() {
  reseed(911);
  const g = new Group();
  g.add(sky());
  const things = [];
  const grass = meadow(things, 1.6);
  for (const [x, z, s] of [[-6.4, -4.2, 1.2], [-4.2, -6, 1], [0.4, -6.4, 1.05], [6.4, -4.6, 1.25], [-7.4, -1.6, 1.1]]) things.push(...tree(x, z, s));
  for (const [x, z, s] of [[-4.3, -2, 0.5], [5.4, -1.8, 0.45]]) things.push(...bush(x, z, s));
  things.push(ball([HILL[0], -0.25, HILL[1]], [2.4, 1.15, 1.3], '#7fbc62', null, null, [30, 14]));
  for (let i = 0; i < 9; i += 1) {
    const x = rnd(-3.4, 3.4);
    const z = rnd(0.2, 2.4);
    things.push(ball([x, 0.03, z], [0.06, 0.03, 0.06], '#ffd24d'), ball([x, 0.045, z], [0.02, 0.02, 0.02], '#fff6da'));
  }
  g.add(still([...things, ...appleTree()], grass));
  const fly = flutterers();
  g.add(fly.object);

  return {
    group: g,
    update(t, calm) {
      fly.update(t, calm);
    },
  };
}
