/**
 * @file The house of cake and sweets, with a pumpkin patch. Before the tale the old woman peeps out from
 * behind her curtain. After it a bite is out of the roof, and she stands before the house, black with soot,
 * with a tray of cakes for everybody.
 */

import { ball, plank as block, rod, rope, sparing } from '../../figures/shapes.js';
import { reseed } from '../../scenery.js';
import { door, frame } from './parts.js';
import { onRoof, shaped, shingles } from './roofs.js';

const SWEETS = ['#ff7d92', '#ffd24d', '#7fd0c4', '#b58be8'];
const [WINDOW_X, WINDOW_Y] = [0.45, 0.78];
/** Where the bite is out of the roof: along it, and from its ridge (0) to its eaves (1). */
const BITE = Object.freeze({ x: 0.55, k: 0.86, r: 0.44 });

/** The pale inside of the biscuit where somebody took a bite, with the rounds of the teeth along it. */
function bitten(roof) {
  const at = onRoof(1.35, 1.5, BITE.x, BITE.k, 0.1);
  const kept = roof.filter((shape) => {
    shape.computeBoundingBox();
    const { min, max } = shape.boundingBox;
    // The slabs and the ridge are large: they stay.
    if (max.x - min.x > 0.9) return true;
    return Math.hypot((min.x + max.x) / 2 - BITE.x, (min.y + max.y) / 2 - at[1], (min.z + max.z) / 2 - at[2]) > BITE.r;
  });
  /** A flat round lying on the roof. */
  const disc = (x, k, r, up, colour) => rod(onRoof(1.35, 1.5, x, k, up), r, 0.03, colour, { rot: [0.78, 0, 0], sides: 20 });
  // One great bite and the rounds of the teeth along it: dark inside the house, pale sponge at the broken edge.
  const rounds = [[0, 0.93, 0.2], ...[0, 1, 2, 3, 4].map((i) => {
    const a = Math.PI * (0.06 + i * 0.22);
    return [-Math.cos(a) * 0.23, 0.94 - Math.sin(a) * 0.2, 0.105];
  })];
  const inside = rounds.flatMap(([x, k, r]) => [disc(BITE.x + x, k - 0.035, r + 0.03, 0.1, '#fbe0a6'), disc(BITE.x + x, k + 0.015, r, 0.125, '#5a3320')]);
  return [...kept, ...shaped(inside, 2.44, 1.35)];
}

/** Behind her curtain: the tip of a hat, one great glass and the hook of a nose. */
function peeping() {
  const [x, y, z] = [WINDOW_X, WINDOW_Y, 0.835];
  const curtain = '#8a5aa6';
  return [
    ...[-1, 1].map((s) => block([x + s * 0.19, y, z + 0.035], [0.13, 0.46, 0.04], curtain, 0.02)),
    block([x, y + 0.2, z + 0.04], [0.5, 0.08, 0.045], '#6d4486', 0.02),
    rod([x + 0.03, y + 0.13, z], 0.09, 0.14, '#523a7a', { top: 0.008, rot: [0, 0, -0.25] }),
    ball([x + 0.02, y - 0.03, z], [0.1, 0.11, 0.03], '#f6cfae'),
    rod([x - 0.01, y - 0.01, z + 0.03], 0.055, 0.02, '#ffffff', { axis: 'z', sides: 12 }),
    ball([x - 0.015, y - 0.015, z + 0.045], 0.022, '#2a2224'),
    rope([[x + 0.04, y - 0.02, z + 0.02], [x + 0.11, y - 0.02, z + 0.05], [x + 0.11, y - 0.11, z + 0.05]], (t) => 0.032 - 0.018 * t, '#e9b894', 8),
  ];
}

