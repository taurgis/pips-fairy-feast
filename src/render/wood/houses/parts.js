/**
 * @file What the houses of the wood are built from: walls under a roof, windows that can light up, closed
 * shutters and the sleeping sign of a tale that is not made yet, and the lantern by the house whose tale is
 * next. All shapes are built round the house's own middle, on the ground.
 */

import { ball, plank as block, flat, rod } from '../../figures/shapes.js';
import { chimney, doorstep, footing, shaped } from './roofs.js';

/**
 * A house as the wood takes it. `panes`: its windows, `[centre, [width, height]]`; `tag`: where its name
 * hangs; `door`: where its door meets the ground, `[x, z]`; `reach`: how near a finger counts; `smoke`: a chimney that smokes; `zz`: where the z's come when
 * it is tapped asleep; `says`: sounds heard one after another when Pip sets off for it.
 *
 * @typedef {{ inked: any[], plain: any[], panes: [number[], number[]][], tag: number[], reach: number, door: number[],
 *   lantern?: number[],
 *   smoke?: number[] | null, zz?: number[] | null, says?: string[] | null }} House
 */

/** A door with a frame and a knob, in the front wall at `z`. */
export const door = (x, z, colour, frame = '#8f5f3c') => [
  block([x, 0.53, z], [0.6, 1.08, 0.13], frame, 0.12),
  block([x, 0.5, z + 0.04], [0.45, 0.96, 0.13], colour, 0.1),
  ...[-0.075, 0.075].map((dx) => block([x + dx, 0.48, z + 0.108], [0.018, 0.84, 0.012], frame)),
  ...[0.24, 0.76].map((y) => block([x - 0.08, y, z + 0.115], [0.26, 0.05, 0.02], '#3d5a63')),
  ball([x + 0.15, 0.5, z + 0.12], 0.04, '#ffd24d'),
  ...doorstep(x, z + 0.02),
];

export const frame = (x, y, z, w, h, colour = '#8f5f3c') => block([x, y, z], [w + 0.1, h + 0.1, 0.08], colour, 0.04);

/**
 * A cottage without its roof: walls on a foot of field stones, gables, a chimney, one door and one window
 * with a sill. `chimneyTones`: of its stones.
 */
export function cottage({ w = 2, wall = '#fff0d6', doorColour = '#2f8f8a', beam = '#8f5f3c', chimneyTones = undefined, lean = 0.05, sides = true } = {}) {
  const d = 1.5;
  const inked = [block([0, 0.72, 0], [w, 1.4, d], wall, 0.08)];
  inked.push(...shaped([1, -1].map((s) => block([s * (w / 2 - 0.14), 1.45, 0], [0.2, 0.66, 0.7], wall, 0.05)), w, 1.35));
  inked.push(
    ...footing(w, d / 2, [-w * 0.2 - 0.34, -w * 0.2 + 0.34], sides),
    ...chimney(w * 0.26, 2.2, -0.3, 0.8, chimneyTones, lean),
    ...door(-w * 0.2, d / 2, doorColour, beam),
    frame(w * 0.24, 0.78, d / 2, 0.5, 0.46, beam),
    block([w * 0.24, 0.49, d / 2 + 0.05], [0.7, 0.07, 0.14], beam, 0.02),
  );
  return { inked, plain: [], panes: [[[w * 0.24, 0.78, d / 2 + 0.05], [0.5, 0.46]]], chimney: [w * 0.26 - lean * 0.4, 2.7, -0.3], front: d / 2 };
}

/** Two leaves shut over a window, with slats: the shape says closed, not the colour. */
export function shutters(x, y, z, w, h, colour = '#8d5a35') {
  const inked = [];
  for (const s of [-1, 1]) {
    inked.push(block([x + (s * w) / 4, y, z + 0.05], [w / 2 - 0.02, h + 0.04, 0.05], colour, 0.02));
    for (let i = -1; i <= 1; i += 1) inked.push(block([x + (s * w) / 4, y + i * h * 0.28, z + 0.085], [w / 2 - 0.09, 0.035, 0.02], '#6b3f2a', 0.01));
  }
  return inked;
}

/** A Z of three bars, `s` high, upright. */
export const zed = (x, y, z, s, colour = '#4a6ea8') => [
  block([x, y + s * 0.4, z], [s * 0.8, s * 0.17, s * 0.14], colour, s * 0.05),
  block([x, y, z], [s * 0.17, s * 1.02, s * 0.12], colour, s * 0.05, [0, 0, -0.68]),
  block([x, y - s * 0.4, z], [s * 0.8, s * 0.17, s * 0.14], colour, s * 0.05),
];

/** A sign that hangs on a shut door: somebody sleeps here. */
export const sleepSign = (x, y, z) => [
  rod([x - 0.14, y + 0.26, z], 0.012, 0.2, '#6b3f2a', { rot: [0, 0, -0.5] }),
  rod([x + 0.14, y + 0.26, z], 0.012, 0.2, '#6b3f2a', { rot: [0, 0, 0.5] }),
  block([x, y, z], [0.46, 0.34, 0.05], '#fff8e8', 0.06),
  ...zed(x, y, z + 0.04, 0.19, '#173f45'),
];

/** Where the lantern stands, from the middle of a house that says nothing else. */
export const LANTERN = [-1.42, 1.05];

/** A post with a lantern that burns: by the house of the next tale. The light itself is drawn by the wood. */
export const lanternPost = () => [
  rod([0, 0.55, 0], 0.045, 1.1, '#6b4a32'),
  block([0.17, 1.08, 0], [0.34, 0.06, 0.06], '#6b4a32', 0.02),
  block([0.31, 0.88, 0], [0.22, 0.04, 0.22], '#3d5a63', 0.01),
  block([0.31, 0.62, 0], [0.22, 0.04, 0.22], '#3d5a63', 0.01),
  ...[-0.09, 0.09].flatMap((dx) => [-0.09, 0.09].map((dz) => rod([0.31 + dx, 0.75, dz], 0.012, 0.24, '#3d5a63'))),
  rod([0.31, 0.94, 0], 0.1, 0.09, '#3d5a63', { top: 0.02 }),
];

/** Flowers in a box under a window. */
export const flowerBox = (x, y, z, w = 0.62) => [
  block([x, y, z + 0.09], [w, 0.14, 0.16], '#8d5a35', 0.03),
  ...[0, 1, 2, 3, 4].map((i) => {
    const at = x - w / 2 + 0.08 + (i * (w - 0.16)) / 4;
    return ball([at, y + 0.12 + (i % 2) * 0.03, z + 0.12], 0.075, ['#ff7d92', '#ffffff', '#b58be8', '#ffb347', '#ff7d92'][i]);
  }),
  ...[0, 1, 2, 3].map((i) => flat([x - w / 2 + 0.16 + (i * (w - 0.3)) / 3, y + 0.09, z + 0.16], [0.05, 0.05, 0.02], '#4f9a45')),
];
