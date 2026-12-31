/** @file The house of the three bears, wide and green-roofed. Not made yet (T05): shut and asleep. */

import { plank as block, rod } from '../../figures/shapes.js';
import { reseed } from '../../scenery.js';
import { cottage, shutters, sleepSign } from './parts.js';
import { dormer, ivy, moss, shingles } from './roofs.js';

/** @returns {import('./parts.js').House} */
export function bears() {
  reseed(23);
  const made = cottage({ wall: '#a87447', doorColour: '#6fb7dd', beam: '#7a5136', w: 2.3 });
  const { inked, plain, front } = made;
  // Walls of round logs, their ends sticking out at the corners.
  for (let i = 0; i < 6; i += 1) {
    const y = 0.26 + i * 0.2;
    const tone = ['#b98656', '#ad7a4b', '#c4935f'][i % 3];
    for (const [a, b] of [[-1.24, -0.8], [-0.12, 0.2], [0.9, 1.24]]) inked.push(rod([(a + b) / 2, y, front - 0.02], 0.1, b - a, tone, { axis: 'x', sides: 9 }));
    for (const s of [-1, 1]) inked.push(rod([s * 1.13, y, 0], 0.095, 1.36, tone, { axis: 'z', sides: 8 }));
    for (const x of [-1.25, 1.25]) inked.push(rod([x, y, front - 0.02], 0.075, 0.02, '#e3bd87', { axis: 'x', sides: 8 }));
  }
  inked.push(...shingles(2.72, 1.35, 1.5, ['#3f8a72', '#4f9b80', '#357863', '#62ad8e'], { rows: 5, across: 9, askew: 0.07, ridge: '#2f6d5a' }));
  const up = dormer(0.1, 1.35, 1.5, { wall: '#c4935f', beam: '#7a5136', top: '#357863', glass: '#8fb4c4' });
  inked.push(...up.inked);
  plain.push(...up.plain);
  plain.push(...moss(1.35, 1.5, [[-0.9, 0.86, 0.13], [0.85, 0.35, 0.1], [1, 0.8, 0.12]]));
  plain.push(...ivy([[1.16, 0.1], [1.12, 0.6], [1.18, 1.05], [0.95, 1.28], [0.6, 1.24]], front + 0.1, { flowers: ['#ffd24d', '#ffffff'] }));
  inked.push(...shutters(2.3 * 0.24, 0.78, front + 0.02, 0.5, 0.46, '#6f4a2e'), ...sleepSign(-2.3 * 0.2, 0.62, front + 0.13));
  inked.push(block([1.4, 0.2, front + 0.1], [0.42, 0.08, 0.3], '#8d5a35', 0.03), rod([1.25, 0.08, front + 0.1], 0.03, 0.2, '#8d5a35'), rod([1.55, 0.08, front + 0.1], 0.03, 0.2, '#8d5a35'));
  return { inked, plain, panes: [], tag: [0, 3.05, 0], reach: 1.5, door: [-0.46, 0.8], zz: [1.3, 1.5, 0.8] };
}