/** The old woman after her oven, as small as the house asks, with a tray of cakes. */
function sooty(x, z) {
  const soot = '#5d5459';
  const coat = '#4d3b63';
  const hair = '#cfd1d6';
  const made = [
    rod([x, 0.3, z], 0.25, 0.56, coat, { top: 0.13, sides: 12 }),
    ball([x, 0.6, z], [0.17, 0.14, 0.14], '#342650'),
    ball([x, 0.86, z], [0.18, 0.17, 0.16], soot),
    // The white rings where her glasses sat.
    ...[-1, 1].flatMap((s) => [
      rod([x + s * 0.075, 0.89, z + 0.15], 0.06, 0.02, '#ffffff', { axis: 'z', sides: 12 }),
      ball([x + s * 0.075, 0.89, z + 0.166], 0.022, '#2a2224'),
    ]),
    rope([[x, 0.86, z + 0.16], [x, 0.86, z + 0.25], [x + 0.01, 0.78, z + 0.24]], (t) => 0.035 - 0.02 * t, '#6d6268', 8),
    // A wide white smile.
    rope([[x - 0.07, 0.79, z + 0.145], [x, 0.755, z + 0.165], [x + 0.07, 0.79, z + 0.145]], 0.014, '#ffffff', 10),
    // Her hair stands out on every side.
    ...[[-0.2, 0.92, 1.3], [-0.22, 0.8, 1.9], [0.2, 0.92, -1.3], [0.22, 0.8, -1.9]].map(([dx, y, turn]) => rod([x + dx, y, z], 0.04, 0.13, hair, { top: 0.006, rot: [0, 0, turn], sides: 6 })),
    // Her hat sits far back, so that her face is seen from above.
    rod([x, 1.02, z - 0.1], 0.23, 0.035, '#523a7a', { sides: 14, rot: [-0.55, 0, 0] }),
    rod([x - 0.01, 1.12, z - 0.16], 0.13, 0.2, '#5f458a', { top: 0.06, rot: [-0.55, 0, 0.12] }),
    rope([[x - 0.02, 1.2, z - 0.21], [x - 0.09, 1.29, z - 0.24], [x - 0.18, 1.25, z - 0.22]], (t) => 0.05 - 0.038 * t, '#5f458a', 8),
    ...[-1, 1].map((s) => rope([[x + s * 0.13, 0.62, z], [x + s * 0.3, 0.5, z + 0.12], [x + s * 0.2, 0.47, z + 0.3]], 0.05, '#342650', 8)),
    block([x, 0.47, z + 0.33], [0.56, 0.035, 0.26], '#c9d3d8', 0.015),
  ];
  for (let i = 0; i < 3; i += 1) {
    const at = x - 0.17 + i * 0.17;
    made.push(rod([at, 0.53, z + 0.33], 0.065, 0.08, '#d99a55', { top: 0.075 }), ball([at, 0.59, z + 0.33], [0.075, 0.05, 0.07], SWEETS[i]), ball([at, 0.645, z + 0.33], 0.022, '#e2455a'));
  }
  return made;
}

