/**
 * @file The soot on the old woman when she comes out of the oven: black dirt on a face, never a dark skin.
 * Her own skin stays in sight between the smudges, and where her glasses sat it is clean.
 */

import { blob } from 'pips-engine/look/geo.js';
import { Color, Quaternion, Vector3 } from 'three';
import { rod, solid } from './shapes.js';

/** The middle and the radii of a head, and of a hand, as `people.js` builds them. */
const HEAD = { c: [0, 0.36, 0], r: [0.4, 0.38, 0.368] };
const HAND = { c: [0, -0.19, 0.005], r: [0.073, 0.078, 0.07] };
const SOOT = new Color('#3f383b');
/** Where the soot thins out into the skin. */
const THIN = new Color('#b48f7e');
const UP = new Vector3(0, 1, 0);
/** Where the middles of her glasses were, as x and y from the foot of the head, and how far they kept her clean. */
const LENS = { x: 0.158, y: 0.385, clean: 0.142 };

/** Black in the middle of a mark, thinning to its edge: `far` says how far out a point is, 0 to 1. */
const thinning = (far) => (x, y, z, nx, ny, nz, out) => out.copy(SOOT).lerp(THIN, Math.min(1, Math.max(0, far(x, y, z))));

/**
 * A smudge with a ragged edge that lies on a ball or an egg.
 * @param {{ c: number[], r: number[] }} on @param {number[]} at where its middle is, seen from the middle of `on`
 * @param {number} wide as an angle @param {number} seed for its edge
 */
function smudge(on, [x, y, z], wide, seed) {
  const [a, b, c] = on.r;
  const middle = new Vector3(x / a, y / b, z / c).normalize();
  const turn = new Quaternion().setFromUnitVectors(UP, middle);
  const from = new Vector3();
  return blob(
    {
      c: on.c,
      r: on.r,
      seg: [20, 6],
      shape: (v, u) => {
        const round = Math.atan2(u.z, u.x);
        const ragged = 1 + 0.26 * Math.sin(2 * round + seed) + 0.2 * Math.sin(3 * round + 2.3 * seed);
        // The last row of a ball has half its faces: the one before lies on the edge already.
        const out = Math.min(1, (Math.acos(u.y) / Math.PI) * 1.2) * wide * ragged;
        v.set(Math.sin(out) * Math.cos(round), Math.cos(out), Math.sin(out) * Math.sin(round)).applyQuaternion(turn);
        v.set(v.x * a, v.y * b, v.z * c).multiplyScalar(1.014);
      },
    },
    thinning((px, py, pz) => 0.1 + (from.set((px - on.c[0]) / a, (py - on.c[1]) / b, (pz - on.c[2]) / c).angleTo(middle) / wide) ** 2),
  );
}

/** The soot above and beside one eye, with the clean ring where her glasses were. `s` is the side. */
function aboutEye(s, seed) {
  const [a, b, c] = HEAD.r;
  const around = 26;
  const deep = 0.08;
  const cx = s * LENS.x;
  let i = 0;
  return blob(
    {
      c: HEAD.c,
      r: HEAD.r,
      seg: [around, 5],
      shape: (v) => {
        const column = i % (around + 1);
        // The first and last row of a ball have half their faces: fold them away.
        const row = Math.min(3, Math.max(0, Math.floor(i / (around + 1)) - 1));
        i += 1;
        const turn = Math.PI + (2 * Math.PI * column) / around;
        const ragged = 1 + 0.35 * Math.sin(3 * turn + seed) + 0.2 * Math.sin(5 * turn + 2 * seed);
        // Only above and outside: most of her face stays its own colour.
        const here = Math.min(1, Math.max(0, 0.25 + Math.cos(turn - (Math.PI / 2 + (-s * Math.PI) / 5))));
        const far = LENS.clean + (row / 3) * deep * ragged * here;
        // The two meet over her nose and go no further.
        const x = s * Math.max(-0.004, s * (cx + Math.cos(turn) * far));
        const y = LENS.y + Math.sin(turn) * far - HEAD.c[1];
        v.set(x, y, c * Math.sqrt(Math.max(0.04, 1 - (x / a) ** 2 - (y / b) ** 2))).multiplyScalar(1.01 + 0.002 * s);
      },
    },
    thinning((px, py) => (Math.hypot(px - cx, py - LENS.y) - LENS.clean) / deep - 0.2),
  );
}

/** Smudges on a face: places as x, y from the foot of the head, how wide, and the shape of the edge. */
const FACE = [
  [0.08, 0.58, 0.33, 1], [-0.14, 0.56, 0.22, 4], [-0.29, 0.19, 0.25, 2], [0.31, 0.23, 0.21, 5], [-0.13, 0.055, 0.17, 3.6],
];

/** Her hair stands out on every side, and her face is smudged. */
export function sootOnHead(hair) {
  const spikes = [[-0.4, 0.5, 0.9], [-0.42, 0.32, 1.4], [-0.34, 0.66, 0.45], [0.4, 0.5, -0.9], [0.42, 0.32, -1.4], [0.34, 0.66, -0.45], [-0.3, 0.16, 2], [0.3, 0.16, -2]];
  const smudges = FACE.map(([x, y, wide, seed]) => {
    const deep = Math.max(0.05, 1 - (x / HEAD.r[0]) ** 2 - ((y - HEAD.c[1]) / HEAD.r[1]) ** 2);
    return smudge(HEAD, [x, y - HEAD.c[1], Math.sqrt(deep) * HEAD.r[2]], wide, seed);
  });
  return solid(
    spikes.map(([x, y, turn]) => rod([x * 1.12, y, -0.02], 0.055, 0.2, hair, { top: 0.008, rot: [0, 0, turn], sides: 6 })),
    // And the tip of her nose.
    [aboutEye(-1, 2), aboutEye(1, 4), ...smudges, blob({ c: [0.022, 0.262, 0.532], r: [0.03, 0.026, 0.018], seg: [8, 5] }, '#3f383b')],
  );
}

/** And on the backs of her hands. @param {{ fore: import('three').Object3D, s: number }[]} arms */
export function sootOnHands(arms) {
  for (const { fore, s } of arms)
    fore.add(solid([], [smudge(HAND, [0.02 * s, 0.02, 0.07], 0.95, 2 + s), smudge(HAND, [0.07 * s, -0.04, 0.02], 0.6, 5 - s)]));
}
