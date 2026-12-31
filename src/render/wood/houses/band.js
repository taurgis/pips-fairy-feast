/**
 * @file The robbers' house in the wood, of dark logs and a little askew, with a cock on the roof. The tale
 * of the musicians is not made yet (T07): shut and asleep.
 */

import { ball, plank as block, rod } from '../../figures/shapes.js';
import { door, frame, roof, shutters, sleepSign } from './parts.js';

/** @returns {import('./parts.js').House} */
export function band() {
  const inked = [];
  for (let i = 0; i < 7; i += 1) inked.push(rod([0, 0.1 + i * 0.2, 0], 0.11, 2.1, i % 2 ? '#8a5c3b' : '#7a5136', { axis: 'x' }));
  inked.push(block([0, 0.72, -0.28], [1.9, 1.44, 1.1], '#6b4a32', 0.04), ...roof(2.5, 1.35, 1.5, '#7d6a9c', '#685888'));
  for (const s of [1, -1]) inked.push(block([s * 0.95, 1.5, -0.1], [0.16, 0.6, 0.7], '#7a5136', 0.05));
  inked.push(block([-0.62, 2.28, -0.3], [0.24, 0.75, 0.24], '#8f8a8a', 0.04, [0, 0, 0.14]));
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
  return { inked, plain: [], panes: [], tag: [0, 3.35, 0], reach: 1.45, door: [-0.4, 0.86], zz: [1.2, 1.65, 0.8] };
}
