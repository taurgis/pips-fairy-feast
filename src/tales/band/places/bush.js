/**
 * @file The bush at the edge of the wood where the three robbers sit and shiver, with their house and its
 * window far off.
 */

import { Group } from 'three';
import { createLand } from '../../../render/land/land.js';
import { ball, plank as block, solid } from '../../../render/figures/shapes.js';
import { reseed } from '../../../render/scenery.js';
import { leafy } from './leaves.js';

/** Where each of the three robbers crouches behind it: the big one, the thin one, the small one. */
export const HIDERS = Object.freeze([[-1.4, -1], [0.05, -1.15], [1.35, -0.9]]);

/** A thick bush of several crowns, high enough to crouch behind. */
function bush() {
  const clumps = [[-1.55, 0.36, -0.28, 0.72], [-0.65, 0.48, -0.15, 0.78], [0.25, 0.44, -0.22, 0.74], [1.2, 0.36, -0.15, 0.68], [2.0, 0.22, -0.3, 0.45], [-2.25, 0.22, -0.2, 0.45]];
  return leafy(clumps, ['#3d7a4c', '#468552', '#356c45'], ['#6fae5a', '#8cc465', '#57995a', '#a4cf6a'], 260, 0.78);
}

function farHouse() {
  const g = new Group();
  g.add(solid([], [
    block([0, 0.5, 0], [1.6, 1, 0.1], '#3a2d3f', 0.02),
    ball([0, 1, 0], [1.05, 0.65, 0.05], '#2d2340', (v, u) => { if (u.y < 0) v.y = 0; else v.x *= 1 - u.y * 0.85; }),
    block([-0.2, 0.52, 0.07], [0.5, 0.4, 0.02], '#ffd66e', 0.01),
    block([-0.2, 0.52, 0.09], [0.04, 0.4, 0.01], '#6b4a32', 0.003),
    block([-0.2, 0.52, 0.09], [0.5, 0.04, 0.01], '#6b4a32', 0.003),
  ]));
  g.position.set(3.6, 0, -6.5);
  return g;
}

export function bushPlace() {
  reseed(309);
  const g = new Group();
  const land = createLand({
    far: 'deep',
    path: [[3.6, -5], [2.8, -2.4], [3.2, 0], [2.4, 2], [2.8, 4.4]],
    wide: 0.6,
    trees: [[-5, -3, 1.2, 'fir'], [-2.4, -5.6, 1.1, 'fir2'], [1.4, -6.4, 1.05, 'fir'], [6.4, -2.6, 1.15, 'oak'], [-7, 0, 1.05, 'fir2']],
    bushes: [[-4.4, -0.8, 0.9], [4.8, -0.6, 0.8]],
    more: [[-2.9, 1.4, 1, 'toads'], [1.9, 1.7, 1, 'rocks'], [-4.4, 3.6, 1, 'verge'], [4.4, 3.6, 1, 'verge'], [0, 4.8, 1, 'verge']],
    free: [[0, -0.5, 3, 1.4]],
    shade: [[0, -0.4, 5]],
  });
  const leaves = bush();
  g.add(land.group, leaves, farHouse());
  let shiver = 0;
  return {
    group: g,
    land,
    /** How much the bush trembles with them, 0 to 1. */
    shiver(k) {
      shiver = k;
    },
    reset() {
      land.light('night');
      shiver = 1;
    },
    update(t, calm) {
      land.update(t, calm);
      leaves.position.x = calm ? 0 : Math.sin(t * 31) * 0.008 * shiver;
    },
  };
}
