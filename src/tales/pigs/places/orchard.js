/**
 * @file The orchard early in the morning: one old apple tree with three branches to sit on, high up, red apples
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
/** How far the branches the pigs sit on are raised: out of the wolf's reach, even when he sits up. */
export const LIFT = 1.75;

/** How high the hill is under a point of the meadow. */
export function hillAt(x, z) {
  const q = ((x - HILL[0]) / 2.4) ** 2 + ((z - HILL[1]) / 1.3) ** 2;
  return q < 1 ? Math.max(0, -0.25 + 1.15 * Math.sqrt(1 - q)) : 0;
}

/** A limb that is thick where it leaves the trunk and thin at its end. */
const limb = (path, thick, thin, colour) => rope(path, (t) => thick + (thin - thick) * t, colour, 12);

function appleTree() {
  const [x, z] = TRUNK;
  const bark = '#8a5c3b';
  const dark = '#7d5336';
  /** A point of the tree: to the side of the trunk, up, and to the front. */
  const at = (dx, y, dz) => [x + dx, y, z + dz];
  /** A branch to sit on, level where a pig sits, its end turned up into the leaves. */
  const seat = (path, more) => [limb(path, 0.14, 0.09, bark), limb(more, 0.09, 0.025, bark)];
  const inked = [
    // The trunk leans a little one way and back again.
    limb([at(0, 0, 0), at(-0.08, 1.2, -0.02), at(0.06, 2.4, -0.04), at(0, 3.5, -0.08)], 0.34, 0.14, bark),
    // Its roots.
    ...[0.2, 1.1, 2.1, 2.95, 4.2, 5.2].map((a) => ball([x + Math.cos(a) * 0.32, 0.05, z + Math.sin(a) * 0.28], [0.26, 0.13, 0.13], dark, null, [0, -a, 0])),
    // The two low ones, forked, and the third one above them that comes towards the child.
    ...seat([at(0, 0.8 + LIFT - 0.25, 0), at(-0.6, 0.98 + LIFT, 0.35), at(-1.15, 1.12 + LIFT, 0.5)], [at(-1.15, 1.12 + LIFT, 0.5), at(-1.55, 1.45 + LIFT, 0.3), at(-1.75, 2 + LIFT, -0.1)]),
    ...seat([at(0, 0.9 + LIFT - 0.25, 0), at(0.55, 1.08 + LIFT, 0.35), at(1.15, 1.22 + LIFT, 0.5)], [at(1.15, 1.22 + LIFT, 0.5), at(1.55, 1.55 + LIFT, 0.3), at(1.75, 2.1 + LIFT, -0.1)]),
    ...seat([at(0, 1.4 + LIFT, -0.05), at(0.05, 1.9 + LIFT, 0.3), at(0.05, 1.95 + LIFT, 0.55)], [at(0.05, 1.95 + LIFT, 0.55), at(0.3, 2.2 + LIFT, 0.45), at(0.55, 2.6 + LIFT, 0.2)]),
    // The crown's own limbs.
    limb([at(0, 2.9, -0.06), at(-0.45, 3.8, -0.3), at(-1, 4.4, -0.5)], 0.13, 0.03, dark),
    limb([at(0, 3.1, -0.06), at(0.5, 3.9, -0.3), at(1.05, 4.35, -0.5)], 0.12, 0.03, dark),
    limb([at(0, 3.4, -0.08), at(0.05, 4.2, -0.2), at(-0.1, 4.9, -0.4)], 0.11, 0.03, dark),
  ];
  for (const [dx, y, dz] of [[-1.65, 3.75, 0.1], [-0.95, 4.35, -0.05], [-0.2, 4.6, 0.05], [0.65, 4.4, -0.05], [1.45, 4.1, 0.05], [1.95, 3.65, -0.3], [-2.15, 3.25, -0.35], [0.95, 3.6, -0.35], [-0.75, 3.55, -0.4]]) {
    inked.push(ball([x + dx, y, z + dz], 0.165, '#e2493f'), rod([x + dx, y + 0.18, z + dz], 0.016, 0.1, bark, { sides: 5 }));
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
      // The crown: three behind the trunk and two small ones before its upper limbs, round the sitting pigs.
      [x - 1.25, z - 0.86, 1, 'canopy', 2.35], [x + 1.25, z - 0.84, 1, 'canopy', 2.45], [x, z - 0.8, 1.25, 'canopy', 2.75],
      [x - 1.45, z - 0.22, 0.42, 'canopy', 3.55], [x + 1.35, z - 0.2, 0.42, 'canopy', 3.6],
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
