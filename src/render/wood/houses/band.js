/**
 * @file The robbers' house in the wood, of dark logs and a little askew, with a cock on the roof. The tale
 * of the musicians is not made yet (T07): shut and asleep.
 */

import { ball, plank as block, rod } from '../../figures/shapes.js';
import { reseed } from '../../scenery.js';
import { door, frame, shutters, sleepSign } from './parts.js';
import { chimney, moss, onRoof, shaped, shingles } from './roofs.js';

/** @returns {import('./parts.js').House} */
export function band() {
  reseed(43);
  const inked = [];
  for (let i = 0; i < 7; i += 1) inked.push(rod([0, 0.1 + i * 0.2, 0], 0.11, 2.1, i % 2 ? '#8a5c3b' : '#7a5136', { axis: 'x', sides: 10 }));
  inked.push(block([0, 0.72, -0.28], [1.9, 1.44, 1.1], '#6b4a32', 0.04), ...shingles(2.54, 1.35, 1.5, ['#7d6a9c', '#8d79ad', '#6b5a8b', '#9a86b8'], { rows: 5, across: 8, askew: 0.13, ridge: '#5d4e7c' }));
  // A mended hole.
  inked.push(block(onRoof(1.35, 1.5, 0.72, 0.52, 0.18), [0.5, 0.04, 0.13], '#b98656', 0.02, [0.7, 0.25, 0]), block(onRoof(1.35, 1.5, 0.7, 0.62, 0.18), [0.46, 0.04, 0.12], '#a97645', 0.02, [0.7, -0.18, 0]));
  for (const s of [1, -1]) inked.push(...shaped([block([s * 0.93, 1.42, -0.1], [0.16, 0.6, 0.6], '#7a5136', 0.05)], 2.1, 1.35));
  inked.push(...chimney(-0.62, 2.25, -0.3, 0.8, ['#8f8a8a', '#a39d98', '#7d7a7d', '#b0a99f'], 0.16));
  for (const [x, y] of [[-1.06, 0.1], [1.06, 0.1]]) for (let i = 0; i < 7; i += 1) inked.push(rod([x, y + i * 0.2, 0], 0.075, 0.02, '#d9b07c', { axis: 'x', sides: 8 }));
  // The cock on the roof: a body, a tail, a head with a comb.
  inked.push(
    rod([0.2, 2.36, 0], 0.022, 0.4, '#3d5a63'),
    ball([0.2, 2.62, 0], [0.2, 0.15, 0.1], '#c9252e'),
    ball([0.01, 2.72, 0], [0.09, 0.19, 0.05], '#3f8f8a', null, [0, 0, 0.7]),
    ball([0.38, 2.8, 0], 0.09, '#c9252e'),
    ball([0.38, 2.9, 0], [0.05, 0.05, 0.03], '#ff7d5a'),
    block([0.49, 2.79, 0], [0.09, 0.045, 0.045], '#ffd24d', 0.01),
  );
  inked.push(...door(-0.4, 0.82, '#5a3d2a', '#3f2a1e'), frame(0.45, 0.78, 0.82, 0.5, 0.46, '#3f2a1e'));
  inked.push(...shutters(0.45, 0.78, 0.84, 0.5, 0.46, '#7d6a9c'), ...sleepSign(-0.4, 0.62, 0.98));
  inked.push(rod([1.35, 0.3, 0.55], 0.24, 0.6, '#9a6530'), rod([1.35, 0.3, 0.55], 0.25, 0.06, '#6b3f2a'), rod([1.35, 0.62, 0.55], 0.2, 0.05, '#c78a52'));
  return { inked, plain: moss(1.35, 1.5, [[-0.8, 0.8, 0.12], [0.1, 0.93, 0.1], [1.05, 0.25, 0.1]]), panes: [], tag: [0, 3.35, 0], reach: 1.45, door: [-0.4, 0.86], zz: [1.2, 1.65, 0.8] };
}
