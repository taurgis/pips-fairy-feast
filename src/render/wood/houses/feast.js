/** @file The castle of the feast on its low hill. Not made yet (T08): shut and asleep. */

import { ball, plank as block, rod } from '../../figures/shapes.js';
import { shutters, sleepSign } from './parts.js';

const WALL = '#efe6f6';
const SHADE = '#d9cbe8';
const TIP = '#7d6bc4';
const SCALE = 0.68;

/** @returns {import('./parts.js').House} */
export function feast() {
  const inked = [block([0, 1, 0], [2.9, 2, 1.5], WALL, 0.06), block([0, 2.35, -0.2], [1.5, 1.3, 1.1], WALL, 0.05)];
  for (const [x, z, r, y] of [[-1.55, 0.45, 0.42, 2.7], [1.55, 0.45, 0.42, 2.7], [-0.75, -0.3, 0.34, 4], [0.75, -0.3, 0.34, 4], [0, -0.55, 0.44, 5]]) {
    inked.push(
      rod([x, y / 2, z], r, y, x === 0 ? SHADE : WALL),
      rod([x, y + 0.5, z], r * 1.3, 1.05, TIP, { top: 0.03 }),
      rod([x, y + 0.02, z], r * 1.16, 0.12, SHADE),
      ball([x, y + 1.08, z], 0.07, '#ffd24d'),
    );
  }
  for (let i = 0; i < 5; i += 1) inked.push(block([-1 + i * 0.5, 2.08, 0.72], [0.26, 0.26, 0.18], WALL, 0.03));
  inked.push(block([0, 0.62, 0.76], [0.86, 1.24, 0.12], '#8f5f3c', 0.3), block([0, 0.58, 0.8], [0.7, 1.1, 0.1], '#6d4128', 0.28));
  for (const x of [-0.95, 0.95]) inked.push(...shutters(x, 1.2, 0.77, 0.32, 0.5, '#8d7bc4'));
  inked.push(...shutters(0, 2.45, 0.37, 0.38, 0.56, '#8d7bc4'), ...sleepSign(0, 0.78, 0.92));
  for (const g of inked) g.scale(SCALE, SCALE, SCALE);
  inked.push(ball([0, -0.55, -0.3], [2.7, 0.66, 1.6], '#7db75e', null, null, [24, 10]));
  return { inked, plain: [], panes: [], tag: [0, 4.35, -0.2], reach: 1.6, door: [0, 0.8], zz: [1.45, 1.9, 0.8] };
}
