/** @file The face of a pig: eyes that close or laugh, brows that worry, and a mouth or a smile. */

import { show } from './bake.js';
import { clamp, ease } from './shapes.js';

const { max } = Math;

/** @param {any} b the bones of pig.js @param {Record<string, number>} at where the springs are @param {number} blink */
export function showFace(b, at, blink) {
  const closed = at.lids > 0.55 || (blink < 0 && at.glee < 0.5);
  const glad = !closed && at.glee > 0.5;
  show(b.shut, closed);
  show(b.glee, glad);
  for (const e of b.eyes) {
    const w = 1 + at.wide * 0.6;
    if (closed || glad) show(e, false);
    else e.scale.set(w, w, 1);
  }
  b.brows.forEach((br, i) => {
    br.position.y = (b.browY ?? 0.375) + at.brow * 0.03 + at.wide * 0.03;
    // Frightened, the inner ends go up.
    br.rotation.z = (i ? 1 : -1) * at.worry * 0.6;
  });
  const open = clamp(at.mouth, 0, 1.3);
  const talking = open > 0.2;
  show(b.smile, !talking);
  if (talking) b.mouth.scale.set(1.1 - open * 0.25 + at.glee * 0.3, max(0.4, open) * (1 + ease((open - 1) / 0.3) * 0.5), 1);
  else show(b.mouth, false);
  b.smile.position.y = at.worry > 0.5 ? -0.006 : 0;
}
