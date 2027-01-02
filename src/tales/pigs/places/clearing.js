/**
 * @file The clearing where the pigs build. First mother's little house and three heaps, of straw, wood and
 * stone; then the three houses side by side, the one of stone not yet finished.
 */

import { Group } from 'three';
import { cottage } from '../../../render/wood/houses/parts.js';
import { shingles } from '../../../render/wood/houses/roofs.js';
import { block, rod, shadow } from '../../../render/figures/shapes.js';
import { BRICKS, brickHouse, gapShadows } from '../houses/brick.js';
import { strawHouse } from '../houses/straw.js';
import { timberHouse } from '../houses/timber.js';
import { createLand } from '../../../render/land/land.js';
import { flutterers } from './land.js';
import { reseed, rnd, still } from './parts.js';

/** Where the three heaps lie, and where the three houses come to stand. */
export const HEAPS = Object.freeze([[-1.7, -0.6], [0.05, -0.75], [1.75, -0.6]]);
export const PLOTS = Object.freeze([[-2.75, -1.1], [0, -1.25], [2.8, -1.1]]);
/** How large the houses are built here. */
export const SMALL = 0.66;

/** The three heaps of what a house can be made of. */
function heaps() {
  const inked = [];
  const [[ax, az], [bx, bz], [cx, cz]] = HEAPS;
  for (let i = 0; i < 46; i += 1) {
    const a = rnd(-0.7, 0.7);
    const y = rnd(0.05, 0.5) * (1 - Math.abs(a) * 0.6);
    inked.push(rod([ax + a, y, az + rnd(-0.3, 0.3)], 0.03, rnd(0.6, 0.95), ['#f0c14e', '#e3ae3c', '#f7d06a'][i % 3], { rot: [rnd(-0.25, 0.25), rnd(-0.5, 0.5), Math.PI / 2 + rnd(-0.35, 0.35)], sides: 5 }));
  }
  for (const [row, count] of [[0, 4], [1, 3], [2, 2]]) {
    for (let i = 0; i < count; i += 1) {
      const x = bx - (count - 1) * 0.16 + i * 0.32;
      const y = 0.15 + row * 0.26;
      inked.push(
        rod([x, y, bz], 0.15, 0.9, '#a86f45', { axis: 'z', sides: 10 }),
        rod([x, y, bz + 0.455], 0.11, 0.012, '#e8c393', { axis: 'z', sides: 10 }),
        rod([x, y, bz + 0.462], 0.05, 0.012, '#c78a52', { axis: 'z', sides: 8 }),
      );
    }
  }
  // Bricks, as his house is made of, one over the joint of the two below.
  for (const [row, count] of [[0, 3], [1, 3], [2, 2], [3, 2], [4, 1]]) {
    for (let i = 0; i < count; i += 1) {
      const x = cx + (i - (count - 1) / 2) * 0.43 + (row === 1 ? 0.1 : row === 3 ? -0.08 : 0);
      inked.push(block([x, 0.1 + row * 0.19, cz + rnd(-0.03, 0.03)], [0.41, 0.18, 0.46], BRICKS[(i + row) % BRICKS.length], 0.035, [0, rnd(-0.06, 0.06), 0]));
    }
  }
  return inked;
}

export function clearing() {
  reseed(8123);
  const g = new Group();
  const land = createLand({
    path: [[-9, 2], [-6, 1.5], [-3.5, 0.9], [-1, 0.75], [1.5, 0.9], [4, 0.7], [6.5, 0.2], [9, -0.8]],
    wide: 0.5,
    trees: [[-5.6, -4.4, 1.15], [-2.2, -6.4, 1.05], [2.1, -5.6, 1.1, 'apple'], [5.4, -4, 1.15], [7.6, -2.4, 1], [-7.6, -2.2, 1.05, 'oak'], [-9.4, -5.6, 1.1], [4.2, -8, 1, 'fir'], [-4, -9, 1, 'fir2'], [9.6, -5.4, 1.1]],
    bushes: [[-4.9, -3.1, 1], [1.2, -3.8, 0.95], [4.5, -3, 1], [-6.9, -1.3, 0.9], [6.4, -1.5, 0.9]],
    more: [[5.7, 0.95, 1, 'rocks'], [-5.6, 0.6, 1, 'toads'], [3.6, -2.3, 1, 'bells'], [-3.6, 3.5, 1, 'verge'], [4.3, 3.5, 1, 'verge'], [-7, 3.2, 1, 'verge'], [7.6, 3.2, 1, 'verge']],
    free: [[0, -0.5, 4, 1.4], [0, 1.8, 3.2, 1.3], [-3.5, -2.2, 1.4, 1]],
    shade: [[-3.2, -2.1, 3]],
  });
  g.add(land.group);

  // Page 1: the heaps, and the house that grew too small.
  const start = new Group();
  const home = cottage({ w: 1.5, wall: '#fbe3d4', doorColour: '#a9567a' });
  const roof = shingles(1.96, 1.35, 1.5, ['#7fa6bd', '#8fb4c9', '#a4c6d7', '#6c94ad']);
  const small = still([...home.inked, ...(Array.isArray(roof) ? roof : roof.inked)], home.plain);
  small.position.set(-3.5, 0, -2.5);
  small.rotation.y = 0.35;
  small.scale.setScalar(0.82);
  start.add(still(heaps()), small);
  for (const [x, z, r] of [...HEAPS.map(([a, b]) => [a, b, 0.75]), [-3.5, -2.5, 1.05]]) {
    const under = shadow(r, r * 0.6);
    under.position.set(x, 0.012, z);
    start.add(under);
  }
  g.add(start);

  // Page 2: what became of them.
  const built = new Group();
  const houses = [strawHouse(), timberHouse(), brickHouse()];
  houses.forEach((h, i) => {
    const at = new Group();
    at.position.set(PLOTS[i][0], 0, PLOTS[i][1]);
    at.scale.setScalar(SMALL);
    at.add(h.object);
    built.add(at);
  });
  const brick = /** @type {ReturnType<typeof brickHouse>} */ (houses[2]);
  brick.object.add(still(gapShadows()));
  built.add(still([block([4.45, 0.08, -0.1], [0.5, 0.16, 0.35], '#c4604a', 0.02), block([4.5, 0.22, -0.1], [0.32, 0.12, 0.2], '#b9553f', 0.02)]));
  g.add(built);
  const fly = flutterers();
  g.add(fly.object);

  return {
    group: g,
    brick,
    /** @param {'heaps'|'built'} what */
    mode(what) {
      start.visible = what === 'heaps';
      built.visible = what === 'built';
      brick.door(false, true);
    },
    update(t, calm, dt) {
      fly.update(t, calm);
      land.update(t, calm);
      if (built.visible) houses.forEach((h) => h.update(dt, calm));
    },
  };
}