/** @param {'before'|'after'} look @returns {import('./parts.js').House} */
export function cake(look) {
  reseed(31);
  const after = look === 'after';
  // Walls of gingerbread, a roof of biscuits under sugar.
  const inked = [block([0, 0.72, 0], [2, 1.44, 1.5], '#c07a42', 0.12)];
  const roof = shingles(2.44, 1.35, 1.5, ['#a9653a', '#bb7443', '#96552f', '#c98350'], { rows: 4, across: 7, thick: 0.07, round: 0.09, askew: 0.05, ridge: '#fff6f2', gap: 0.03 });
  inked.push(...(after ? bitten(roof) : roof));
  for (let i = 0; i < 9; i += 1) {
    const x = -1.12 + i * 0.28;
    // The bite took the sugar along the edge too.
    if (after && Math.abs(x - BITE.x) < 0.34) continue;
    inked.push(...shaped([ball(onRoof(1.35, 1.5, x, 0.98, 0.1), [0.18, 0.12, 0.13], '#fff6f2', null, null, [10, 7])], 2.44, 1.35));
    // Short above the door and the window, so that both stay clear to see.
    const drip = Math.abs(x + 0.35) < 0.3 || Math.abs(x - 0.45) < 0.3 ? 0.06 : 0.12 + (i % 3) * 0.05;
    inked.push(ball([x, 1.24 - drip * 0.8, 0.9], [0.075, drip + 0.03, 0.055], '#fff6f2', null, null, [8, 6]));
  }
  for (let i = 0; i < 8; i += 1) inked.push(...shaped([ball([-1.05 + i * 0.3, 2.17, 0.1], [0.19, 0.12, 0.15], '#fff6f2', null, null, [9, 6])], 2.44, 1.35));
  for (let row = 0; row < 3; row += 1) {
    for (let i = 0; i < 6 - (row % 2); i += 1) {
      const [x, k] = [-0.92 + i * 0.37 + (row % 2) * 0.18, 0.24 + row * 0.25];
      // No sweets where the bite is.
      if (after && Math.hypot(x - BITE.x, (k - BITE.k) * 1.1) < 0.45) continue;
      inked.push(...shaped([ball(onRoof(1.35, 1.5, x, k, 0.17), [0.09, 0.07, 0.09], SWEETS[(i + row * 2) % 4], null, null, [9, 7])], 2.44, 1.35));
    }
  }
  // Drops of sugar on the wall, which the lightest quality has no faces to spare for, and two lollipops by the door.
  for (const [x, y] of sparing() ? [] : [[0.08, 1], [0.1, 0.45], [0.82, 0.4], [-0.74, 0.35]]) inked.push(ball([x, y, 0.76], [0.06, 0.06, 0.03], SWEETS[Math.round(y * 10) % 4], null, null, [8, 6]));
  // After the tale she stands where the second lollipop was.
  for (const [x, z, y, tone] of after ? [[-1.2, 1, 0.78, '#e2455a']] : [[-1.2, 1, 0.78, '#e2455a'], [0.95, 1.06, 0.62, '#7fd0c4']]) {
    inked.push(rod([x, y / 2, z], 0.025, y, '#fff6f2', { sides: 6 }), rod([x, y + 0.12, z], 0.17, 0.06, tone, { axis: 'z', sides: 14 }), rod([x, y + 0.12, z + 0.02], 0.1, 0.06, '#ffffff', { axis: 'z', sides: 12 }), rod([x, y + 0.12, z + 0.035], 0.05, 0.06, tone, { axis: 'z', sides: 9 }));
  }
  for (const x of [-0.95, 0.95]) for (let i = 0; i < 5; i += 1) inked.push(ball([x, 0.16 + i * 0.27, 0.76], [0.1, 0.12, 0.07], i % 2 ? '#ffffff' : '#e2455a'));
  inked.push(...door(-0.35, 0.75, '#7a4024', '#fff6f2'), frame(WINDOW_X, WINDOW_Y, 0.75, 0.5, 0.46, '#fff6f2'));
  const plain = [];
  if (after) {
    inked.push(...sooty(1.15, 0.85));
    // What fell on the grass.
    for (const [x, z, r] of [[0.28, 1.05, 0.06], [0.48, 1.0, 0.045], [1.55, 1.15, 0.035], [1.35, 1.35, 0.05]]) inked.push(ball([x, r * 0.7, z], [r * 1.2, r, r], '#e8b866', null, null, [7, 5]));
  }
  else plain.push(...peeping());
  inked.push(rod([0.6, 2.2, -0.25], 0.13, 0.7, '#ffffff'), ...[0, 1, 2].map((i) => rod([0.6, 2 + i * 0.2, -0.25], 0.137, 0.07, '#e2455a')));
  // After the tale the pumpkins have made room for her.
  for (const [x, z, s] of after ? [[1.6, 0.45, 0.18], [1.48, 0.05, 0.19]] : [[1.45, 0.75, 0.24], [1.75, 0.35, 0.18], [1.4, 1.15, 0.15]]) {
    inked.push(ball([x, s * 0.8, z], [s * 1.2, s * 0.9, s * 1.1], '#ee8a2d'), rod([x, s * 1.75, z], 0.03, 0.12, '#5a8a3c'));
  }
  // Before the tale the glass is a little behind her, so that she stands against its light.
  return { inked, plain, panes: [[[WINDOW_X, WINDOW_Y, after ? 0.8 : 0.805], [0.5, 0.46]]], tag: [0, 3.05, 0], reach: 1.45, door: [-0.35, 0.8] };
}
