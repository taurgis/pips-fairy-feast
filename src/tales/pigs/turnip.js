/**
 * @file One turnip: white below and purple on top, a tail of a root, leaves on their stalks and the hump of
 * cracked earth round it. The leaves bend and stretch towards whoever pulls, and the root comes out whole.
 */

import { Color, Group } from 'three';
import { ball, rod, rope, solid } from '../../render/figures/shapes.js';

const PURPLE = new Color('#9a4f8f');
const WHITE = new Color('#fbf3e2');
const DEEP = new Color('#cdbfa6');

/** White below, purple round the top, with a soft edge between. */
function skin(r) {
  return (x, y, z, nx, ny, nz, out) => {
    const k = Math.min(1, Math.max(0, (y - r * 0.18 + Math.sin(Math.atan2(x, z) * 5) * r * 0.06) / (r * 0.3) + 0.5));
    out.copy(DEEP).lerp(WHITE, Math.min(1, 0.45 + ny * 0.5 + y / r * 0.2)).lerp(PURPLE, k);
  };
}

/** The root itself: round, pinched in at the bottom to a thin tail. */
function root(r) {
  const body = ball([0, 0, 0], [r, r * 0.92, r], skin(r), (v, u) => {
    if (u.y < -0.35) {
      const k = 1 - (-u.y - 0.35) * 0.75;
      v.x *= k;
      v.z *= k;
      v.y -= r * 0.45 * ((-u.y - 0.35) / 0.65) ** 3;
    }
    if (u.y > 0.9) v.y -= r * 0.06;
  }, null, r > 0.4 ? [26, 18] : [18, 12]);
  return solid([body], [rope([[0, -r * 1.3, 0], [r * 0.08, -r * 1.55, 0.02], [-r * 0.04, -r * 1.8, 0]], r * 0.035, '#d8c7a8', 6)]);
}

/** Five leaves on stalks, each a little to its own side. */
function greens(s, seed) {
  const inked = [];
  for (let i = 0; i < 5; i += 1) {
    const side = (i - 2) / 2;
    const up = 1.15 - Math.abs(side) * 0.35 + ((i * 7 + seed) % 3) * 0.06;
    const tip = [side * 0.55 * s, up * s, ((i % 2) - 0.5) * 0.18 * s];
    inked.push(
      rope([[side * 0.08 * s, 0, 0], [side * 0.2 * s, up * s * 0.55, tip[2] * 0.4], tip], 0.035 * s, '#7fb54e', 8),
      ball([tip[0] * 1.05, tip[1] + 0.06 * s, tip[2]], [0.17 * s, 0.36 * s, 0.06 * s], i % 2 ? '#4f9a45' : '#62ad4f', null, [0, 0, -side * 0.6]),
    );
  }
  return solid(inked);
}

/** The hump the root has pushed up, with cracks running out of it. */
function hump(r) {
  const inked = [ball([0, 0, 0], [r * 1.45, r * 0.2, r * 1.3], '#8a5c36', null, null, [24, 8])];
  const cracks = [0.3, 1.5, 2.6, 3.7, 5.1].map((a) => rod([Math.sin(a) * r * 1.25, r * 0.13, Math.cos(a) * r * 1.1], 0.012 + r * 0.01, r * 0.55, '#4d3020', { rot: [Math.PI / 2, a, 0], sides: 5 }));
  const stones = [1, 2.2, 4.4].map((a) => ball([Math.sin(a) * r * 1.6, 0.03, Math.cos(a) * r * 1.4], 0.03 + r * 0.05, '#a9794c'));
  return solid([...inked, ...stones], cracks);
}

/**
 * @param {number} r how thick it is  @param {number} seed
 */
export function turnip(r, seed) {
  const object = new Group();
  const body = root(r);
  const leaves = greens(0.28 + r * 0.75, seed);
  leaves.position.y = r * 0.8;
  object.add(body, leaves);
  const hole = hump(r);
  /** How high its middle is while it sits in the earth. */
  // The big one has pushed itself well up: that is how one sees how big it is.
  const deep = r > 0.4 ? -r * 0.05 : -r * 0.3;
  return {
    object,
    leaves,
    hole,
    r,
    deep,
    /** Back in the ground, straight. */
    plant() {
      object.position.set(hole.position.x, deep, hole.position.z);
      object.rotation.set(0, 0, 0);
      object.scale.setScalar(1);
      leaves.rotation.set(0, 0, 0);
      leaves.scale.set(1, 1, 1);
    },
  };
}
