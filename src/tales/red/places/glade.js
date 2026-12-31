/** @file A glade far from the path: flowers all around, where she picks and the butterflies come. */

import { Group } from 'three';
import { butterflies } from 'pips-engine/world/life/butterflies.js';
import { bake } from '../../../render/figures/bake.js';
import { placed } from '../../../render/figures/shapes.js';
import { createLand } from '../../../render/land/land.js';
import { beams } from '../../../render/pictures.js';
import { flower, reseed } from './parts.js';

const COLOURS = ['#ff7d92', '#ffffff', '#b58be8', '#ffb347', '#ffd24d'];
/** The flowers she picks, from left to right, and behind them the others. */
const STEMS = [
  [-2.1, 0.5], [-1.2, 0.2], [-0.2, 0.45], [2.5, 0.3], [3.3, 0.7], [-3.1, 1], [-3.8, -0.2], [0.9, -0.5], [3.9, -0.3], [1.9, -0.6],
  [-0.9, 2.3], [2.3, 2.1], [-2.6, 2.2], [3.6, 2.2],
];

export function glade() {
  reseed(58219);
  const g = new Group();
  const land = createLand({
    far: 'deep',
    boughs: [[-5.8, 3.8, -1.6, 1.1], [6, 3.6, -1.4, 1.1, true]],
    trees: [[-5.2, -2.2, 1.05, 'trunk'], [6, -2.4, 1.05, 'trunk2'], [-2.6, -5.4, 0.9, 'birch'], [3.6, -5.6, 0.95, 'lime'], [-7.6, -5, 1, 'oak'], [8.2, -5.4, 1, 'beech'], [0.4, -7.4, 1, 'trunk2'], [-4.4, -8, 0.9, 'trunk']],
    bushes: [[-3.8, -3.2, 1], [1.6, -3.6, 1.05], [5, -3.4, 0.9]],
    more: [[-4.6, -0.4, 1.1, 'bells'], [4.8, 0.2, 1.1, 'bells'], [-1.4, -2.4, 1, 'daisy'], [-0.4, -2.2, 1.2, 'pinks'], [2.6, -2.1, 1.1, 'blues'], [3.4, -1.6, 1, 'daisy'], [-3, -1.6, 1.1, 'pinks'], [0.8, -2.6, 1.2, 'fern'], [-6.2, 2.9, 1, 'verge'], [6.4, 2.9, 1, 'verge']],
    grass: 130,
    free: [[0.4, 1.1, 3.2, 1]],
  });
  g.add(land.group);
  const meadow = new Group();
  const stems = STEMS.map(([x, z], i) => {
    const f = placed(flower(COLOURS[i % COLOURS.length], 1.3), x, 0, z);
    meadow.add(f);
    return f;
  });
  const tree = bake(meadow);
  g.add(tree.object);
  const flowers = stems.map(tree.bone);
  const sun = beams();
  sun.set([[-3, -1.6, 1.3, 9], [1.4, -1.8, 1.8, 9], [4, -2.2, 1.1, 9]], 0);
  g.add(sun.mesh);
  const fly = butterflies({ spots: [[-3.4, 0.4], [-2.6, -0.6], [3.3, -0.3], [4, 0.6]], kinds: [2], size: 0.55, seed: 17 });
  fly.object.position.z = 0.8;
  g.add(fly.object);
  return {
    group: g,
    flowers,
    update(t, calm) {
      sun.mesh.material.uniforms.time.value = calm ? 0 : t;
      fly.update(t, calm);
      land.update(t, calm);
      flowers.forEach((f, i) => {
        if (!f.userData.gone) f.rotation.z = calm ? 0 : Math.sin(t * 1.1 + i) * 0.06;
      });
    },
  };
}
