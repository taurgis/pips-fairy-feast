/**
 * @file The woodcutter's cottage at the edge of the wood, and the path that winds from its door. In the
 * evening its window is warm; on the way home it lights up last of all.
 */

import { CatmullRomCurve3, Group, Vector3 } from 'three';
import { shingles } from '../../../render/wood/houses/roofs.js';
import { createLand } from '../../../render/land/land.js';
import { ball, flat, plank as block, rod, solid } from '../../../render/figures/shapes.js';
import { reseed, rnd } from '../../../render/scenery.js';

/** Where the cottage stands, and the way from its door to the wood. */
export const COTTAGE = Object.freeze({ x: -2.5, z: -2.85 });
/** Large enough for its woodcutter to walk in at the door. */
const LARGE = 1.32;
/** Out of the door and then across the picture, so that what lies on it is seen side by side. */
const WAY = Object.freeze([[-1.9, -1.5], [-1.75, -0.4], [-1.25, 0.55], [-0.4, 1.15], [0.6, 1.45], [1.6, 1.7], [2.7, 2.2], [4.4, 2.5]]);
const CURVE = new CatmullRomCurve3(WAY.map(([x, z]) => new Vector3(x, 0, z)), false, 'centripetal');
const LENGTH = CURVE.getLength();
/** A point on the path, `far` units from the door. @returns {number[]} `[x, z]` */
export function along(far) {
  const p = CURVE.getPointAt(Math.min(1, Math.max(0, far / LENGTH)));
  return [p.x, p.z];
}
export const LONG = LENGTH;
/** Beside the path, behind it as the picture sees it: who walks here hides nothing that lies on it. */
export function behind(far) {
  const [x, z] = along(far);
  return [x - 0.1, z - 0.55];
}
/** Where the six pebbles fall, from the door on: a good step apart, so that it reads as a trail. */
export const TRAIL = Object.freeze([2.4, 3.3, 4.05, 4.75, 5.45, 6.15]);
/** Where the first one that is found again lies: in the grass behind the path. */
export const FOUND = Object.freeze([2.55, 1.68]);
/** The trees and bushes before the cottage, in two halves that part: on the way home it is hidden behind them. */
const SCREEN = Object.freeze([
  [[-4.4, -1, 1, 'beech'], [-3, -1.25, 1.15, 'oak'], [-2.2, -1.5, 1.1, 'beech'], [-3.4, -1.45, 0.75, 'lime'], [-4.7, -1.6, 0.8, 'oak'], [-3.9, -0.75, 1.55, 'bush2'], [-2.7, -0.8, 1.6, 'bush']],
  [[-1.6, -1.2, 0.9, 'lime'], [-0.65, -1.25, 0.68, 'oak'], [-0.45, -1.35, 0.85, 'birch'], [-1.65, -0.75, 1.5, 'bush2'], [-0.6, -0.8, 1.4, 'bush']],
]);

