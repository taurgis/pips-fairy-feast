/**
 * @file The house of the three bears, wide and green-roofed, the little chair before its door. Before the
 * tale the shutters stand open and the porridge waits on the sill; after it the chair has new wood, the
 * chimney smokes and three bowls stand in the window box.
 */

import { ball, plank as block, rod } from '../../figures/shapes.js';
import { reseed } from '../../scenery.js';
import { cottage, flowerBox } from './parts.js';
import { dormer, ivy, moss, shingles } from './roofs.js';

/** The smallest chair, beside the door. */
function chair(x, z, mended) {
  const wood = '#c78a52';
  const list = [
    block([x, 0.22, z], [0.32, 0.05, 0.27], wood, 0.015),
    ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz]) => block([x + sx * 0.12, 0.1, z + sz * 0.1], [0.045, 0.21, 0.045], '#a86f45', 0.012)),
    ...[-1, 1].map((s) => block([x + s * 0.12, 0.42, z - 0.11], [0.045, 0.36, 0.04], '#a86f45', 0.012)),
    block([x, 0.55, z - 0.11], [0.28, 0.08, 0.04], wood, 0.015),
  ];
  // The patch of new, pale wood.
  if (mended) list.push(block([x + 0.03, 0.252, z + 0.02], [0.13, 0.015, 0.12], '#f3d6a5', 0.005));
  return list;
}

/** @param {'before'|'after'} look @returns {import('./parts.js').House} */
export function bears(look) {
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
  const [wx, wy] = [2.3 * 0.24, 0.78];
  const after = look === 'after';
  for (const side of [-1, 1]) inked.push(block([wx + side * 0.36, wy, front + 0.05], [0.18, 0.5, 0.04], '#6f4a2e', 0.02));
  if (after) {
    // Three bowls in the window box, large, middle and small.
    inked.push(...flowerBox(wx, wy - 0.33, front));
    for (const [dx, r, colour] of [[-0.19, 0.085, '#2f7d68'], [0.02, 0.068, '#d9566f'], [0.19, 0.052, '#4a82c4']]) inked.push(ball([wx + dx, wy - 0.17, front + 0.16], [r, r * 0.7, r], colour));
  } else {
    // The porridge stands to cool on the sill.
    inked.push(block([wx, wy - 0.3, front + 0.1], [0.6, 0.05, 0.16], '#8d5a35', 0.02), ball([wx + 0.1, wy - 0.21, front + 0.12], [0.09, 0.065, 0.09], '#4a82c4'), ball([wx + 0.1, wy - 0.17, front + 0.12], [0.075, 0.03, 0.075], '#f1dca6'));
  }
  inked.push(...chair(-1, front + 0.3, after));
  inked.push(block([1.4, 0.2, front + 0.1], [0.42, 0.08, 0.3], '#8d5a35', 0.03), rod([1.25, 0.08, front + 0.1], 0.03, 0.2, '#8d5a35'), rod([1.55, 0.08, front + 0.1], 0.03, 0.2, '#8d5a35'));
  return { inked, plain, panes: made.panes, tag: [after ? -0.7 : 0, 3.05, 0], reach: 1.5, door: [-0.46, 0.8], smoke: after ? made.chimney : null };
}
