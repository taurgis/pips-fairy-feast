/**
 * @file What is on the robbers' table: everything they meant to eat, and what is left of it after the four
 * had their supper there.
 */

import { ball, plank as block, rod, rope } from '../../../render/figures/shapes.js';

const HAM = '#b5652f';
const BONE = '#f3e3c2';
const BREAD = '#d9a05a';
const PAN = '#59636b';
const SOUP = '#e59a3c';
const CHEESE = '#f4c13d';
const CUP = '#8aa9b8';
const CHERRY = '#d8262f';

const knobs = (x, y, wide) => [-1, 1].map((s) => rod([x + s * wide, y, 0], 0.035, 0.12, BONE, { axis: 'x', sides: 7 }));

function full(top) {
  return [
    ball([-0.62, top + 0.14, 0], [0.24, 0.15, 0.17], HAM),
    ...knobs(-0.62, top + 0.17, 0.27),
    ball([-0.05, top + 0.09, 0.14], [0.22, 0.1, 0.13], BREAD),
    // The pan of soup that the cock did not end up in.
    rod([-0.24, top + 0.11, -0.16], 0.16, 0.22, PAN, { top: 0.18, sides: 16 }),
    ball([-0.24, top + 0.22, -0.16], [0.16, 0.035, 0.16], SOUP),
    rope([[-0.24, top + 0.22, -0.16], [-0.12, top + 0.34, -0.14], [-0.02, top + 0.4, -0.12]], 0.022, '#c78a52', 6),
    rod([0.45, top + 0.1, -0.05], 0.17, 0.18, CHEESE, { sides: 14 }),
    rod([0.85, top + 0.14, 0.06], 0.08, 0.28, CUP, { top: 0.06 }),
    ...[[0.14, 0.05, -0.12], [0.22, 0.05, -0.02], [0.28, 0.05, -0.14]].map(([x, y, z]) => ball([x, top + y, z], 0.065, CHERRY)),
  ];
}

/** Halfway: bitten into, the soup low, the cup still standing. */
function begun(top) {
  return [
    ball([-0.62, top + 0.11, 0], [0.16, 0.11, 0.13], HAM),
    ...knobs(-0.62, top + 0.12, 0.25),
    ball([-0.09, top + 0.08, 0.14], [0.16, 0.09, 0.12], BREAD),
    ball([0.06, top + 0.09, 0.16], [0.05, 0.06, 0.07], '#f3ddb0'),
    rod([-0.24, top + 0.11, -0.16], 0.16, 0.22, PAN, { top: 0.18, sides: 16 }),
    ball([-0.24, top + 0.222, -0.16], [0.15, 0.012, 0.15], '#2c3238'),
    ball([-0.27, top + 0.228, -0.14], [0.09, 0.014, 0.08], SOUP),
    rope([[-0.24, top + 0.22, -0.16], [-0.12, top + 0.34, -0.14], [-0.02, top + 0.4, -0.12]], 0.022, '#c78a52', 6),
    rod([0.45, top + 0.06, -0.05], 0.15, 0.1, CHEESE, { sides: 14 }),
    rod([0.85, top + 0.14, 0.06], 0.08, 0.28, CUP, { top: 0.06 }),
    ball([0.22, top + 0.05, -0.02], 0.065, CHERRY),
    ...[[0.14, -0.12], [0.3, -0.16]].map(([x, z]) => ball([x, top + 0.015, z], 0.02, '#7a2a2a')),
    ...[[-0.4, 0.2], [0.36, 0.16]].map(([x, z]) => ball([x, top + 0.012, z], [0.028, 0.012, 0.022], BREAD)),
  ];
}

/** A bare bone, a crust with a bite out of it, an empty pan, a wedge of cheese, a cup that fell over. */
function left(top) {
  return [
    rod([-0.62, top + 0.045, 0], 0.028, 0.4, BONE, { axis: 'x', sides: 7 }),
    ...[-1, 1].flatMap((s) => [-1, 1].map((d) => ball([-0.62 + s * 0.2, top + 0.045, d * 0.035], 0.04, BONE))),
    ball([-0.08, top + 0.05, 0.14], [0.11, 0.06, 0.1], BREAD),
    ball([0.01, top + 0.07, 0.17], [0.04, 0.04, 0.05], '#f3ddb0'),
    // Its inside is dark: nothing left in it.
    rod([-0.24, top + 0.11, -0.16], 0.16, 0.22, PAN, { top: 0.18, sides: 16 }),
    ball([-0.24, top + 0.222, -0.16], [0.15, 0.012, 0.15], '#2c3238'),
    rope([[-0.5, top + 0.02, -0.2], [-0.36, top + 0.03, -0.24], [-0.2, top + 0.02, -0.33]], 0.02, '#c78a52', 6),
    rod([-0.52, top + 0.03, -0.2], 0.05, 0.03, '#c78a52', { sides: 10 }),
    block([0.47, top + 0.05, -0.05], [0.16, 0.08, 0.11], CHEESE, 0.015, [0, 0.5, 0]),
    rod([0.85, top + 0.07, 0.06], 0.07, 0.27, CUP, { top: 0.052, axis: 'x' }),
    ...[[0.14, -0.12], [0.24, -0.02], [0.3, -0.16], [0.18, 0.06]].map(([x, z]) => ball([x, top + 0.015, z], 0.02, '#7a2a2a')),
    ...[[-0.4, 0.2], [0.08, 0.24], [0.36, 0.16], [0.62, -0.1], [-0.72, 0.18], [0.2, 0.18]].map(([x, z]) => ball([x, top + 0.012, z], [0.028, 0.012, 0.022], BREAD)),
  ];
}

const STAGES = [full, begun, left];

/** @param {number} top the height of the table @param {number} [eaten] 0 all of it, 1 begun, 2 gone */
export function spread(top, eaten = 0) {
  return STAGES[eaten](top);
}
