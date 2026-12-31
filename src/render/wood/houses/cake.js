/** @file The house of cake and sweets, with a pumpkin patch. Not made yet (T06): shut and asleep. */

import { ball, plank as block, rod } from '../../figures/shapes.js';
import { reseed } from '../../scenery.js';
import { door, frame, shutters, sleepSign } from './parts.js';
import { onRoof, shaped, shingles } from './roofs.js';

const SWEETS = ['#ff7d92', '#ffd24d', '#7fd0c4', '#b58be8'];

/** @returns {import('./parts.js').House} */
export function cake() {
  reseed(31);
  // Walls of gingerbread, a roof of biscuits under sugar.
  const inked = [block([0, 0.72, 0], [2, 1.44, 1.5], '#c07a42', 0.12)];
  inked.push(...shingles(2.44, 1.35, 1.5, ['#a9653a', '#bb7443', '#96552f', '#c98350'], { rows: 4, across: 7, thick: 0.07, round: 0.09, askew: 0.05, ridge: '#fff6f2', gap: 0.03 }));
  for (let i = 0; i < 9; i += 1) {
    const x = -1.12 + i * 0.28;
    inked.push(...shaped([ball(onRoof(1.35, 1.5, x, 0.98, 0.1), [0.18, 0.12, 0.13], '#fff6f2', null, null, [10, 7])], 2.44, 1.35));
    // Short above the door and the window, so that both stay clear to see.
    const drip = Math.abs(x + 0.35) < 0.3 || Math.abs(x - 0.45) < 0.3 ? 0.06 : 0.12 + (i % 3) * 0.05;
    inked.push(ball([x, 1.24 - drip * 0.8, 0.9], [0.075, drip + 0.03, 0.055], '#fff6f2', null, null, [8, 6]));
  }
  for (let i = 0; i < 8; i += 1) inked.push(...shaped([ball([-1.05 + i * 0.3, 2.17, 0.1], [0.19, 0.12, 0.15], '#fff6f2', null, null, [9, 6])], 2.44, 1.35));
  for (let row = 0; row < 3; row += 1) {
    for (let i = 0; i < 6 - (row % 2); i += 1) inked.push(...shaped([ball(onRoof(1.35, 1.5, -0.92 + i * 0.37 + (row % 2) * 0.18, 0.24 + row * 0.25, 0.17), [0.09, 0.07, 0.09], SWEETS[(i + row * 2) % 4], null, null, [9, 7])], 2.44, 1.35));
  }
  // Drops of sugar on the wall, and two lollipops by the door.
  for (const [x, y] of [[0.08, 1], [0.1, 0.45], [0.82, 0.4], [-0.74, 0.35]]) inked.push(ball([x, y, 0.76], [0.06, 0.06, 0.03], SWEETS[Math.round(y * 10) % 4], null, null, [8, 6]));
  for (const [x, z, y, tone] of [[-1.2, 1, 0.78, '#e2455a'], [0.95, 1.06, 0.62, '#7fd0c4']]) {
    inked.push(rod([x, y / 2, z], 0.025, y, '#fff6f2', { sides: 6 }), rod([x, y + 0.12, z], 0.17, 0.06, tone, { axis: 'z', sides: 14 }), rod([x, y + 0.12, z + 0.02], 0.1, 0.06, '#ffffff', { axis: 'z', sides: 12 }), rod([x, y + 0.12, z + 0.035], 0.05, 0.06, tone, { axis: 'z', sides: 9 }));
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
