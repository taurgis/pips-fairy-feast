/** @file What the wolf puts on when he is beside himself: his hair stands on end and he shows his teeth. */

import { rod, solid } from '../../render/figures/shapes.js';

/** A tuft that starts at `[x, y, z]` and stands out `way` round, 0 straight up. */
const tuft = (x, y, z, way, long, i) => rod(
  [x + Math.sin(way) * long * 0.5, y + Math.cos(way) * long * 0.5, z],
  0.06,
  long,
  ['#7f8c9d', '#4b5768'][i % 2],
  { top: 0.004, rot: [0, 0, -way], sides: 5 },
);

/** On both sides of the neck, and in a crest between the ears. */
const ruff = [-1, 1].flatMap((s) => [0.7, 1.1, 1.5, 1.9].map((way, i) => tuft(s * 0.13, -0.31 - i * 0.1, -0.2, s * way, 0.22, i)));
const crest = [-0.35, 0, 0.35].map((way, i) => tuft(way * 0.16, 0.28, 0.02, way, 0.16, i));
/** Teeth clenched along both sides of the snout. */
const teeth = [-1, 1].flatMap((s) => [0.38, 0.44, 0.5, 0.56].map((z) => rod(
  [s * (0.108 - (z - 0.35) * 0.23), -0.095, z],
  0.019,
  0.048,
  '#ffffff',
  { top: 0.002, rot: [Math.PI, 0, 0], sides: 5 },
)));

/** @param {{ bones: Record<string, import('three').Object3D> }} wolf @returns {(on: boolean) => void} */
export function temper(wolf) {
  // All in one piece on his head, to spare the drawing.
  const bristles = solid([...ruff, ...crest, ...teeth]);
  bristles.visible = false;
  wolf.bones.head.add(bristles);
  return (on) => {
    bristles.visible = on;
  };
}
