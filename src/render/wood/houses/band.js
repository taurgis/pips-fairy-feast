/**
 * @file The robbers' house in the wood, of dark logs and a little askew, with a cock on the roof. Before the
 * tale of the musicians it is dark, with one light when it is the next one. After it the four live there: the donkey and the dog
 * before the house, the cat and the cock on the roof, and a tap on the house lets them sing.
 */

import { ball, plank as block, rod, rope } from '../../figures/shapes.js';
import { reseed } from '../../scenery.js';
import { door, frame } from './parts.js';
import { chimney, moss, onRoof, shaped, shingles } from './roofs.js';

/** The donkey before the house, facing the path. */
function donkey(x, z) {
  const hide = '#9b979f';
  const pale = '#e6ded4';
  return [
    ball([x, 0.48, z], [0.3, 0.2, 0.2], hide),
    ...[-0.18, 0.18].flatMap((dx) => [-0.09, 0.09].map((dz) => rod([x + dx, 0.18, z + dz], 0.045, 0.36, hide, { top: 0.06 }))),
    rod([x + 0.25, 0.66, z + 0.03], 0.09, 0.32, hide, { rot: [0, 0, -0.6], top: 0.07 }),
    ball([x + 0.37, 0.8, z + 0.08], [0.15, 0.13, 0.13], hide),
    ball([x + 0.42, 0.74, z + 0.18], [0.09, 0.08, 0.08], pale),
    ...[-0.07, 0.07].map((dx) => ball([x + 0.34 + dx, 0.97, z + 0.06], [0.04, 0.13, 0.03], hide, null, [0, 0, -dx * 3])),
    ...[-0.05, 0.06].map((dx) => ball([x + 0.39 + dx, 0.83, z + 0.2], 0.022, '#2a2224')),
    rod([x - 0.31, 0.44, z], 0.018, 0.26, '#5d5a62', { rot: [0, 0, -0.35] }),
  ];
}

/** The dog, sitting under the window. */
function dog(x, z) {
  const coat = '#e7c48a';
  return [
    ball([x, 0.22, z], [0.15, 0.2, 0.14], coat),
    ...[-0.07, 0.07].map((dx) => rod([x + dx, 0.1, z + 0.11], 0.035, 0.2, coat)),
    ball([x, 0.47, z + 0.05], 0.14, coat),
    ball([x, 0.43, z + 0.17], [0.07, 0.055, 0.06], '#fff3dc'),
    ball([x, 0.455, z + 0.23], 0.028, '#2a2224'),
    ...[-1, 1].map((k) => ball([x + k * 0.135, 0.47, z + 0.02], [0.05, 0.11, 0.045], '#a8713f', null, [0, 0, k * 0.3])),
    ...[-0.055, 0.055].map((dx) => ball([x + dx, 0.52, z + 0.17], 0.022, '#2a2224')),
  ];
}

/** The cat, high on the roof. */
function cat([x, y, z]) {
  const fur = '#f2a14a';
  return [
    ball([x, y + 0.13, z], [0.13, 0.14, 0.12], fur),
    ball([x, y + 0.33, z + 0.03], 0.11, fur),
    ball([x, y + 0.3, z + 0.12], [0.05, 0.035, 0.03], '#fff3dc'),
    ...[-1, 1].map((k) => rod([x + k * 0.065, y + 0.45, z + 0.03], 0.045, 0.09, fur, { top: 0.004, rot: [0, 0, -k * 0.35], sides: 5 })),
    ...[-0.04, 0.04].map((dx) => ball([x + dx, y + 0.36, z + 0.13], 0.018, '#2a2224')),
    rope([[x + 0.1, y + 0.08, z], [x + 0.27, y + 0.14, z], [x + 0.24, y + 0.36, z]], 0.032, fur, 10),
  ];
}

/** @param {'before'|'after'} look @returns {import('./parts.js').House} */
export function band(look) {
  reseed(43);
  const after = look === 'after';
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
  if (after) inked.push(...donkey(-1.35, 1.02), ...dog(0.62, 1.12), ...cat(onRoof(1.35, 1.5, -0.62, 0.46, 0.1)));
  inked.push(rod([1.35, 0.3, 0.55], 0.24, 0.6, '#9a6530'), rod([1.35, 0.3, 0.55], 0.25, 0.06, '#6b3f2a'), rod([1.35, 0.62, 0.55], 0.2, 0.05, '#c78a52'));
  return { inked, plain: moss(1.35, 1.5, [[-0.8, 0.8, 0.12], [0.1, 0.93, 0.1], [1.05, 0.25, 0.1]]), panes: [[[0.45, 0.78, 0.87], [0.5, 0.46]]], tag: [0, 3.35, 0], reach: 1.45, door: [-0.4, 0.86], says: after ? ['bray', 'woof', 'miaow', 'crow'] : null };
}
