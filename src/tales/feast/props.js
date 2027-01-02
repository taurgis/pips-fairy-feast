/**
 * @file The small things of this tale: the glass slipper, crumbs and cheese, what goes into the sisters' hair,
 * oranges and the dish they lie in, glasses and spoons, and what she works with.
 */

import { ball, block, flat, loop, rod, rope, solid } from '../../render/figures/shapes.js';

const GLASS = '#bfe8ff';
const GOLD = '#e8b23c';
/** The meshes hang straight in the group, as a herd wants them. */
const group = solid;

/** A slipper of glass with a button and a high heel, toe toward +z, sole on the ground. */
export const slipper = () => group(
  [
    ball([0, 0.04, 0.085], [0.078, 0.04, 0.125], GLASS),
    ball([0, 0.065, -0.005], [0.055, 0.028, 0.09], GLASS, null, [-0.4, 0, 0]),
    ball([0, 0.105, -0.085], [0.066, 0.058, 0.07], GLASS),
    rod([0, 0.045, -0.115], 0.014, 0.095, GLASS, { top: 0.032, sides: 7 }),
    loop([0, 0.15, -0.07], 0.05, 0.011, '#bfe9ff', { rot: [Math.PI / 2, 0, 0], seg: [4, 14] }),
  ],
  [ball([0, 0.08, 0.11], [0.034, 0.024, 0.034], GOLD), flat([-0.035, 0.066, 0.17], [0.016, 0.01, 0.03], '#ffffff', [0, 0.4, 0])],
);

/** The cushion the prince carries the slipper on, with a gold tassel at each corner. */
export const cushion = () => group(
  [
    ball([0, 0, 0], [0.22, 0.055, 0.22], '#b8323f', (v, u) => {
      v.x = Math.sign(u.x) * Math.abs(u.x) ** 0.4 * 0.22;
      v.z = Math.sign(u.z) * Math.abs(u.z) ** 0.4 * 0.22;
    }),
    ...[-1, 1].flatMap((x) => [-1, 1].map((z) => ball([x * 0.2, 0, z * 0.2], 0.032, GOLD))),
  ],
  [],
);

/** A brown shoe that has come off, toe toward +z, sole on the ground. */
export const oldShoe = () => group(
  [ball([0, 0.04, 0.02], [0.085, 0.065, 0.14], '#8a6446', (v, u) => {
    if (u.y < -0.5) v.y = -0.04;
  })],
  [flat([0, 0.1, -0.04], [0.045, 0.006, 0.055], '#4a3526')],
);

/** A leaf of gold from her gown, upright, with a rib. */
export const goldLeaf = () => group(
  [ball([0, 0, 0], [0.06, 0.115, 0.016], '#f2b52e', (v, u) => {
    v.x *= 1 - 0.75 * u.y * u.y;
  })],
  [flat([0, 0, 0.017], [0.007, 0.09, 0.004], '#fff3b0')],
);

/** A crumb of cheese: a little wedge with a hole. */
export const crumb = () => group(
  [block([0, 0.035, 0], [0.085, 0.06, 0.07], '#ffd24d', 0.018, [0, 0.5, 0])],
  [flat([0.012, 0.067, 0.01], [0.017, 0.007, 0.017], '#e0a82e')],
);

/** The piece of cheese in the fairy's hand. */
export const cheese = () => group(
  [block([0, 0, 0], [0.16, 0.085, 0.11], '#ffd24d', 0.02, [0, 0.3, 0])],
  [flat([0.03, 0.045, 0.02], [0.022, 0.008, 0.022], '#e0a82e'), flat([-0.04, 0.045, -0.01], [0.015, 0.008, 0.015], '#e0a82e')],
);

export const comb = () => group([
  block([0, 0.03, 0], [0.24, 0.045, 0.025], '#e66a9a', 0.012),
  ...Array.from({ length: 7 }, (_, i) => block([-0.096 + i * 0.032, -0.02, 0], [0.012, 0.07, 0.016], '#e66a9a', 0.004)),
]);

export const candlestick = () => group(
  [ball([0, 0.015, 0], [0.065, 0.02, 0.065], GOLD), rod([0, 0.08, 0], 0.018, 0.13, GOLD, { sides: 8 }), ball([0, 0.15, 0], [0.04, 0.018, 0.04], GOLD), rod([0, 0.24, 0], 0.022, 0.16, '#fdf6e3', { sides: 8 })],
  [ball([0, 0.36, 0], [0.022, 0.045, 0.022], '#ffc23d')],
);

/** A nest with a bird in it, which turns its head. Its head is the group's second child. */
export function nest() {
  const g = group(
    [
      loop([0, 0.04, 0], 0.11, 0.045, '#8a5f3c', { rot: [Math.PI / 2, 0, 0], seg: [6, 18] }),
      ball([0, 0.035, 0], [0.11, 0.035, 0.11], '#a9764a'),
      ball([-0.01, 0.11, -0.01], [0.075, 0.065, 0.09], '#4f9ed6'),
      ball([-0.03, 0.13, -0.11], [0.04, 0.025, 0.07], '#3d7fb5', null, [0.4, 0, 0]),
    ],
    [ball([0.06, 0.08, 0.06], [0.028, 0.035, 0.028], '#f3f7ff'), ball([-0.07, 0.07, 0.04], [0.026, 0.032, 0.026], '#f3f7ff')],
  );
  const head = group(
    [ball([0, 0, 0], 0.058, '#5aaee6'), ball([0, -0.006, 0.062], [0.016, 0.014, 0.032], '#ffb02e')],
    [flat([0.03, 0.012, 0.043], [0.009, 0.011, 0.006], '#23282c'), flat([-0.03, 0.012, 0.043], [0.009, 0.011, 0.006], '#23282c')],
  );
  head.position.set(0, 0.2, 0.05);
  g.add(head);
  return { group: g, head };
}

