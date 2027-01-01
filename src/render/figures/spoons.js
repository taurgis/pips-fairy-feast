/** @file The robbers' spoons from Bremen, tied in a bundle: they come along to the feast. */

import { ball, loop, rod, solid } from './shapes.js';

/** All the robbers' spoons, tied in a bundle. */
export function spoons() {
  const inked = [];
  for (let i = 0; i < 5; i += 1) {
    const a = (i - 2) * 0.28;
    const [s, c] = [Math.sin(a), Math.cos(a)];
    inked.push(rod([s * 0.16, 0.16 + c * 0.08, 0], 0.018, 0.36, i % 2 ? '#d9a56f' : '#c78a52', { rot: [0, 0, -a], sides: 7 }));
    inked.push(ball([s * 0.38, 0.16 + c * 0.32, 0], [0.065, 0.09, 0.03], i % 2 ? '#d9a56f' : '#c78a52', null, [0, 0, -a]));
  }
  inked.push(loop([0, 0.12, 0], 0.06, 0.022, '#c2453a', { rot: [Math.PI / 2, 0, 0] }));
  return solid(inked);
}
