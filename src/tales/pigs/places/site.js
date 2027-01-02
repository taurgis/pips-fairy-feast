/**
 * @file What lies about where the house of stone is not yet done: a step ladder, a tub of mortar, and heaps of
 * brick left and right.
 */

import { block, rod } from '../../../render/figures/shapes.js';
import { BRICKS } from '../houses/brick.js';

const WOOD = '#c99261';

/** A ladder that stands by itself, at `x`, `z`. */
function ladder(x, z) {
  const list = [];
  for (const s of [-1, 1]) {
    for (const back of [1, -1]) list.push(rod([x + s * 0.15, 0.5, z + back * 0.11], 0.022, 1.03, WOOD, { rot: [-back * 0.216, 0, 0] }));
  }
  for (const y of [0.22, 0.46, 0.7]) list.push(rod([x, y, z + 0.22 * (1 - y)], 0.018, 0.3, WOOD, { axis: 'x' }));
  list.push(block([x, 1.02, z], [0.36, 0.05, 0.16], '#a86f45', 0.012));
  return list;
}

/** Bricks stacked in rows of so many, over one another's joints. */
function heap(x, z, rows) {
  return rows.flatMap((n, row) => Array.from({ length: n }, (_, i) => block([x + (i - (n - 1) / 2) * 0.24, 0.065 + row * 0.12, z], [0.22, 0.11, 0.24], BRICKS[(i + row * 2) % BRICKS.length], 0.015)));
}

export const site = () => [
  ...ladder(1.97, -0.4),
  block([2.43, 0.07, -0.48], [0.34, 0.14, 0.24], '#8d8f94', 0.04),
  block([2.43, 0.145, -0.48], [0.27, 0.03, 0.18], '#ead0b8', 0.012),
  ...heap(1.35, -0.4, [3, 2, 1]),
  ...heap(4.1, -0.55, [3, 3, 2]),
  ...heap(4.5, -0.1, [2, 1]),
];
