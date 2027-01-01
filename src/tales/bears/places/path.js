/**
 * @file The path through the wood, where the bears walk and Pip meets her: tall trunks close by that shake
 * under a heavy step, a fallen log, and the tree under which the wolf sits.
 */

import { Group } from 'three';
import { ball, finely, flat, rod, rope, solid } from '../../../render/figures/shapes.js';
import { createLand } from '../../../render/land/land.js';
import { reseed, rnd, still } from '../../../render/scenery.js';
import { flutterers } from './land.js';

/** How far the walkers are from the front, and where the trees that shake stand. */
export const LANE = 0.55;
const TREES = Object.freeze([[-3.5, -1.5], [-0.4, -1.9], [2.7, -1.55]]);
/** The great tree of the wolf. */
export const TREE = Object.freeze([2.6, -0.85]);

/** A young tree close by, with a crown that can shake. */
function sapling(x, z, i) {
  const g = new Group();
  const trunk = solid([rod([0, 0.9, 0], 0.11 + (i % 2) * 0.02, 1.8, '#8a6242', { top: 0.07, sides: 10 }), rope([[0, 1.1, 0], [0.25, 1.4, 0], [0.42, 1.65, 0]], 0.04, '#8a6242', 8)]);
  const crown = new Group();
  crown.position.y = 1.9;
  const greens = ['#6fae4e', '#83c05c', '#5f9e4a'];
  crown.add(solid(Array.from({ length: 7 }, (_, k) => ball([Math.cos(k * 2.3) * 0.34 * (k ? 1 : 0), Math.sin(k * 1.7) * 0.22, Math.sin(k * 2.3) * 0.18], [0.45, 0.36, 0.3], greens[(k + i) % 3], null, null, finely([16, 11])))));
  // Apples or cones, so that the trees are told apart.
  if (i !== 1) crown.add(solid([], Array.from({ length: 6 }, () => flat([rnd(-0.5, 0.5), rnd(-0.28, 0.28), 0.36], [0.06, 0.06, 0.02], i ? '#e8637a' : '#ffd24d'))));
  g.add(trunk, crown);
  g.position.set(x, 0, z);
  return { group: g, crown };
}

export function path() {
  reseed(77);
  const g = new Group();
  const land = createLand({
    far: 'deep',
    path: [[-10, 0.9], [-5, 0.55], [-1, 0.7], [2, 0.55], [5, 0.65], [10, 0.4]],
    wide: 0.75,
    trees: [[-6.4, -2.6, 1.25, 'oak'], [-4.6, -5, 1.1, 'beech'], [-1.8, -4.4, 1.05, 'birch'], [1.4, -5.6, 1.1, 'lime'], [4.6, -3.4, 1.15, 'blue'], [6.8, -2.2, 1.1, 'fir'], [-8.6, -4.4, 1.1, 'fir2'], [9, -4.6, 1.1], [0.2, -7.6, 1.2]],
    bushes: [[-5.4, -1.3, 1], [-2.2, -1.5, 0.85, 'roses'], [1.2, -1.7, 0.9], [4.4, -1.4, 1], [-7.4, -0.4, 0.9], [7.6, -0.5, 0.9]],
    more: [[-2.9, -0.6, 1, 'fern'], [0.9, -0.55, 1, 'toads'], [4, -0.55, 1, 'bells'], [-4.8, -0.5, 1, 'daisy'], [-4.6, 2.3, 1, 'verge'], [4.6, 2.4, 1, 'verge'], [-7.2, 2.2, 1, 'verge'], [7.4, 2.2, 1, 'verge'], [-1.6, 2.6, 1, 'pinks']],
    free: [[0, 0.55, 8, 0.8], [2.6, -0.85, 1, 0.8]],
    boughs: [[-6, 3.3, 1, 1.1], [6.2, 3.4, 1, 1.1, true]],
  });
  const saplings = TREES.map(([x, z], i) => sapling(x, z, i));
  // The great tree of the wolf: an old trunk with a knot, and roots to sit against.
  const [wx, wz] = TREE;
  const great = still([
    rod([wx + 0.15, 1.3, wz - 0.25], 0.32, 2.6, '#8a6242', { top: 0.24, sides: 14 }),
    ...[[-0.45, 0.15], [0.55, 0.05], [0.05, 0.28]].map(([dx, dz]) => ball([wx + dx, 0.08, wz + dz - 0.1], [0.3, 0.12, 0.2], '#7a5136')),
    ...Array.from({ length: 9 }, (_, k) => ball([wx + 0.15 + Math.cos(k * 2.1) * 0.62, 2.75 + Math.sin(k * 1.9) * 0.3, wz - 0.3], [0.6, 0.45, 0.35], ['#5f9e4a', '#6fae4e'][k % 2])),
  ], [flat([wx + 0.05, 1.45, wz + 0.04], [0.07, 0.11, 0.02], '#4d3521')]);
  const fly = flutterers();
  g.add(land.group, great, fly.object, ...saplings.map((s) => s.group));

  const shakes = saplings.map(() => 0);
  return {
    group: g,
    /** A heavy step: the trees shake. @param {number} [much] */
    shake(much = 1) {
      shakes.forEach((_, i) => {
        shakes[i] = Math.max(shakes[i], much * (0.55 + i * 0.05));
      });
    },
    night(on) {
      land.light(on ? 'dawn' : 'day');
    },
    reset() {
      shakes.fill(0);
    },
    update(t, calm, dt) {
      land.update(t, calm);
      fly.update(t, calm);
      saplings.forEach((s, i) => {
        shakes[i] = Math.max(0, shakes[i] - dt * 1.3);
        const k = calm ? 0 : shakes[i];
        s.crown.rotation.z = Math.sin(t * 17 + i) * k * 0.12 + (calm ? 0 : Math.sin(t * 0.8 + i * 2) * 0.02);
        s.crown.position.y = 1.9 - Math.abs(Math.sin(t * 13 + i)) * k * 0.07;
      });
    },
  };
}
