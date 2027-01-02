/**
 * @file Grandmother's handkerchief. Pip gives it to the wolf in the second tale, and from then on he wears it
 * knotted round his neck: in the later tales, and in the wood.
 */

import { restJoints } from 'pips-engine/fox/rig.js';
import { ball, block, loop, merge, plank, sparing } from './shapes.js';

const GONE = 0.00001;
const { neck } = restJoints();
/** Lean of his neck, and a quarter turn for a corner that points down. */
const LEAN = 0.55;

/** A white handkerchief with a red hem and a flower, `s` large, at `c`, turned by `rot`. */
export const kerchief = (c, s = 1, rot = [-0.3, 0, 0.78]) => [
  block(c, [0.3 * s, 0.3 * s, 0.03], '#e2455a', 0.02, rot),
  block([c[0], c[1], c[2] + 0.014], [0.24 * s, 0.24 * s, 0.026], '#fffdf4', 0.02, rot),
  ball([c[0], c[1], c[2] + 0.04], 0.034 * s, '#ffd24d'),
  ...[0, 1, 2, 3, 4].map((i) => ball([c[0] + Math.cos((i * 2 * Math.PI) / 5) * 0.05 * s, c[1] + Math.sin((i * 2 * Math.PI) / 5) * 0.05 * s, c[2] + 0.033], 0.032 * s, '#e2455a')),
];

/** Knotted round his neck: a band, and the corner on his chest. */
export const knotted = () => [loop([0, 0.76, 0.09], 0.175, 0.03, '#e2455a', { rot: [Math.PI / 2 + LEAN, 0, 0], seg: [6, 24] }), ...kerchief([0, 0.64, 0.245], 0.66, [0.3, 0, Math.PI / 4])];

/** The same with the fewest faces: the wood on the lightest quality and the musicians have hardly any to spare. */
const sparse = () => {
  const turn = [0.3, 0, Math.PI / 4];
  return [
    loop([0, 0.76, 0.09], 0.175, 0.03, '#e2455a', { rot: [Math.PI / 2 + LEAN, 0, 0], seg: [3, 8] }),
    plank([0, 0.64, 0.245], [0.2, 0.2, 0.02], '#e2455a', 0, turn),
    plank([0, 0.643, 0.254], [0.155, 0.155, 0.018], '#fffdf4', 0, turn),
    plank([0, 0.648, 0.264], [0.055, 0.055, 0.016], '#e2455a', 0, turn),
  ];
};

/** For `createWolf({ more })`: he wears it. */
export const CLOTH = {
  bones: [{ name: 'cloth', parent: 'neck', at: [...neck] }],
  parts: () => [/** @type {[string, any]} */ (['cloth', merge(sparing() ? sparse() : knotted())])],
  move() {},
};

/** The same for where he is only seen from far. */
export const FAR_CLOTH = { ...CLOTH, parts: () => [/** @type {[string, any]} */ (['cloth', merge(sparse())])] };

/** Takes it off, or ties it on again. @param {any} wolf made with `CLOTH` @param {boolean} on @param {number} [size] */
export function tie(wolf, on, size = 1) {
  wolf.bones.cloth.scale.setScalar(on ? size : GONE);
}
