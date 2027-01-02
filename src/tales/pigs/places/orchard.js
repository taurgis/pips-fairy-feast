/**
 * @file The orchard early in the morning: one old apple tree with three low branches to sit on, red apples
 * in its crown, and a little hill behind which a rolling apple can get out of sight.
 */

import { Group } from 'three';
import { ball, rod, rope } from '../../../render/figures/shapes.js';
import { createLand } from '../../../render/land/land.js';
import { flutterers } from './land.js';
import { reseed, still } from './parts.js';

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
    // Its roots, and where the crown begins: three limbs that go up into the leaves.
    ...[0.2, 1.1, 2.1, 2.95, 4.2, 5.2].map((a) => ball([x + Math.cos(a) * 0.32, 0.05, z + Math.sin(a) * 0.28], [0.26, 0.13, 0.13], '#7d5336', null, [0, -a, 0])),
    rope([[x, 1.5, z], [x - 0.35, 2, z - 0.35], [x - 0.85, 2.5, z - 0.7]], 0.12, '#7d5336'),
    rope([[x, 1.5, z], [x + 0.4, 2, z - 0.35], [x + 0.9, 2.5, z - 0.7]], 0.12, '#7d5336'),
    // Three branches, thick enough to sit on, each with its end a little up.
    rope([[x, 0.8, z], [x - 0.6, 0.98, z + 0.35], [x - 1.15, 1.12, z + 0.5]], 0.11, bark),
    rope([[x, 0.9, z], [x + 0.55, 1.08, z + 0.35], [x + 1.15, 1.22, z + 0.5]], 0.11, bark),
    rope([[x, 1.6, z], [x + 0.05, 1.9, z + 0.3], [x + 0.05, 1.95, z + 0.55]], 0.12, bark),
  ];
  for (const [dx, y, dz] of [[-1.55, 2.35, 0.14], [-0.95, 2.95, 0.04], [-0.2, 3.35, 0.14], [0.55, 3.0, 0.03], [1.35, 2.75, 0.12], [1.75, 2.45, -0.2], [-2, 2.2, -0.3], [0.9, 2.35, -0.22]]) {
    inked.push(ball([x + dx, y, z + dz], 0.11, '#e2493f'), rod([x + dx, y + 0.12, z + dz], 0.012, 0.08, bark, { sides: 5 }));
  }
  return inked;
}

export function orchard() {
  reseed(911);
  const g = new Group();
  const [x, z] = TRUNK;
  const land = createLand({
    // An hour before the sun, as in the turnip field.
    light: 'dawn',
    trees: [[-6.4, -4.2, 1.1, 'apple'], [-4, -6.4, 1, 'lime'], [0.6, -7.4, 1, 'beech'], [6.4, -4.8, 1.15, 'apple'], [-7.6, -1.8, 1.05, 'oak'], [4.6, -7.8, 1, 'birch'], [9.6, -4, 1.1]],
    bushes: [[-4.4, -2.4, 1], [5.5, -2, 0.95], [-6.4, -0.8, 0.9]],
    more: [
      [x - 1.1, z - 0.86, 0.86, 'canopy', 1.35], [x + 1.15, z - 0.84, 0.86, 'canopy', 1.4], [x, z - 0.8, 1.05, 'canopy', 1.65],
      [-3.4, -1.3, 1, 'bells'], [5.6, -0.4, 1, 'rocks'], [x - 0.5, z + 0.3, 1, 'grass'], [x + 0.5, z + 0.32, 1.1, 'grass'], [HILL[0] - 1.9, HILL[1] + 0.8, 1, 'grass'], [HILL[0] - 0.7, HILL[1] + 1.25, 1.1, 'daisy'], [HILL[0] + 0.7, HILL[1] + 1.25, 1.1, 'grass'], [HILL[0] + 1.8, HILL[1] + 0.85, 1, 'pinks'],
      [-4.4, 3.5, 1, 'verge'], [4.6, 3.5, 1, 'verge'], [-8, 3.2, 1, 'verge'], [8, 3.2, 1, 'verge'],
    ],
    free: [[-0.4, 0.9, 3.6, 1.6], [HILL[0], HILL[1], 2.6, 1.6]],
    shade: [[x + 0.3, z, 4.6]],
    knolls: [[HILL[0], -0.25, HILL[1], 2.4, 1.15, 1.3]],
  });
  g.add(land.group, still(appleTree()));
  const fly = flutterers();
  g.add(fly.object);

  return {
    group: g,
    update(t, calm) {
      fly.update(t, calm);
      land.update(t, calm);
    },
  };
}
