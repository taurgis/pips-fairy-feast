/** @file A bush or a crown of leaves: bumpy clumps with single leaves standing out on the side that is seen. */

import { ball, flat, solid } from '../../../render/figures/shapes.js';
import { rnd } from '../../../render/scenery.js';

/**
 * @param {number[][]} clumps each `[x, y, z, radius]`
 * @param {string[]} tones of the clumps @param {string[]} light of the leaves on them
 * @param {number} count how many leaves
 * @param {number} [flatten] how much lower than wide a clump is
 */
export function leafy(clumps, tones, light, count, flatten = 0.75) {
  const body = clumps.map(([x, y, z, r], i) => ball([x, y, z], [r, r * flatten, r * 0.58], tones[i % tones.length], (v, u) => {
    v.multiplyScalar(1 + 0.12 * Math.sin(u.x * 12 + i) * Math.sin(u.y * 10) + 0.07 * Math.sin(u.z * 15 + i));
  }, null, [24, 16]));
  const leaves = [];
  for (let i = 0; i < count; i += 1) {
    const [x, y, z, r] = clumps[i % clumps.length];
    const [a, b] = [rnd(-1.35, 1.35), rnd(-0.7, 1)];
    // Round the side and over the top, a little proud of the clump, so that the edge is ragged.
    const wide = Math.sqrt(1 - b * b * 0.6);
    const at = [x + Math.sin(a) * wide * r * 1.04, Math.max(0.06, y + b * r * flatten * 1.02), z + Math.cos(a) * wide * r * 0.62];
    leaves.push(flat(at, [0.095, 0.055, 0.022], light[i % light.length], [rnd(-0.3, 0.3), a, rnd(-0.9, 0.9)]));
  }
  return solid(body, leaves);
}
