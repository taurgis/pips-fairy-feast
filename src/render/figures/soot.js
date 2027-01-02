/**
 * @file The soot on the old woman when she comes out of the oven: black dirt on a face, never a dark skin.
 * Her own skin stays in sight between the smudges, and where her glasses sat it is clean.
 */

import { blob } from 'pips-engine/look/geo.js';
import { Color, Vector3 } from 'three';
import { strand } from './loft.js';
import { solid, swell } from './shapes.js';

/** The middle and the radii of a head (`face.js`, with its full cheeks), and of a hand (`body.js`). */
const HEAD = { c: [0, 0.36, 0], r: [0.408, 0.38, 0.37] };
const HAND = { c: [0, -0.22, 0], r: [0.039, 0.072, 0.064] };
const SOOT = new Color('#3f383b');
/** Where the soot thins out into the skin. */
const THIN = new Color('#b48f7e');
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
  const from = new Vector3();
  const far = (px, py, pz) => 0.1 + (from.set((px - on.c[0]) / a, (py - on.c[1]) / b, (pz - on.c[2]) / c).angleTo(middle) / wide) ** 2;
  const ragged = (round) => 1 + 0.26 * Math.sin(2 * round + seed) + 0.2 * Math.sin(3 * round + 2.3 * seed);
  return swell(on, [x, y, z], wide, () => 1.014, thinning(far), ragged);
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
  // Tufts that the blast has set on end: from over the ears, out and up.
  const tufts = [[0.3, 0.74, 0.22], [0.4, 0.55, 0.2], [0.41, 0.36, 0.17], [0.31, 0.17, 0.14]].flatMap(([x, y, long], i) => [-1, 1].map((s) => strand(
    [[s * (x - 0.07), y - 0.03, -0.06], [s * (x + long * 0.45), y + long * 0.22, -0.06], [s * (x + long * 0.75), y + long * (0.62 - i * 0.07), -0.04]],
    0.062, hair, { flat: 0.55, steps: 4, sides: 5, root: 1, tip: 0.04 },
  )));
  const smudges = FACE.map(([x, y, wide, seed]) => {
    const deep = Math.max(0.05, 1 - (x / HEAD.r[0]) ** 2 - ((y - HEAD.c[1]) / HEAD.r[1]) ** 2);
    return smudge(HEAD, [x, y - HEAD.c[1], Math.sqrt(deep) * HEAD.r[2]], wide, seed);
  });
  return solid(
    tufts,
    // And the tip of her nose.
    [aboutEye(-1, 2), aboutEye(1, 4), ...smudges, blob({ c: [0.018, 0.268, 0.538], r: [0.03, 0.026, 0.018], seg: [8, 5] }, '#3f383b')],
  );
}

/** And on the backs of her hands. @param {{ fore: import('three').Object3D, s: number }[]} arms */
export function sootOnHands(arms) {
  for (const { fore, s } of arms)
    fore.add(solid([], [smudge(HAND, [0.039 * s, 0.01, 0.012], 0.95, 2 + s), smudge(HAND, [0.008 * s, -0.025, 0.064], 0.75, 5 - s)]));
}
