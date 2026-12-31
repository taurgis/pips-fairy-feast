/**
 * @file The three houses of the pigs: straw, wood and brick. The tale is not made yet (T04), so they are
 * shut and asleep. After it, only the brick house will stand, with a smoking chimney.
 */

import { plank as block, rod } from '../../figures/shapes.js';
import { cottage, shutters, sleepSign } from './parts.js';

const SCALE = 0.62;
const STRAW = ['#f0c14e', '#e3ae3c', '#f7d06a'];

/** A little house of bales of straw with a thatched roof. */
function straw() {
  const inked = [];
  for (let i = 0; i < 9; i += 1) inked.push(rod([-0.52 + i * 0.13, 0.42, 0.4], 0.082, 0.84, STRAW[i % 3], { sides: 8 }));
  for (const s of [1, -1]) for (let i = 0; i < 4; i += 1) inked.push(rod([s * 0.58, 0.42, -0.32 + i * 0.22], 0.082, 0.84, STRAW[(i + 1) % 3], { sides: 8 }));
  inked.push(block([0, 0.42, -0.4], [1.18, 0.84, 0.1], '#e3ae3c', 0.05));
  for (const y of [0.2, 0.7]) inked.push(block([0, y, 0.49], [1.22, 0.05, 0.03], '#b9812b', 0.01));
  for (const s of [1, -1]) {
    for (let i = 0; i < 5; i += 1) {
      inked.push(rod([-0.52 + i * 0.26, 1.05, s * 0.22], 0.115, 0.82, STRAW[(i + 2) % 3], { sides: 8, rot: [s * 0.95, 0, 0] }));
    }
  }
  inked.push(rod([0, 1.31, 0], 0.1, 1.32, '#c99538', { axis: 'x' }), block([0, 0.33, 0.47], [0.34, 0.66, 0.05], '#8d5a35', 0.05));
  return inked;
}

/** A small cottage at `x`, shrunk, its window shut. */
function small(inked, options, x) {
  const made = cottage(options);
  const w = 0.5;
  const parts = [...made.inked, ...shutters((options.w ?? 2) * 0.24, 0.78, made.front, w, 0.46)];
  for (const g of parts) {
    g.scale(SCALE, SCALE, SCALE);
    g.translate(x, 0, 0);
    inked.push(g);
  }
}

/** @returns {import('./parts.js').House} */
export function pigs() {
  const inked = straw();
  for (const g of inked) g.translate(-1.12, 0, 0.05);
  small(inked, { w: 1.6, wall: '#c78a52', top: '#8d5a35', under: '#744827', doorColour: '#e2a43b', beam: '#744827' }, 0.13);
  small(inked, { w: 1.6, wall: '#cf6a52', top: '#5f7f93', under: '#4c6a7c', doorColour: '#fff0d6', beam: '#7a3a2c', brick: true }, 1.33);
  inked.push(...sleepSign(-1.12, 0.62, 0.55));
  return { inked, plain: [], panes: [], tag: [0, 2.35, 0], reach: 1.55, lantern: [1.6, 0.9], door: [-1.12, 0.6], zz: [1.95, 1.2, 0.55] };
}
