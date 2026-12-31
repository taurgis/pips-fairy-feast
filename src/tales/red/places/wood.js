/** @file The wood, with the path off which the flowers grow. */

import { Group } from 'three';
import { butterflies } from 'pips-engine/world/life/butterflies.js';
import { bake } from '../../../render/figures/bake.js';
import { placed } from '../../../render/figures/shapes.js';
import { createLand } from '../../../render/land/land.js';
import { beams } from '../../../render/pictures.js';
import { flower, reseed } from './parts.js';

export function wood() {
  // Where the cottage left off, as in the approved trial.
  reseed(974237040);
  const g = new Group();
  const land = createLand({
    far: 'deep',
    boughs: [[-5.4, 3.5, -1.5, 1.15], [5.6, 3.7, -1.3, 1.1, true], [0.6, 4.3, -3, 1.2]],
    path: [[-9, 1], [-7, 0.9], [-5.2, 0.85], [-3.4, 0.65], [-1.6, 0.6], [0.2, 0.7], [2, 0.5], [2.9, 0.2], [3.7, -0.3], [4.4, -1], [4.9, -1.8], [5.3, -2.7], [5.6, -3.7]],
    wide: 0.6,
    trees: [[2.35, -1.7, 0.92, 'trunk'], [-3.9, -2.6, 0.95, 'trunk2'], [-6.6, -1.2, 1.05, 'trunk'], [6.6, -1.6, 1.05, 'trunk2'], [-0.9, -4.8, 0.85, 'trunk'], [4.6, -4.6, 0.9, 'trunk'], [-6.4, -5.6, 0.9, 'trunk2'], [1.6, -7.4, 0.9, 'trunk2'], [7.4, -6.8, 0.9, 'trunk'], [-3.4, -8.4, 0.9, 'trunk']],
    bushes: [[-2.6, -3.3, 1.1], [0.7, -3.7, 1.15], [-5.3, -1.9, 1], [4.4, -2.7, 0.9], [7.4, 0, 1.1]],
    more: [[-3.1, -1.7, 1, 'toads'], [5.35, 0.9, 1, 'toads'], [-1.7, -2.6, 1.1, 'fern'], [3.4, -1.9, 1, 'fern'], [-4.9, -0.7, 1, 'fern'], [0.4, -2, 1, 'bells'], [-7.4, 0.2, 1, 'fern'], [1.2, -5.2, 1.2, 'fern'], [-0.1, -2.9, 1, 'log'], [6, -0.2, 1, 'fern'], [-6.4, 3.3, 1, 'verge'], [6.6, 3.3, 1, 'verge']],
    grass: 70,
    free: [[0, 1.6, 4, 1.2]],
  });
  g.add(land.group);
  const colours = ['#ff7d92', '#ffffff', '#b58be8', '#ffb347', '#ff7d92', '#ffffff', '#b58be8'];
  const meadow = new Group();
  const stems = [
    [-3.1, 1.75],
    [-2.35, 2.05],
    [-1.55, 1.8],
    [-0.75, 2.1],
    [0.55, 2.05],
    [1.4, 1.85],
    [2.2, 1.6],
  ].map(([x, z], i) => {
    const f = placed(flower(colours[i], 1.25), x, 0, z);
    meadow.add(f);
    return f;
  });
  const tree = bake(meadow);
  g.add(tree.object);
  const flowers = stems.map(tree.bone);
  const sun = beams();
  sun.set([[-4.4, -1.4, 1.5, 9], [-1.2, -2.2, 1, 9], [1.5, -1.6, 1.4, 9], [4.9, -2.4, 1.7, 9]], 0);
  g.add(sun.mesh);
  const fly = butterflies({
    spots: [
      [-3.3, -0.5],
      [-0.2, -1],
      [0.5, -0.8],
      [3.8, -0.4],
    ],
    kinds: [0, 2],
    size: 0.62,
    seed: 9,
  });
  fly.object.position.z = 1.4;
  g.add(fly.object);
  return {
    group: g,
    flowers,
    update(t, calm) {
      sun.mesh.material.uniforms.time.value = calm ? 0 : t;
      fly.update(t, calm);
      land.update(t, calm);
      flowers.forEach((f, i) => {
        if (!f.userData.gone) f.rotation.z = calm ? 0 : Math.sin(t * 1.1 + i) * 0.05;
      });
    },
  };
}