function cottage() {
  const g = new Group();
  const [w, high, deep] = [2.5, 1.9, 1.5];
  const inked = [block([0, high / 2, -0.05], [w - 0.14, high, deep - 0.1], '#9a6a44', 0.08)];
  // Logs across the front, their ends at the corners.
  for (let i = 0; i < 9; i += 1) {
    const y = 0.11 + i * 0.212;
    inked.push(rod([0, y, deep / 2 - 0.02], 0.11, w, i % 2 ? '#b07a4c' : '#a26e43', { axis: 'x', sides: 10 }));
    for (const s of [-1, 1]) inked.push(rod([s * (w / 2 + 0.02), y, deep / 2 - 0.02], 0.1, 0.12, '#d9a56f', { axis: 'x', sides: 10 }));
  }
  inked.push(...shingles(w + 0.6, high - 0.05, deep + 0.5, ['#6f7d86', '#7d8b93', '#64727b'], { rows: 4, across: 8, thick: 0.07, round: 0.06, ridge: '#5d6a72' }));
  inked.push(block([0.75, high + 0.95, -0.3], [0.34, 0.6, 0.34], '#a85a44', 0.05), block([0.75, high + 1.28, -0.3], [0.44, 0.1, 0.44], '#8a4a38', 0.03));
  // The door.
  const front = deep / 2 + 0.12;
  inked.push(block([0.55, 0.72, front], [0.72, 1.4, 0.08], '#6e3f22', 0.1), ball([0.78, 0.72, front + 0.06], 0.045, '#e8b84a'));
  // The window, with its frame and a box of herbs under it.
  inked.push(block([-0.55, 1.05, front - 0.01], [0.76, 0.66, 0.06], '#f3e3c2', 0.05), block([-0.55, 0.66, front + 0.04], [0.84, 0.13, 0.18], '#7a4a2a', 0.04));
  for (let i = 0; i < 7; i += 1) inked.push(ball([-0.86 + i * 0.105, 0.77 + rnd(0, 0.04), front + 0.05], 0.07, i % 2 ? '#6fae4f' : '#88bf5a', null, null, [8, 6]));
  g.add(solid(inked));
  const bars = () => [block([-0.55, 1.06, front + 0.045], [0.04, 0.52, 0.012], '#f3e3c2', 0.004), block([-0.55, 1.06, front + 0.045], [0.62, 0.04, 0.012], '#f3e3c2', 0.004)];
  const dim = solid([], [block([-0.55, 1.06, front + 0.028], [0.62, 0.52, 0.02], '#5f7c8c', 0.01), ...bars()]);
  const lit = solid([], [block([-0.55, 1.06, front + 0.03], [0.62, 0.52, 0.02], '#ffd66e', 0.01), flat([-0.55, 1.0, front + 0.038], [0.18, 0.15, 0.01], '#fff2b8'), ...bars()]);
  g.add(dim, lit);
  g.position.set(COTTAGE.x, 0, COTTAGE.z);
  g.rotation.y = 0.2;
  g.scale.setScalar(LARGE);
  return { object: g, window: (on) => { lit.visible = on; dim.visible = !on; } };
}

export function path() {
  reseed(612);
  const g = new Group();
  const land = createLand({
    path: WAY.map(([x, z]) => [x, z]),
    wide: 0.62,
    mown: [[COTTAGE.x, COTTAGE.z, 1.45 * LARGE, 0.95 * LARGE]],
    // A gap between the crowns right of the house: there the moon stands.
    trees: [[3.4, -5.4, 1.05, 'fir'], [3.4, -3, 1.15, 'beech'], [5.4, -2, 1.1], [-5.6, -2.8, 1.1, 'birch'], [-1.6, -6.2, 1.1, 'blue'], [7, 0.2, 1, 'fir2'], [-4.6, -6, 1.2], [4.4, -6.4, 1.1, 'fir'], [-7.4, -0.6, 1, 'lime']],
    bushes: [[-4.4, -1.4, 0.9], [2.4, -2.2, 0.95], [4.6, -0.4, 0.8], [-3.6, 1.2, 0.75]],
    more: [[1.9, -1.2, 1, 'daisy'], [-1.8, 2.9, 1, 'pinks'], [3.6, 1.2, 1, 'rocks'], [-4.8, 0.3, 1, 'log'], [-4.2, 3.8, 1, 'verge'], [4.6, 3.8, 1, 'verge'], [0, 4.6, 1, 'verge']],
    free: [[COTTAGE.x, COTTAGE.z, 1.8 * LARGE, 1.3 * LARGE], [-0.6, 0.7, 1.6, 1.4], [1.4, 1.6, 2.4, 1]],
    shade: [[COTTAGE.x, COTTAGE.z + 0.2, 4]],
  });
  g.add(land.group);
  const home = cottage();
  g.add(home.object);
  const screen = SCREEN.map((half) => land.clump(/** @type {any} */ (half)));
  const [x, z] = FOUND;
  const tuft = land.clump([[x - 0.2, z + 0.02, 0.85, 'grass'], [x + 0.17, z - 0.04, 1, 'grass'], [x + 0.02, z - 0.16, 1.1, 'grass']]);
  const bare = () => {
    for (const one of [...screen, tuft]) {
      one.visible = false;
      one.position.set(0, 0, 0);
    }
  };
  bare();
  return {
    group: g,
    land,
    window: home.window,
    cottage: home.object,
    screen,
    tuft,
    /** By day, or in the evening with the window lit. @param {'day'|'dawn'|'night'} light */
    reset(light = 'day') {
      land.light(light);
      home.window(false);
      home.object.visible = true;
      bare();
    },
    update(t, calm) {
      land.update(t, calm);
    },
  };
}
