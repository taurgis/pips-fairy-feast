/**
 * @file The houses of the pigs. Before the tale: straw, wood and brick, side by side, a pig before each. After
 * it only the house of stone stands, with three windows to look out of and a smoking chimney. The pigs
 * themselves are alive and in ../piggies.js.
 */

import { ball, plank as block, rod } from '../../figures/shapes.js';
import { reseed } from '../../scenery.js';
import { cottage, door, flowerBox, frame } from './parts.js';
import { chimney, footing, ivy, shaped, shingles, thatch } from './roofs.js';

const SCALE = 0.62;
const STRAW = ['#e2b651', '#f0cb6c', '#d3a23f'];
const BRICKS = ['#c9604a', '#b9523f', '#d97a60'];
const SLATES = ['#5f7f93', '#6f90a3', '#527084', '#83a2b2'];
const GLASS = '#bfe3ef';

/** The windows of the house that is left, where the three look out: `[x, y, z]` from the middle of the house. */
export const WINDOWS = Object.freeze([[-0.2, 0.74, 0.83], [0.36, 0.74, 0.83], [0.92, 0.74, 0.83]].map(Object.freeze));
/** Where each of them stands before his own house. */
export const BEFORE = Object.freeze([[-1.55, 0.7, 0.25], [-0.08, 0.9, -0.15], [1.12, 0.86, -0.3]].map(Object.freeze));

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

/** A small cottage at `x`, shrunk, with what is put on it and glass in its window. */
function small(inked, options, top, x) {
  // No stones along the sides: nobody sees them between the three.
  const made = cottage({ ...options, sides: false });
  const [at] = made.panes[0];
  const glass = [
    block([at[0], at[1], at[2] - 0.005], [0.44, 0.4, 0.02], GLASS, 0.01),
    block([at[0], at[1], at[2] + 0.01], [0.03, 0.4, 0.012], options.beam),
    block([at[0], at[1], at[2] + 0.01], [0.44, 0.03, 0.012], options.beam),
  ];
  for (const g of [...made.inked, ...top, ...glass]) {
    g.scale(SCALE, SCALE, SCALE);
    g.translate(x, 0, 0);
    inked.push(g);
  }
}

/** The three as they were built: of straw, of wood and of brick. */
function three() {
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
      if (x < 0.74 && !(x > -0.66 && x < 0.02 && row < 6)) bricks.push(block([x, 0.24 + row * 0.165, 0.755], [0.26, 0.135, 0.03], BRICKS[(row + i) % 3], 0.02));
    }
  }
  small(inked, { w: 1.6, wall: '#e6b79a', doorColour: '#fff0d6', beam: '#7a3a2c', chimneyTones: BRICKS, lean: 0 }, [
    ...bricks,
    ...shingles(2, 1.35, 1.5, SLATES, { rows: 5, across: 7, askew: 0.015, ridge: '#4c6a7c' }),
  ], 1.33);
  return { inked, plain };
}

/** The house of stone that stood firm: wider than before, with a window for each. */
function firm() {
  const w = 2.7;
  const front = 0.75;
  const wall = '#cf6a52';
  const beam = '#7a3a2c';
  const inked = [block([0, 0.72, 0], [w, 1.4, front * 2], wall, 0.08)];
  inked.push(...shaped([1, -1].map((s) => block([s * (w / 2 - 0.14), 1.45, 0], [0.2, 0.66, 0.7], wall, 0.05)), w, 1.35));
  inked.push(...shingles(3, 1.35, 1.5, SLATES, { rows: 5, across: 10, askew: 0.015, ridge: '#4c6a7c' }));
  inked.push(...chimney(-0.55, 2.2, -0.3, 0.8, BRICKS), ...footing(w, front, [-1.2, -0.52]), ...door(-0.86, front, '#fff0d6', beam));
  for (const [x, y] of WINDOWS) inked.push(frame(x, y, front, 0.4, 0.42, beam), block([x, y - 0.27, front + 0.07], [0.52, 0.07, 0.14], '#fff0d6', 0.02));
  // A few bricks that show through the plaster.
  for (const [x, y] of [[-1.16, 1.24], [-0.88, 1.24], [-1.02, 1.1], [1.06, 0.2], [0.76, 0.2], [0.91, 0.34], [1.18, 1.22]]) {
    inked.push(block([x, y, front + 0.005], [0.26, 0.12, 0.03], BRICKS[1], 0.02));
  }
  inked.push(...flowerBox(0.36, 0.3, front, 0.9));
  const plain = [...ivy([[1.28, 0.1], [1.3, 0.7], [1.24, 1.2], [0.95, 1.38]], front + 0.05, { flowers: ['#ffffff', '#ffd24d'] })];
  inked.push(ball([-1.34, 0.08, 0.92], [0.14, 0.09, 0.11], '#b9b2a8'));
  return { inked, plain };
}

/** @param {'before'|'after'} look @returns {import('./parts.js').House} */
export function pigs(look) {
  reseed(53);
  const after = look === 'after';
  const { inked, plain } = after ? firm() : three();
  return {
    inked,
    plain,
    panes: after ? WINDOWS.map(([x, y]) => [[x, y, 0.79], [0.4, 0.42]]) : [],
    // When the chimney smokes, the name makes room for it.
    tag: [after ? 0.45 : 0, after ? 2.55 : 2.35, 0],
    reach: 1.55,
    lantern: [1.6, 0.9],
    door: after ? [-0.86, 0.75] : [-1.12, 0.6],
    smoke: after ? [-0.55, 2.7, -0.3] : null,
  };
}
