/**
 * @file The road to Bremen by day: the mill the donkey comes from with its sacks, a milestone, a fence where
 * the cock sits, and a post that points on to the town with a note of music.
 */

import { Group } from 'three';
import { createLand } from '../../../render/land/land.js';
import { ball, flat, placed, plank as block, rod, rope, solid } from '../../../render/figures/shapes.js';
import { reseed, rnd } from '../../../render/scenery.js';

/** Where the cat and the cock sit by the road: on the stone, and on the post of the fence. */
export const STONE = Object.freeze({ x: 1.75, z: -0.35, top: 0.34 });
export const POST = Object.freeze({ x: 2.75, z: -0.5, top: 0.68 });
const WOOD = '#8a5a32';
const SACK = '#d9bd8a';

/** A tied sack of grain, `size` times. */
const sack = (x, z, size, lean = 0) => [
  ball([x, 0.28 * size, z], [0.27 * size, 0.31 * size, 0.25 * size], SACK, (v, u) => { if (u.y < -0.5) v.y *= 0.8; }, [0, 0, lean]),
  ball([x - lean * 0.5 * size, 0.6 * size, z], [0.11 * size, 0.08 * size, 0.1 * size], SACK, null, [0, 0, lean]),
  rod([x - lean * 0.4 * size, 0.55 * size, z], 0.1 * size, 0.035, '#8a6a3a'),
];

function mill() {
  const g = new Group();
  const inked = [
    block([0, 1.25, 0], [2.2, 2.5, 1.5], '#efe0bd', 0.08),
    block([0, 2.65, 0], [2.5, 0.22, 1.75], '#a9503c', 0.05),
    ball([0, 2.72, 0], [1.25, 0.95, 0.88], '#a9503c', (v, u) => { if (u.y < 0) v.y = 0; else v.y *= 1 - Math.abs(u.x) * 0.35; }),
    block([-0.35, 0.72, 0.77], [0.7, 1.35, 0.06], '#6e3f22', 0.12),
    block([0.6, 1.45, 0.76], [0.55, 0.5, 0.06], '#6e3f22', 0.05),
  ];
  g.add(solid(inked, [block([0.6, 1.45, 0.8], [0.43, 0.38, 0.02], '#5f7c8c', 0.01), block([0.6, 1.45, 0.82], [0.04, 0.38, 0.01], '#efe0bd', 0.003)]));
  // The sails, turning slowly in front of the gable.
  const sails = new Group();
  sails.position.set(0.1, 2.35, 0.92);
  const arms = [rod([0, 0, 0], 0.09, 0.14, '#5a3a24', { axis: 'z' })];
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    arms.push(rope([[0, 0, 0], [c * 0.8, s * 0.8, 0], [c * 1.55, s * 1.55, 0]], 0.035, WOOD, 6));
    arms.push(block([c * 1.05 - s * 0.17, s * 1.05 + c * 0.17, -0.01], [0.95, 0.28, 0.025], '#f6efdc', 0.01, [0, 0, a]));
  }
  sails.add(solid(arms));
  g.add(sails);
  g.position.set(-4.5, 0, -2.7);
  g.rotation.y = 0.3;
  return { object: g, sails };
}

function fence() {
  const inked = [];
  for (const [i, x] of [2.75, 3.6, 4.45].entries()) {
    const high = i ? 0.55 : POST.top;
    inked.push(rod([x, high / 2, POST.z], 0.085, high, WOOD, { top: 0.075 }));
  }
  for (const y of [0.22, 0.42]) inked.push(rod([3.6, y, POST.z - 0.07], 0.04, 1.8, '#a8703f', { axis: 'x' }));
  return solid(inked);
}

/** The post that points on: a board cut to a point, with a note of music on it instead of letters. */
function signpost() {
  const g = new Group();
  const board = [
    rod([0, 0.75, 0], 0.065, 1.5, WOOD),
    block([0.08, 1.32, 0.05], [0.8, 0.4, 0.07], '#f1d7a0', 0.05),
    block([0.5, 1.32, 0.05], [0.28, 0.28, 0.07], '#f1d7a0', 0.03, [0, 0, Math.PI / 4]),
  ];
  const note = [
    ball([-0.02, 1.22, 0.1], [0.085, 0.065, 0.02], '#3d5a63', null, [0, 0, 0.35]),
    block([0.055, 1.34, 0.1], [0.028, 0.24, 0.012], '#3d5a63', 0.005),
    rope([[0.06, 1.45, 0.1], [0.15, 1.4, 0.1], [0.14, 1.31, 0.1]], 0.018, '#3d5a63', 6),
  ];
  g.add(solid(board, note));
  g.position.set(4.1, 0, -1.4);
  return g;
}

function stone() {
  return placed(solid([ball([0, STONE.top * 0.45, 0], [0.34, STONE.top * 0.62, 0.3], '#b3ada4', (v, u) => { if (u.y > 0.55) v.y *= 0.82; v.multiplyScalar(1 + 0.05 * Math.sin(u.x * 7) * Math.sin(u.z * 5)); })]), STONE.x, 0, STONE.z);
}

export function road() {
  reseed(521);
  const g = new Group();
  const land = createLand({
    far: 'hills',
    path: [[-9, 0.35], [-4, 0.55], [-1, 0.4], [2, 0.65], [5, 0.4], [9, 0.6]],
    wide: 0.72,
    trees: [[-7, -3.4, 1.15, 'lime'], [-1.6, -5.4, 1.1, 'beech'], [1.6, -6, 1.05, 'birch'], [3.6, -4.2, 1.1, 'oak'], [6.6, -2.8, 1.15, 'apple'], [-8, -0.8, 1, 'birch']],
    bushes: [[-2.6, -2.4, 0.85], [0.6, -2.8, 0.8], [5.4, -1.2, 0.8, 'roses'], [-6, 1.6, 0.7]],
    more: [[-1.5, -1.5, 1, 'daisy'], [0.4, -1.4, 1, 'pinks'], [3.2, 1.6, 1, 'blues'], [-3.4, 1.9, 1, 'daisy'], [-4.6, 3.8, 1, 'verge'], [4.6, 3.8, 1, 'verge'], [0, 4.7, 1, 'verge']],
    free: [[-4.5, -2.4, 1.6, 1.1], [0.5, 0.2, 3.6, 1.1]],
    mown: [[-4.5, -2.6, 1.4, 1]],
    shade: [[-4.5, -2.4, 3.6]],
  });
  g.add(land.group);
  const home = mill();
  const sacks = new Group();
  sacks.add(solid([...sack(-3.35, -1.35, 1.15), ...sack(-2.85, -1.6, 0.95, 0.18), ...sack(-3.75, -1.0, 0.8, -0.15)]));
  g.add(home.object, sacks, fence(), signpost(), stone());
  // A few leaves and pebbles on the road itself.
  const bits = [];
  for (let i = 0; i < 14; i += 1) bits.push(flat([rnd(-5, 5), 0.012, rnd(0.1, 1)], [rnd(0.03, 0.07), 0.008, rnd(0.02, 0.05)], i % 3 ? '#b99b6d' : '#c98a3a'));
  g.add(solid([], bits));
  return {
    group: g,
    land,
    /** @param {boolean} [further] on along the way, where the mill is not seen any more */
    reset(further = false) {
      land.light('day');
      home.object.visible = !further;
      sacks.visible = !further;
    },
    update(t, calm) {
      land.update(t, calm);
      home.sails.rotation.z = calm ? 0 : -t * 0.35;
    },
  };
}