export const orange = () => group(
  [ball([0, 0.1, 0], [0.1, 0.095, 0.1], '#ff9b2e', null, null, [14, 10])],
  [rod([0, 0.197, 0], 0.01, 0.025, '#5a8a3c', { sides: 5 }), ball([0.035, 0.2, 0.005], [0.04, 0.008, 0.02], '#6fae4f', null, [0, 0.4, 0.3]), flat([-0.045, 0.14, 0.078], [0.018, 0.024, 0.008], '#ffd08a')],
);

/** A small violin, lying along x with its neck to the right. */
export const fiddle = () => group(
  [
    ball([0, 0, 0], [0.1, 0.075, 0.028], '#a8552a'), ball([0.12, 0, 0], [0.075, 0.058, 0.026], '#a8552a'),
    rod([0.25, 0, 0], 0.014, 0.2, '#4a2f20', { axis: 'x', sides: 6 }), ball([0.36, 0, 0], [0.028, 0.03, 0.022], '#6b3a22'),
  ],
  [rod([0.14, 0, 0.032], 0.003, 0.4, '#f2e6c8', { axis: 'x', sides: 4 })],
);
/** The bow of the violin, standing along y. */
export const fiddleBow = () => group([rod([0, 0, 0], 0.009, 0.46, '#6b3a22', { sides: 5 }), ball([0, -0.23, 0], 0.022, '#3a3148')], [rod([0.018, 0, 0], 0.003, 0.42, '#f2e6c8', { sides: 4 })]);

/** A broom, standing on its bristles at the front and its stick back to her hands. */
export const broom = () => group([
  rod([0, 0.5, 0.41], 0.032, 0.86, '#c9925a', { rot: [-0.62, 0, 0], sides: 8 }),
  rod([0, 0.13, 0.68], 0.17, 0.25, '#d9a441', { top: 0.06, rot: [-0.62, 0, 0], sides: 10 }),
  loop([0, 0.2, 0.63], 0.085, 0.022, '#a8553f', { rot: [Math.PI / 2 - 0.62, 0, 0] }),
]);

/** A wide dish of silver on a foot. */
export const dish = () => group([
  rod([0, 0.03, 0], 0.17, 0.06, '#cfd9e6', { top: 0.07, sides: 18 }),
  rod([0, 0.09, 0], 0.05, 0.08, '#cfd9e6', { sides: 10 }),
  rod([0, 0.155, 0], 0.3, 0.07, '#dde6f0', { top: 0.48, sides: 24 }),
  loop([0, 0.192, 0], 0.48, 0.022, '#cfd9e6', { rot: [Math.PI / 2, 0, 0], seg: [4, 28] }),
]);

/** A plate, and a fork beside it; `silver` for a spoon's place. */
export const plate = (fork = true) => group(
  [ball([0, 0.012, 0], [0.19, 0.016, 0.17], '#fdfbf4', null, null, [18, 8])],
  [
    loop([0, 0.022, 0], 0.135, 0.008, '#7fb8ff', { rot: [Math.PI / 2, 0, 0], seg: [3, 20] }),
    ...(fork ? [block([-0.24, 0.012, 0.01], [0.022, 0.014, 0.23], '#c9d3df', 0.005), ...[-0.022, 0, 0.022].map((dx) => block([-0.24 + dx, 0.012, -0.135], [0.01, 0.01, 0.075], '#c9d3df', 0.003))] : []),
  ],
);

/** A glass on its foot, with juice in it. */
export const glass = () => group(
  [rod([0, 0.006, 0], 0.055, 0.012, '#d5ecf5', { sides: 10 }), rod([0, 0.06, 0], 0.009, 0.1, '#d5ecf5', { sides: 5 }), rod([0, 0.165, 0], 0.035, 0.11, '#e4f6ff', { top: 0.062, sides: 12 })],
  [rod([0, 0.222, 0], 0.053, 0.008, '#b8404a', { sides: 12 })],
);

/** A wooden spoon, flat on the table, bowl toward -z. */
export const spoon = () => group([
  ball([0, 0.018, -0.1], [0.055, 0.018, 0.075], '#c78a52', null, null, [10, 7]),
  rod([0, 0.018, 0.06], 0.016, 0.24, '#b57a46', { axis: 'z', sides: 6 }),
]);

/** A big bow of ribbon, round its own knot. */
export const bow = (colour) => group([
  ball([0, 0, 0], [0.05, 0.05, 0.04], colour),
  ...[-1, 1].flatMap((s) => [
    ball([s * 0.11, 0.02, 0], [0.11, 0.075, 0.035], colour, null, [0, 0, s * 0.35]),
    rope([[s * 0.02, -0.02, 0], [s * 0.07, -0.12, 0.01], [s * 0.06, -0.2, 0]], 0.018, colour, 6),
  ]),
]);

/** A scrubbing brush, bristles down, sole on the ground. */
export const brush = () => group(
  [block([0, 0.09, 0], [0.24, 0.075, 0.12], '#a8703f', 0.025)],
  [block([0, 0.03, 0], [0.2, 0.055, 0.095], '#e8c27a', 0.008)],
);

/** An old flat iron, its point toward +z, sole on the ground. */
export const iron = () => group([
  block([0, 0.065, -0.045], [0.24, 0.13, 0.25], '#5f6d78', 0.03),
  rod([0, 0.065, 0.11], 0.001, 0.2, '#5f6d78', { top: 0.12, sides: 4, rot: [-Math.PI / 2, 0, 0] }),
  rope([[0, 0.12, -0.14], [0, 0.26, -0.1], [0, 0.26, 0.06], [0, 0.12, 0.1]], 0.028, '#b8404a', 12),
]);
