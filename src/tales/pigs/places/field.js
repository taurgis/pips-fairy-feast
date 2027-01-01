/**
 * @file The turnip field before sunrise: the sun only just over the hills, a patch of dark earth with rows
 * of greens, and three turnips that wait to be pulled, a small one, a larger one and an enormous one.
 */

import { CircleGeometry, Group, Mesh, MeshBasicMaterial } from 'three';
import { ball, rod } from '../../../render/figures/shapes.js';
import { turnip } from '../turnip.js';
import { createLand } from '../../../render/land/land.js';
import { flutterers } from './land.js';
import { reseed, rnd, still } from './parts.js';

/** Where the three holes are, and how big the turnip in each is. */
const HOLES = Object.freeze([
  Object.freeze({ at: Object.freeze([-1.3, 1.45]), r: 0.2 }),
  Object.freeze({ at: Object.freeze([-0.65, 1.2]), r: 0.3 }),
  Object.freeze({ at: Object.freeze([0.15, 0.78]), r: 0.64 }),
]);

/** The sun, only just over the hills. */
function sunrise() {
  const sun = new Mesh(new CircleGeometry(0.9, 32), new MeshBasicMaterial({ color: '#ffe9a6', toneMapped: false, depthWrite: false }));
  sun.position.set(-1.5, 3.3, -15.5);
  sun.renderOrder = -4.5;
  return sun;
}

/** The dark earth, its furrows and the greens that are not for pulling yet. */
function patch() {
  const inked = [];
  const plain = [ball([-0.6, 0, 0.7], [3.3, 0.025, 2.2], '#9a6a43', null, null, [40, 8])];
  for (const z of [-1.8, -1.0, 0.0]) {
    plain.push(ball([-0.6, 0.005, z], [2.9, 0.05, 0.09], '#83562f', null, null, [32, 6]));
    for (let x = -3; x <= 1.9; x += 0.62) {
      // Behind the big turnip and the pigs the row stays low, so that they stand out.
      const k = x > 0.4 ? 0.6 : 1;
      for (const side of [-1, 0, 1]) {
        inked.push(ball([x + rnd(-0.1, 0.1) + side * 0.07 * k, 0.11 * k, z + side * 0.02], [0.05 * k, 0.13 * k, 0.025], side ? '#6aa84a' : '#80bb55', null, [0, 0, -side * 0.55]));
      }
    }
  }
  return { inked, plain };
}

export function field() {
  reseed(2606);
  const g = new Group();
  const land = createLand({
    light: 'dawn',
    trees: [[-6, -4.4, 1.1], [-3.2, -6.6, 1], [3.3, -5.4, 1.1, 'apple'], [6.2, -3.6, 1.1, 'oak'], [-7.8, -2, 1.05, 'birch'], [0.4, -8.6, 1, 'fir'], [9, -5.6, 1.1]],
    bushes: [[-4.6, -2.6, 0.95], [4.7, -2.4, 1], [-6.6, -1.2, 0.9], [7.4, -1.2, 0.9]],
    more: [[4.1, -0.9, 1, 'rocks'], [-5.2, 0.4, 1, 'bells'], [-4.6, 3.5, 1, 'verge'], [4.6, 3.5, 1, 'verge'], [-8, 3.2, 1, 'verge'], [8, 3.2, 1, 'verge']],
    free: [[-0.6, 0.6, 3.6, 2.5]],
    // The dark earth and its rows.
    mown: [[-0.6, 0.3, 3.2, 2.5]],
  });
  g.add(land.group, sunrise());
  const things = [];
  // A low fence behind the field.
  for (let x = -3.9; x <= 3.5; x += 0.55) things.push(rod([x, 0.24, -2.35], 0.045, 0.52, '#c9925a', { sides: 8 }));
  for (const y of [0.22, 0.4]) things.push(rod([-0.2, y, -2.35], 0.028, 7.5, '#d9a56a', { axis: 'x', sides: 8 }));
  const { inked, plain } = patch();
  g.add(still([...things, ...inked], plain));

  const turnips = HOLES.map(({ at: [x, z], r }, i) => {
    const one = turnip(r, i);
    one.hole.position.set(x, 0, z);
    g.add(one.hole, one.object);
    return Object.assign(one, { x, z });
  });
  const fly = flutterers();
  g.add(fly.object);

  return {
    group: g,
    turnips,
    /** All three in the ground again. */
    reset() {
      for (const one of turnips) one.plant();
    },
    update(t, calm) {
      fly.update(t, calm);
      land.update(t, calm);
    },
  };
}
