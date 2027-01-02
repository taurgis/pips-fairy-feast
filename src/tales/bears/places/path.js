/**
 * @file The path through the wood, where the bears walk and Pip meets her: young trees close by that shake
 * under a heavy step, a fallen log, and the tree under which the wolf sits.
 */

import { Group, Mesh, MeshBasicMaterial } from 'three';
import { cloudShape } from '../../../render/cloud.js';
import { createLand } from '../../../render/land/land.js';
import { reseed } from '../../../render/scenery.js';
import { farHouse } from './front.js';
import { flutterers } from './land.js';
import { nearTree } from './trees.js';

/** How far the walkers are from the front, and where the trees that shake stand. */
export const LANE = 0.55;
const TREES = Object.freeze([[-3.5, -1.5], [-0.4, -1.9], [2.7, -1.55]]);
/** Where the house is seen from here, small between the trees, and how small. */
export const HUT = Object.freeze([1.0, -3.3]);
const SMALL = 0.45;
/** The great tree of the wolf. */
export const TREE = Object.freeze([2.6, -0.85]);

/** Three little clouds that rise out of its chimney, one after the other. */
function smoke() {
  const material = new MeshBasicMaterial({ color: '#f7f3ec', vertexColors: true, toneMapped: false });
  const puffs = [0, 1, 2].map(() => new Mesh(cloudShape(1), material));
  const g = new Group();
  g.add(...puffs);
  g.position.set(HUT[0] + 2.05 * SMALL, 3.83 * SMALL, HUT[1] - 1.4 * SMALL);
  return {
    group: g,
    /** @param {number} t @param {boolean} calm */
    update(t, calm) {
      puffs.forEach((p, i) => {
        // In the calm version the three hang still, one above the other.
        const k = calm ? (i + 1) / 4 : (t * 0.35 + i / 3) % 1;
        p.position.set(k * 0.28, 0.08 + k * 0.62, 0);
        p.scale.setScalar(0.08 + Math.sin(Math.PI * k) * 0.12);
      });
    },
  };
}

/** The young trees close by, each of its own shape: which picture, and how high. */
const YOUNG = Object.freeze([['apple', 2.9], ['birch', 3.3], ['fir2', 2.9]]);
/** Grass and flowers in front, each on its own foot: no straight line under them. @param {number} x */
const clump = (x) => [[-0.8, 0.2, 0.9, 'grass'], [-0.45, -0.15, 1.1, 'daisy'], [-0.05, 0.3, 1, 'grass'], [0.3, -0.25, 1.15, 'pinks'], [0.65, 0.1, 0.85, 'grass'], [0.9, -0.1, 0.9, 'blues']]
  .map(([dx, dz, size, name]) => [x + Number(dx), 2.3 + Number(dz), Number(size), String(name)]);
/** The light in the morning, and by day. */
const DAWN = '#ffe6d2';

export function path() {
  reseed(77);
  const g = new Group();
  const land = createLand({
    far: 'deep',
    path: [[-10, 0.9], [-5, 0.55], [-1, 0.7], [2, 0.55], [5, 0.65], [10, 0.4]],
    wide: 0.75,
    trees: [[-6.4, -2.6, 1.25, 'oak'], [-4.6, -5, 1.1, 'beech'], [-1.8, -4.4, 1.05, 'birch'], [1.4, -5.6, 1.1, 'lime'], [4.6, -3.4, 1.15, 'blue'], [6.8, -2.2, 1.1, 'fir'], [-8.6, -4.4, 1.1, 'fir2'], [9, -4.6, 1.1], [0.2, -7.6, 1.2]],
    bushes: [[-5.4, -1.3, 1], [-2.2, -1.5, 0.85, 'roses'], [1.2, -1.7, 0.9], [4.4, -1.4, 1], [-7.4, -0.4, 0.9], [7.6, -0.5, 0.9]],
    // The shade of the trees close by, which are drawn apart from the land.
    shade: [...TREES, TREE].map(([x, z]) => [x + 0.2, z + 0.1, 2.6]),
    more: [...[...TREES, TREE].flatMap(([x, z]) => [[x - 0.3, z + 0.08, 1, 'grass'], [x + 0.25, z + 0.1, 0.9, 'grass']]), [-2.9, -0.6, 1, 'fern'], [0.9, -0.55, 1, 'toads'], [4, -0.55, 1, 'bells'], [-4.8, -0.5, 1, 'daisy'], ...[-7.2, -4.6, 4.6, 7.4].flatMap(clump), [-1.6, 2.6, 1, 'pinks']],
    free: [[0, 0.55, 8, 0.8], [2.6, -0.85, 1, 0.8]],
    boughs: [[-6, 3.3, 1, 1.1], [6.2, 3.4, 1, 1.1, true]],
  });
  const saplings = TREES.map(([x, z], i) => nearTree(YOUNG[i][0], x, z, YOUNG[i][1]));
  // The great old tree of the wolf.
  const great = nearTree('oak', TREE[0] + 0.15, TREE[1] - 0.25, 4);
  const fly = flutterers();
  const hut = farHouse();
  hut.position.set(HUT[0], 0, HUT[1]);
  hut.scale.setScalar(SMALL);
  hut.visible = false;
  const puffs = smoke();
  puffs.group.visible = false;
  g.add(land.group, great.object, fly.object, hut, puffs.group, ...saplings.map((tree) => tree.object));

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
      for (const tree of [great, ...saplings]) tree.light(on ? DAWN : '#ffffff');
    },
    /** The house of the bears in the distance, shown or not. */
    hut(on) {
      hut.visible = on;
      puffs.group.visible = on;
      // The old tree of the wolf would stand right in front of it.
      great.object.visible = !on;
    },
    reset() {
      shakes.fill(0);
      this.hut(false);
    },
    update(t, calm, dt) {
      land.update(t, calm);
      fly.update(t, calm);
      puffs.update(t, calm);
      great.update(dt, calm, 0);
      saplings.forEach((tree, i) => {
        shakes[i] = Math.max(0, shakes[i] - dt * 1.3);
        tree.update(dt, calm, Math.min(1, shakes[i]));
      });
    },
  };
}
