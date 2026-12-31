/**
 * @file The three houses of the pigs: straw, wood and brick. The tale is not made yet (T04), so they are
 * shut and asleep. After it, only the brick house will stand, with a smoking chimney.
 */

import { plank as block, rod } from '../../figures/shapes.js';
import { reseed } from '../../scenery.js';
import { cottage, shutters, sleepSign } from './parts.js';
import { shingles, thatch } from './roofs.js';

const SCALE = 0.62;
const STRAW = ['#e2b651', '#f0cb6c', '#d3a23f'];

/** A little house of bales of straw with a thatched roof. */
function straw() {
  const inked = [];
  const roof = thatch(2.2, 1.35, 1.5, STRAW, { straws: 26, fringe: 18, peaks: 5 });
  for (let i = 0; i < 9; i += 1) inked.push(rod([-0.52 + i * 0.13, 0.42, 0.4], 0.082, 0.84, STRAW[i % 3], { sides: 8 }));
  for (const s of [1, -1]) for (let i = 0; i < 4; i += 1) inked.push(rod([s * 0.58, 0.42, -0.32 + i * 0.22], 0.082, 0.84, STRAW[(i + 1) % 3], { sides: 8 }));
  inked.push(block([0, 0.42, -0.4], [1.18, 0.84, 0.1], '#e3ae3c', 0.05));
  for (const y of [0.2, 0.7]) inked.push(block([0, y, 0.49], [1.22, 0.05, 0.03], '#b9812b', 0.01));
  for (const g of [...roof.inked, ...roof.plain]) {
    g.scale(SCALE, SCALE, SCALE);
    g.translate(0, 0.13, 0);
  }
  inked.push(...roof.inked);
  inked.push(block([0, 0.33, 0.5], [0.34, 0.66, 0.05], '#8d5a35', 0.05));
  return { inked, plain: roof.plain };
}

/** A small cottage at `x`, shrunk, its window shut. */
function small(inked, options, top, x) {
  const made = cottage(options);
  const w = 0.5;
  const parts = [...made.inked, ...top, ...shutters((options.w ?? 2) * 0.24, 0.78, made.front, w, 0.46)];
  for (const g of parts) {
    g.scale(SCALE, SCALE, SCALE);
    g.translate(x, 0, 0);
    inked.push(g);
  }
}

/** @returns {import('./parts.js').House} */
export function pigs() {
  reseed(53);
  const { inked, plain } = straw();
  for (const g of [...inked, ...plain]) g.translate(-1.12, 0, 0.05);
  const planks = ['#a9713f', '#8d5a35', '#b98250', '#9b6539'];
  small(inked, { w: 1.6, wall: '#c78a52', doorColour: '#e2a43b', beam: '#744827', lean: 0.1 }, [
    ...shingles(2, 1.35, 1.5, planks, { rows: 3, across: 8, askew: 0.06, ridge: '#744827' }),
    // Boards, nailed on as they came.
    ...[-0.66, 0.06, 0.7].map((x, i) => block([x, 0.75, 0.76], [0.17, 1.24, 0.04], planks[i], 0.02, [0, 0, 0.03 * (i - 1)])),
  ], 0.13);
  const bricks = [];
  for (let row = 0; row < 7; row += 1) {
    for (let i = 0; i < 6; i += 1) {
      const x = -0.68 + i * 0.29 + (row % 2) * 0.14;
      if (x < 0.74 && !(x > -0.66 && x < 0.02 && row < 6)) bricks.push(block([x, 0.24 + row * 0.165, 0.755], [0.26, 0.135, 0.03], ['#c9604a', '#b9523f', '#d97a60'][(row + i) % 3], 0.02));
    }
  }
  small(inked, { w: 1.6, wall: '#e6b79a', doorColour: '#fff0d6', beam: '#7a3a2c', chimneyTones: ['#c9604a', '#d97a60', '#b9523f'], lean: 0 }, [
    ...bricks,
    ...shingles(2, 1.35, 1.5, ['#5f7f93', '#6f90a3', '#527084', '#83a2b2'], { rows: 5, across: 7, askew: 0.015, ridge: '#4c6a7c' }),
  ], 1.33);
  inked.push(...sleepSign(-1.12, 0.5, 0.57));
  return { inked, plain, panes: [], tag: [0, 2.35, 0], reach: 1.55, lantern: [1.6, 0.9], door: [-1.12, 0.6], zz: [1.95, 1.2, 0.55] };
}
