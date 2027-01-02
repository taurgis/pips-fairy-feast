/** @file What hangs on the wall of the attic: a small bear's drawing of the three of them. */

import { BEARS } from '../../../render/figures/bear.js';
import { flat, plank, rod } from '../../../render/figures/shapes.js';

/** A bear as a child draws one: a round body in its clothes, a round head, ears and two dots. */
function drawn(x, y, high, { coat, cloth }) {
  const head = high * 0.24;
  const top = y + high - head;
  return [
    flat([x, y + high * 0.28, 0.022], [high * 0.22, high * 0.28, 0.004], coat),
    flat([x, y + high * 0.24, 0.027], [high * 0.16, high * 0.17, 0.004], cloth),
    ...[-1, 1].map((side) => flat([x + side * head * 0.75, top + head * 0.78, 0.022], [head * 0.4, head * 0.4, 0.004], coat)),
    flat([x, top, 0.028], [head, head, 0.004], coat),
    flat([x, top - head * 0.3, 0.032], [head * 0.5, head * 0.36, 0.003], '#f0cc98'),
    ...[-1, 1].map((side) => flat([x + side * head * 0.38, top + head * 0.18, 0.033], [head * 0.13, head * 0.13, 0.003], '#33241c')),
  ];
}

/** Its parts, round the middle of the sheet. */
export function drawing() {
  return [
    plank([0, 0, 0], [0.76, 0.56, 0.02], '#a86f45'),
    plank([0, 0, 0.008], [0.68, 0.48, 0.012], '#fff3d6'),
    flat([0.25, 0.15, 0.018], [0.05, 0.05, 0.004], '#ffc93c'),
    rod([0, -0.17, 0.02], 0.009, 0.6, '#6fae4e', { axis: 'x', sides: 6 }),
    ...drawn(-0.17, -0.17, 0.33, BEARS.b1),
    ...drawn(0.05, -0.17, 0.28, BEARS.b2),
    ...drawn(0.22, -0.17, 0.19, BEARS.b3),
  ];
}
