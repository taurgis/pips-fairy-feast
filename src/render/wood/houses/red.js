/**
 * @file Grandmother's cottage, under three big oaks. Before the tale she is ill: the curtains are drawn and
 * the chimney is cold. After it the curtains are open, the chimney smokes, the three flowers stand in a box,
 * and the red hood hangs by the door.
 */

import { ball, plank as block, rod } from '../../figures/shapes.js';
import { cottage, flowerBox } from './parts.js';

/** @param {'before'|'after'} look @returns {import('./parts.js').House} */
export function red(look) {
  const made = cottage({ doorColour: '#2f8f8a' });
  const { inked, plain, front } = made;
  const [x, y, w, h] = [0.48, 0.78, 0.5, 0.46];
  const curtain = '#d96a7a';
  if (look === 'before') {
    // Drawn but for a slit, so that the light behind them is seen.
    for (const s of [-1, 1]) inked.push(block([x + s * w * 0.43, y, front + 0.11], [w * 0.14, h, 0.03], curtain, 0.02));
    inked.push(block([x, y + h / 2 - 0.035, front + 0.115], [w, 0.07, 0.035], '#b94d5e', 0.02));
    // The bars of the window, dark before the light behind them.
    plain.push(block([x, y, front + 0.095], [0.028, h, 0.012], '#8f5f3c'), block([x, y - 0.02, front + 0.095], [w, 0.028, 0.012], '#8f5f3c'));
  } else {
    for (const s of [-1, 1]) inked.push(block([x + s * w * 0.43, y, front + 0.075], [w * 0.14, h, 0.03], curtain, 0.02));
    inked.push(...flowerBox(x, y - h / 2 - 0.1, front));
    // Her red hood and cloak on a peg beside the door.
    inked.push(
      rod([-0.86, 1.06, front + 0.04], 0.025, 0.09, '#6b4a32', { axis: 'z' }),
      ball([-0.86, 0.96, front + 0.08], [0.11, 0.12, 0.07], '#c9252e'),
      ball([-0.86, 0.66, front + 0.07], [0.13, 0.28, 0.05], '#c9252e'),
    );
  }
  return {
    inked,
    plain,
    // Before the tale the glass is a little further out, or the frame would hide its light.
    panes: look === 'before' ? [[[x, y, front + 0.07], [w, h]]] : made.panes,
    tag: [0, 3.05, 0],
    reach: 1.45,
    door: [-0.4, 0.8],
    smoke: look === 'after' ? made.chimney : null,
  };
}
