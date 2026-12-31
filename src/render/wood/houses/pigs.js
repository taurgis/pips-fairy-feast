/**
 * @file The houses of the pigs. Before the tale: straw, wood and brick, side by side, a pig before each. After
 * it only the house of stone stands, with three windows to look out of and a smoking chimney. The pigs
 * themselves are alive and in ../piggies.js.
 */

import { ball, plank as block, rod } from '../../figures/shapes.js';
import { cottage, door, frame, roof } from './parts.js';

const SCALE = 0.62;
const STRAW = ['#f0c14e', '#e3ae3c', '#f7d06a'];

/** The windows of the house that is left, where the three look out: `[x, y, z]` from the middle of the house. */
export const WINDOWS = Object.freeze([[-0.2, 0.74, 0.68], [0.36, 0.74, 0.68], [0.92, 0.74, 0.68]].map(Object.freeze));
/** Where each of them stands before his own house. */
export const BEFORE = Object.freeze([[-1.55, 0.7, 0.25], [-0.08, 0.9, -0.15], [1.12, 0.86, -0.3]].map(Object.freeze));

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

/** A small cottage at `x`, shrunk. */
function small(inked, options, x) {
  for (const g of cottage(options).inked) {
    g.scale(SCALE, SCALE, SCALE);
    g.translate(x, 0, 0);
    inked.push(g);
  }
}

/** The house of stone that stood firm: wider than before, with a window for each. */
function firm() {
  const inked = [block([0.02, 0.62, 0], [2.7, 1.24, 1.2], '#cf6a52', 0.08), ...roof(3, 1.14, 1.32, '#5f7f93', '#4c6a7c')];
  inked.push(block([-0.45, 2.02, -0.25], [0.24, 0.62, 0.24], '#c96f56', 0.04), ...door(-0.86, 0.6, '#fff0d6', '#7a3a2c'));
  for (const [x, y] of WINDOWS) inked.push(frame(x, y, 0.58, 0.4, 0.42, '#7a3a2c'), block([x, y - 0.27, 0.66], [0.52, 0.07, 0.14], '#fff0d6', 0.02));
  for (let row = 0; row < 5; row += 1) {
    for (let i = 0; i < 8; i += 1) {
      const x = -1.2 + i * 0.34 + (row % 2) * 0.14;
      if (x < 1.2 && (row + i) % 3 === 0 && (row === 0 || row === 4)) inked.push(block([x, 0.16 + row * 0.25, 0.605], [0.26, 0.12, 0.03], '#a94f3d', 0.02));
    }
  }
  inked.push(ball([-1.15, 0.05, 0.75], [0.14, 0.08, 0.1], '#b9b2a8'), rod([-0.45, 2.34, -0.25], 0.16, 0.05, '#8c4a61'));
  return inked;
}

/** @param {'before'|'after'} look @returns {import('./parts.js').House} */
export function pigs(look) {
  const inked = [];
  if (look === 'after') inked.push(...firm());
  else {
    for (const g of straw()) {
      g.translate(-1.12, 0, 0.05);
      inked.push(g);
    }
    small(inked, { w: 1.6, wall: '#c78a52', top: '#8d5a35', under: '#744827', doorColour: '#e2a43b', beam: '#744827' }, 0.13);
    small(inked, { w: 1.6, wall: '#cf6a52', top: '#5f7f93', under: '#4c6a7c', doorColour: '#fff0d6', beam: '#7a3a2c', brick: true }, 1.33);
  }
  return {
    inked,
    plain: [],
    panes: look === 'after' ? WINDOWS.map(([x, y]) => [[x, y, 0.64], [0.4, 0.42]]) : [],
    tag: [0, 2.35, 0],
    reach: 1.55,
    lantern: [1.6, 0.9],
    door: look === 'after' ? [-0.86, 0.66] : [-1.12, 0.6],
    smoke: look === 'after' ? [-0.45, 2.4, -0.25] : null,
  };
}
