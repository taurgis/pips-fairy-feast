/** @file A glade far from the path: flowers all around, where she picks and the butterflies come. */

import { Group } from 'three';
import { butterflies } from 'pips-engine/world/life/butterflies.js';
import { bake } from '../../../render/figures/bake.js';
import { ball, ease, placed, rod, solid } from '../../../render/figures/shapes.js';
import { createLand } from '../../../render/land/land.js';
import { beams } from '../../../render/pictures.js';
import { flower, reseed } from './parts.js';

const COLOURS = ['#ff7d92', '#ffffff', '#b58be8', '#ffb347', '#ffd24d'];
/** The flowers she picks, from left to right, and behind them the others. */
const STEMS = [
  [-2.1, 0.5], [-1.2, 0.2], [-0.2, 0.45], [2.5, 0.3], [3.3, 0.7], [-3.1, 1], [-3.8, -0.2], [0.9, -0.5], [3.9, -0.3], [1.9, -0.6],
  [-0.9, 2.3], [2.3, 2.1], [-2.6, 2.2], [3.6, 2.2],
];

/** The tall flower that opens under a finger, for a butterfly to sit on: its stem is one unit long. */
function tall() {
  const leaf = (x, y, turn) => ball([x, y, 0], [0.16, 0.035, 0.07], '#56a84c', null, [0, 0, turn]);
  const stem = solid([rod([0, 0.5, 0], 0.024, 1, '#4f9a45'), leaf(-0.13, 0.35, 2.6), leaf(0.13, 0.55, 0.55)]);
  const head = solid([
    ...[0, 1, 2, 3, 4, 5].map((k) => {
      const a = (k / 6) * Math.PI * 2;
      return ball([Math.cos(a) * 0.13, Math.sin(a) * 0.06, Math.sin(a) * 0.07], [0.1, 0.05, 0.085], k % 2 ? '#fff6f8' : '#ffdbe4', null, [0, 0, a * 0.35]);
    }),
    ball([0, 0.035, 0.02], [0.085, 0.05, 0.08], '#ffc93c'),
  ]);
  const g = new Group();
  g.add(stem, head);
  g.visible = false;
  return { object: g, stem, head };
}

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
  const own = tall();
  g.add(own.object);
  /** How far the tall flower has grown, and how high it will stand. */
  let grown = 0;
  let high = 1;
  const grow = () => {
    const k = ease(grown);
    own.stem.scale.y = Math.max(0.001, high * k);
    own.head.position.y = high * k;
    own.head.scale.setScalar(0.2 + 0.8 * ease(grown * 1.6 - 0.6));
  };
  return {
    group: g,
    flowers,
    /** Lets the tall flower grow up to just under this spot, and stay. */
    bloom([x, y, z]) {
      own.object.position.set(x, 0, z);
      own.object.visible = true;
      [grown, high] = [0, y - 0.04];
      grow();
    },
    reset() {
      own.object.visible = false;
    },
    update(t, calm, dt = 0.016) {
      if (own.object.visible && grown < 1) {
        grown = calm ? 1 : Math.min(1, grown + dt / 0.6);
        grow();
      }
      sun.mesh.material.uniforms.time.value = calm ? 0 : t;
      fly.update(t, calm);
      land.update(t, calm);
      flowers.forEach((f, i) => {
        if (!f.userData.gone) f.rotation.z = calm ? 0 : Math.sin(t * 1.1 + i) * 0.06;
      });
    },
  };
}
