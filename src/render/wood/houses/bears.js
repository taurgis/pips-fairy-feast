/** @file The house of the three bears, wide and green-roofed. Not made yet (T05): shut and asleep. */

import { plank as block, rod } from '../../figures/shapes.js';
import { cottage, shutters, sleepSign } from './parts.js';

/** @returns {import('./parts.js').House} */
export function bears() {
  const made = cottage({ wall: '#b98656', top: '#5c9a55', under: '#4a8346', doorColour: '#6fb7dd', beam: '#7a5136', w: 2.3 });
  const { inked, plain, front } = made;
  for (const y of [0.3, 0.62, 0.94, 1.2]) inked.push(rod([0, y, front - 0.01], 0.022, 2.24, '#8f6238', { axis: 'x' }));
  inked.push(...shutters(2.3 * 0.24, 0.78, front + 0.02, 0.5, 0.46, '#6f4a2e'), ...sleepSign(-2.3 * 0.2, 0.62, front + 0.13));
  inked.push(block([1.4, 0.2, front + 0.1], [0.42, 0.08, 0.3], '#8d5a35', 0.03), rod([1.25, 0.08, front + 0.1], 0.03, 0.2, '#8d5a35'), rod([1.55, 0.08, front + 0.1], 0.03, 0.2, '#8d5a35'));
  return { inked, plain, panes: [], tag: [0, 3.05, 0], reach: 1.5, door: [-0.46, 0.8], zz: [1.3, 1.5, 0.8] };
}
