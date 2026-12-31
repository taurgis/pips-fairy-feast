/**
 * @file What Pip carries from tale to tale, on his own bones: grandmother's handkerchief round his neck, and
 * a small bag on his side from which the hammer, the pan, the pumpkin, the lantern and the spoons stick out.
 * Each can be told by its shape.
 */

import { restJoints } from 'pips-engine/fox/rig.js';
import { ball, block, flat, merge, rod } from '../figures/shapes.js';

/** A bone that is left out has no size. */
const GONE = 0.00001;
const { neck, mid } = restJoints();
/** Where the handkerchief is knotted and where the bag hangs, in the figure's own numbers. */
const KNOT = [neck[0] - 0.035, neck[1] + 0.012, neck[2] + 0.062];
const BAG = [mid[0] + 0.098, mid[1] - 0.035, mid[2] + 0.005];
/** A point in the shapes' numbers, which are twice the figure's. */
const at = ([x, y, z], dx = 0, dy = 0, dz = 0) => [x * 2 + dx, y * 2 + dy, z * 2 + dz];

const SHAPES = {
  hanky: () => [
    // A white cloth with a red hem and a flower, the point hanging down below his scarf.
    block(at(KNOT, -0.03, -0.13, 0.04), [0.3, 0.3, 0.025], '#e2455a', 0.02, [-0.3, 0, 0.78]),
    block(at(KNOT, -0.03, -0.13, 0.055), [0.24, 0.24, 0.025], '#fffdf4', 0.02, [-0.3, 0, 0.78]),
    ball(at(KNOT, -0.03, -0.14, 0.085), 0.034, '#ffd24d'),
    ...[0, 1, 2, 3, 4].map((i) => ball(at(KNOT, -0.03 + Math.cos((i * 2 * Math.PI) / 5) * 0.052, -0.14 + Math.sin((i * 2 * Math.PI) / 5) * 0.052, 0.075), 0.032, '#e2455a')),
    ball(at(KNOT, 0, 0.02, 0.01), 0.044, '#fffdf4'),
  ],
  bag: () => [
    block(at(BAG), [0.12, 0.2, 0.26], '#a0672f', 0.06),
    block(at(BAG, 0.01, 0.09, 0), [0.13, 0.05, 0.27], '#7f4f23', 0.02),
    ball(at(BAG, 0.07, 0.02, 0.02), 0.022, '#ffd24d'),
    // Its strap over his back.
    rod(at(BAG, -0.09, 0.14, 0), 0.016, 0.28, '#7f4f23', { rot: [0, 0, 1.15] }),
  ],
  hammer: () => [
    rod(at(BAG, 0.02, 0.2, 0.06), 0.022, 0.3, '#c78a52', { rot: [0.35, 0, 0] }),
    block(at(BAG, 0.02, 0.34, 0.11), [0.09, 0.08, 0.2], '#8f98a6', 0.02, [0.35, 0, 0]),
  ],
  porridge: () => [
    rod(at(BAG, 0.02, 0.17, -0.02), 0.1, 0.12, '#3d5a63', { top: 0.11 }),
    ball(at(BAG, 0.02, 0.23, -0.02), [0.095, 0.025, 0.095], '#fff3df'),
    rod(at(BAG, 0.02, 0.2, 0.14), 0.02, 0.16, '#3d5a63', { axis: 'z' }),
  ],
  pumpkin: () => [
    ball(at(BAG, 0.03, 0.2, -0.01), [0.13, 0.11, 0.13], '#ee8a2d'),
    ball(at(BAG, 0.03, 0.2, 0.03), [0.07, 0.112, 0.13], '#f59b3f'),
    rod(at(BAG, 0.03, 0.33, -0.01), 0.022, 0.08, '#5a8a3c'),
  ],
  lantern: () => [
    ball(at(BAG, 0.03, 0.2, -0.01), [0.13, 0.11, 0.13], '#ee8a2d'),
    ...[-0.045, 0.045].map((dz) => flat(at(BAG, 0.16, 0.22, dz), [0.012, 0.025, 0.02], '#ffdf7e')),
    flat(at(BAG, 0.158, 0.16, 0), [0.012, 0.018, 0.055], '#ffdf7e'),
    rod(at(BAG, 0.03, 0.33, -0.01), 0.022, 0.08, '#5a8a3c'),
  ],
  spoons: () => [-0.07, 0.03].flatMap((dz, i) => [
    rod(at(BAG, 0.05, 0.19, dz - 0.04), 0.016, 0.24, '#c9d3df', { rot: [-0.3, 0, i ? 0.15 : -0.1] }),
    ball(at(BAG, 0.05, 0.33, dz - 0.085), [0.03, 0.055, 0.045], '#dfe6ee'),
  ]),
};

const NAMES = Object.keys(SHAPES);

export const CARRIED = Object.freeze({
  bones: NAMES.map((name) => ({ name, parent: name === 'hanky' ? 'neck' : name === 'bag' ? 'mid' : 'bag', at: name === 'hanky' ? KNOT : BAG })),
  parts: () => NAMES.map((name) => [name, merge(SHAPES[name]())]),
  move() {},
});

/** Shows on him what he carries. @param {any} bones of Pip @param {readonly string[]} things */
export function carry(bones, things) {
  const bag = things.some((thing) => thing !== 'hanky');
  for (const name of NAMES) {
    const on = name === 'bag' ? bag : things.includes(name);
    bones[name].scale.setScalar(on ? 1 : GONE);
  }
}
