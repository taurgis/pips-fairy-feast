/** @file The house of cake and sweets, with a pumpkin patch. Not made yet (T06): shut and asleep. */

import { ball, plank as block, rod } from '../../figures/shapes.js';
import { door, frame, roof, shutters, sleepSign } from './parts.js';

const SWEETS = ['#ff7d92', '#ffd24d', '#7fd0c4', '#b58be8'];

/** @returns {import('./parts.js').House} */
export function cake() {
  const inked = [block([0, 0.72, 0], [2, 1.44, 1.5], '#b9713d', 0.12), ...roof(2.4, 1.35, 1.5, '#8a4b2a', '#7a4024')];
  for (let i = 0; i < 7; i += 1) inked.push(ball([-1.05 + i * 0.35, 1.3 + (i % 2) * 0.06, 0.92], [0.2, 0.16 + (i % 3) * 0.05, 0.09], '#fff6f2'));
  for (let row = 0; row < 2; row += 1) {
    for (let i = 0; i < 6; i += 1) inked.push(ball([-0.9 + i * 0.36 + row * 0.12, 1.62 + row * 0.3, 0.72 - row * 0.3], [0.09, 0.08, 0.09], SWEETS[(i + row) % 4]));
  }
  for (const x of [-0.95, 0.95]) for (let i = 0; i < 5; i += 1) inked.push(ball([x, 0.16 + i * 0.27, 0.76], [0.1, 0.12, 0.07], i % 2 ? '#ffffff' : '#e2455a'));
  inked.push(...door(-0.35, 0.75, '#7a4024', '#fff6f2'), frame(0.45, 0.78, 0.75, 0.5, 0.46, '#fff6f2'));
  inked.push(...shutters(0.45, 0.78, 0.77, 0.5, 0.46, '#c96f56'), ...sleepSign(-0.35, 0.62, 0.9));
  inked.push(rod([0.6, 2.2, -0.25], 0.13, 0.7, '#ffffff'), ...[0, 1, 2].map((i) => rod([0.6, 2 + i * 0.2, -0.25], 0.137, 0.07, '#e2455a')));
  for (const [x, z, s] of [[1.45, 0.75, 0.24], [1.75, 0.35, 0.18], [1.4, 1.15, 0.15]]) {
    inked.push(ball([x, s * 0.8, z], [s * 1.2, s * 0.9, s * 1.1], '#ee8a2d'), rod([x, s * 1.75, z], 0.03, 0.12, '#5a8a3c'));
  }
  return { inked, plain: [], panes: [], tag: [0, 3.05, 0], reach: 1.45, door: [-0.35, 0.8], zz: [1.05, 1.75, 0.8] };
}
