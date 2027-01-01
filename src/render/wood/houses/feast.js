/** @file The castle of the feast on its low hill. Before the feast one window waits; after it all of them burn. */

import { ball, plank as block, rod } from '../../figures/shapes.js';
import { reseed, rnd } from '../../scenery.js';
import { frame } from './parts.js';
import { ivy } from './roofs.js';

const WALL = '#efe6f6';
const SHADE = '#d9cbe8';
const TIP = '#7d6bc4';
const SCALE = 0.68;

/** Where the windows are, before they are made smaller: the middle of each and how large. */
const PANES = [[0, 2.45, 0.37, 0.38, 0.56], [-0.95, 1.2, 0.77, 0.32, 0.5], [0.95, 1.2, 0.77, 0.32, 0.5]];

/** @param {'before'|'after'} [look] @returns {import('./parts.js').House} */
export function feast(look = 'before') {
  reseed(61);
  const inked = [block([0, 1, 0], [2.9, 2, 1.5], WALL, 0.06), block([0, 2.35, -0.2], [1.5, 1.3, 1.1], WALL, 0.05)];
  for (const [x, z, r, y] of [[-1.55, 0.45, 0.42, 2.7], [1.55, 0.45, 0.42, 2.7], [-0.75, -0.3, 0.34, 4], [0.75, -0.3, 0.34, 4], [0, -0.55, 0.44, 5]]) {
    inked.push(
      rod([x, y / 2, z], r, y, x === 0 ? SHADE : WALL),
      rod([x, y + 0.5, z], r * 1.3, 1.05, TIP, { top: 0.03 }),
      // The roof in three rows, each with an edge of its own.
      ...[0.3, 0.6].map((k) => rod([x, y + 1.05 * k + 0.02, z], r * 1.3 * (1 - k) + 0.05, 0.09, k < 0.5 ? '#8b7ad0' : '#9a8adb', { top: r * 1.3 * (1 - k) - 0.03 })),
      rod([x, y + 0.02, z], r * 1.16, 0.12, SHADE),
      ball([x, y + 1.08, z], 0.07, '#ffd24d'),
    );
  }
  // A few stones that show through the plaster.
  for (let i = 0; i < 30; i += 1) {
    const [x, y] = [rnd(-1.05, 1.05), rnd(0.25, 1.85)];
    if (Math.abs(x) > 0.55 && !(Math.abs(Math.abs(x) - 0.95) < 0.3 && y > 0.85 && y < 1.55)) inked.push(block([x, y, 0.755], [rnd(0.16, 0.26), 0.11, 0.03], i % 2 ? '#ddd0ea' : '#fbf5ff', 0.02));
  }
  // Slits in the towers, a string of bunting, and flags.
  for (const [x, z, y] of [[-1.55, 0.88, 1.9], [1.55, 0.88, 1.9], [-0.75, 0.06, 3.3], [0.75, 0.06, 3.3], [0, -0.09, 4.2]]) inked.push(block([x, y, z], [0.12, 0.34, 0.05], '#5b4b8f', 0.02));
  for (const [x, z, y] of [[-1.55, 0.45, 3.9], [1.55, 0.45, 3.9], [0, -0.55, 6.15]]) {
    inked.push(rod([x, y + 0.12, z], 0.022, 0.5, '#8f5f3c', { sides: 6 }), block([x + 0.2, y + 0.24, z], [0.38, 0.22, 0.03], x ? '#ff8ea3' : '#ffd24d', 0.01, [0, 0, 0.08]));
  }
  for (let i = 0; i < 5; i += 1) inked.push(block([-1 + i * 0.5, 2.08, 0.72], [0.26, 0.26, 0.18], WALL, 0.03));
  inked.push(block([0, 0.62, 0.76], [0.86, 1.24, 0.12], '#8f5f3c', 0.3), block([0, 0.58, 0.8], [0.7, 1.1, 0.1], '#6d4128', 0.28));
  for (const [x, y, z, w, h] of PANES) inked.push(frame(x, y, z, w, h), ball([x, y + h / 2 + 0.04, z], [w / 2 + 0.05, w / 3, 0.05], '#8f5f3c'));
  const plain = ivy([[-1.12, 0.15], [-1.02, 0.7], [-0.62, 0.95], [-0.6, 1.4], [-0.35, 1.62], [0.2, 1.58]], 0.8, { flowers: ['#ff8ea3', '#ffffff'], dense: 8 });
  if (look === 'after') {
    // Everybody's light: every window burns, and a garland of little flags hangs over the door.
    for (const [x, y, z, w, h] of PANES) plain.push(block([x, y, z + 0.045], [w, h, 0.01], '#ffe27a', 0.004));
    for (let i = 0; i <= 10; i += 1) {
      const u = i / 10;
      inked.push(ball([-1.4 + u * 2.8, 1.98 - Math.sin(u * Math.PI) * 0.22, 0.86], [0.07, 0.09, 0.02], ['#ff8ea3', '#ffd24d', '#7fc8ff'][i % 3]));
    }
  } else {
    for (const [x, y, z, w, h] of PANES) plain.push(block([x, y, z + 0.045], [w, h, 0.01], '#6f8fa0', 0.004));
  }
  for (const g of [...inked, ...plain]) g.scale(SCALE, SCALE, SCALE);
  inked.push(block([0, 0.04, 0.68], [0.8, 0.08, 0.3], '#d9cbe8', 0.03));
  const panes = PANES.map(([x, y, z, w, h]) => [[x * SCALE, y * SCALE, (z + 0.05) * SCALE], [w * SCALE, h * SCALE]]);
  return { inked, plain, panes, tag: [0, 4.35, -0.2], reach: 1.6, door: [0, 0.8], zz: [1.45, 1.9, 0.8] };
}
