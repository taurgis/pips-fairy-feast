/**
 * @file The bush at the edge of the wood where the three robbers sit and shiver, with their house and its
 * window far off.
 */

import { Group } from 'three';
import { createLand } from '../../../render/land/land.js';
import { reseed } from '../../../render/scenery.js';
import { smallHouse } from './yard.js';

/** Where each of the three robbers crouches behind it: the big one, the thin one, the small one. */
export const HIDERS = Object.freeze([[-1.4, -1], [0.05, -1.15], [1.35, -0.9]]);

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
  // Painted bushes, as all others in the wood, so high that only hats, eyes and noses show.
  // In three parts: the one in the middle is gone when somebody has been through it.
  const sides = land.clump([[-2.35, -0.6, 1.05, 'bush'], [-1.5, -0.4, 1.55, 'bush2'], [0.85, -0.6, 1.25, 'bush'], [1.45, -0.35, 1.35, 'bush2'], [2.3, -0.6, 0.95, 'bush']]);
  const middle = land.clump([[-0.65, -0.65, 1.3, 'bush'], [0.1, -0.45, 1.6, 'bush2']]);
  const house = smallHouse(0.34);
  house.position.set(3.7, 0, -6.2);
  g.add(land.group, house);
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
      middle.visible = true;
    },
    /** Somebody went straight through: one sees the forest behind. */
    gap() {
      middle.visible = false;
    },
    update(t, calm) {
      land.update(t, calm);
      sides.position.x = calm ? 0 : Math.sin(t * 31) * 0.008 * shiver;
      middle.position.x = sides.position.x;
    },
  };
}
