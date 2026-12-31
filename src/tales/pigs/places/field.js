/**
 * @file The turnip field before sunrise: the sun only just over the hills, a patch of dark earth with rows
 * of greens, and three turnips that wait to be pulled, a small one, a larger one and an enormous one.
 */

import { CircleGeometry, Group, Mesh, MeshBasicMaterial } from 'three';
import { ball, rod } from '../../../render/figures/shapes.js';
import { turnip } from '../turnip.js';
import { bush, flutterers, meadow, tree } from './land.js';
import { backdrop, distance, reseed, ridge, rnd, still } from './parts.js';

/** Where the three holes are, and how big the turnip in each is. */
const HOLES = Object.freeze([
  Object.freeze({ at: Object.freeze([-1.3, 1.45]), r: 0.2 }),
  Object.freeze({ at: Object.freeze([-0.65, 1.2]), r: 0.3 }),
  Object.freeze({ at: Object.freeze([0.15, 0.78]), r: 0.64 }),
]);

/** A sky of early morning: still blue above, rose where the sun comes up. */
function dawn() {
  const g = new Group();
  g.add(backdrop(60, 26, ['#f7b99a', '#fbd8b0', '#cfe0ee', '#9fc4e6'], -16, -3));
  const sun = new Mesh(new CircleGeometry(0.9, 32), new MeshBasicMaterial({ color: '#ffe08a', toneMapped: false }));
  sun.position.set(-4.2, 2.1, -15);
  g.add(sun);
  g.add(
    distance((far) => {
      ridge(far, 60, -14, (x) => 1.7 + Math.sin(x * 0.33 + 1) * 0.6, '#c8d3bd', '#b4c4ae');
      ridge(far, 60, -12, (x) => 0.9 + Math.sin(x * 0.5 + 4) * 0.45 + Math.abs(Math.sin(x * 1.7)) * 0.25, '#93bd92', '#80b084');
    }),
  );
  return g;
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
  g.add(dawn());
  const things = [];
  const grass = meadow(things, 2.4);
  for (const [x, z, s] of [[-6, -4.4, 1.2], [-3.4, -6, 1], [3.2, -5.2, 1.15], [6, -3.4, 1.3], [-7.6, -1.8, 1.1]]) things.push(...tree(x, z, s));
  for (const [x, z, s] of [[-4.2, -1.9, 0.5], [4.6, -2.2, 0.55]]) things.push(...bush(x, z, s));
  // A low fence behind the field.
  for (let x = -3.9; x <= 3.5; x += 0.55) things.push(rod([x, 0.24, -2.35], 0.045, 0.52, '#c9925a', { sides: 8 }));
  for (const y of [0.22, 0.4]) things.push(rod([-0.2, y, -2.35], 0.028, 7.5, '#d9a56a', { axis: 'x', sides: 8 }));
  const { inked, plain } = patch();
  g.add(still([...things, ...inked], [...plain, ...grass]));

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
    },
  };
}
