/**
 * @file The three robbers of Bremen: a big round one with a moustache, a long thin one with a pointed beard,
 * and a small one with a red kerchief. No weapon and no mask: they are only three men who keep what is not
 * theirs, and they run when they are frightened. Bodies of one piece (render/figures/person.js), each with a
 * build of his own, so that they are told apart by their shape alone.
 */

import { trunkRings } from '../../render/figures/body.js';
import { on } from '../../render/figures/face.js';
import { dome, loft, sheet, strand } from '../../render/figures/loft.js';
import { person } from '../../render/figures/person.js';
import { flat, laid, solid, sparing } from '../../render/figures/shapes.js';

const { sin, cos, PI, max, min } = Math;

/** Light, or the shade makes their chins brown. */
const SKIN = '#ffdcbf';
const LEATHER = '#3a2a20';
const GOLD = '#d9b24a';
const THREAD = '#f3e3c2';

/** How each is built: half widths, and how round in front. The big one carries his supper before him. */
const BIG = { hips: 0.29, waist: 0.34, chest: 0.3, shoulder: 0.232, deep: 0.9, belly: 0.09 };
const THIN = { hips: 0.17, waist: 0.15, chest: 0.178, shoulder: 0.178, deep: 0.8, belly: 0 };
const SMALL = { hips: 0.215, waist: 0.205, chest: 0.215, shoulder: 0.19, deep: 0.86, belly: 0.01 };

/** The ring of the trunk at height `y`: what is sewn on a coat lies as it does. */
function ringAt(rings, y) {
  let i = 0;
  while (i < rings.length - 2 && rings[i + 1].y > y) i += 1;
  const [a, b] = [rings[i], rings[i + 1]];
  const k = max(0, min(1, (a.y - y) / (a.y - b.y)));
  const mix = (key) => (a[key] ?? 0) + ((b[key] ?? 0) - (a[key] ?? 0)) * k;
  return { y, rx: mix('rx'), rz: mix('rz'), z: mix('z') };
}

/** A point on the trunk: `a` round it from the front, `off` above the cloth. */
function onTrunk(rings, y, a, off) {
  const r = ringAt(rings, y);
  const out = 1 + off / r.rx;
  return [sin(a) * r.rx * out, y, r.z + cos(a) * r.rz * out];
}

/** A stitch across the edge of a patch. */
const stitch = (at, a, lie) => flat(at, [0.005, 0.016, 0.004], THREAD, [0, a, lie]);
/** Stitches are too small to be seen on the lightest quality: they are left off there. */
const sewing = (list) => (sparing() ? [] : list);

/** A patch sewn on a coat above the belt. */
function patch(rings, [a, y], colour) {
  const [w, h] = [0.31, 0.062];
  const levels = [y + h, y, y - h].map((v) => ringAt(rings, v));
  const mid = ringAt(rings, y);
  return [
    sheet(levels, colour, { from: a - w, to: a + w, off: 0.005, thick: 0.01, around: 4, steps: 1 }),
    // Two stitches over each side of it.
    ...sewing([-0.45, 0.45].flatMap((k) => [
      stitch(onTrunk(rings, y + h, a + w * k, 0.018), a, k * 0.5),
      stitch(onTrunk(rings, y - h, a + w * k, 0.018), a, k * -0.5),
      stitch(onTrunk(rings, mid.y + h * k, a - w, 0.018), a - w, PI / 2),
      stitch(onTrunk(rings, mid.y + h * k, a + w, 0.018), a + w, PI / 2),
    ])),
  ];
}

/** Buttons down the front. */
const buttons = (rings, heights) => heights.map((y) => dome(onTrunk(rings, y, 0, 0.004), [0.024, 0.024, 0.016], GOLD, { corners: 8 }));

/** The shirt that shows between the fronts of a coat. */
const shirtFront = (rings, colour, wide = 0.5) => sheet(
  [0.755, 0.7, 0.64, 0.57].map((y) => ringAt(rings, y)), colour,
  { from: -wide, to: wide, off: 0.002, thick: 0.008, around: 7, steps: 1, edge: (k) => 1 - k * 0.92 },
);

/** A belt with its buckle, round the coat where it is widest: it goes forward with a belly. */
function belt(rings, fall) {
  const at = ringAt(rings, 0.34);
  const coat = fall.rings[0];
  const [rx, rz, z] = [max(at.rx, coat.rx), max(at.rz, coat.rz), at.z];
  const ring = (y, grow) => ({ y, rx: rx + grow, rz: rz + grow, z });
  const front = z + rz + 0.024;
  return [
    loft([ring(0.372, 0), ring(0.362, 0.018), ring(0.318, 0.022), ring(0.308, 0.004)], LEATHER, { around: 18, steps: 1, least: 10 }),
    flat([0, 0.34, front], [0.066, 0.056, 0.016], GOLD),
    flat([0, 0.34, front + 0.014], [0.03, 0.026, 0.008], LEATHER),
  ];
}

/**
 * One of the three: a short coat with a collar and a belt with a buckle, trousers and boots.
 * @param {any} o the options of `person()`, and `sew(rings)`: what is on the chest of the coat
 */
function man({ build, coat, trousers, shirt, sew, cut = {}, wear = {}, also, ...more }) {
  const rings = trunkRings(build, 0.24);
  return person({
    skin: SKIN,
    dress: coat,
    short: true,
    socks: trousers,
    shoes: LEATHER,
    boots: true,
    build,
    collar: shirt,
    cuff: shirt,
    cut,
    wear: { ...wear, torso: sew(rings) },
    also: (parts) => {
      parts.torso.add(laid(belt(rings, parts.fall)));
      return also?.(parts) ?? {};
    },
    ...more,
  });
}

/** One half of a moustache, from under the nose out to the side. */
const whisker = (s, hair, wide, [out, drop, curl]) => strand(
  [on(s * 0.02, -0.255, 0.035), on(s * out * 0.55, drop, 0.07), on(s * out, curl, 0.045)], wide, hair, { flat: 0.75, steps: 6, sides: 6, root: 0.85 },
);

export function big() {
  const hair = '#7a3f1f';
  const hat = '#4a5866';
  const coat = '#5d6f80';
  const round = (y, rx) => ({ y, rx, rz: rx * 0.96, z: -0.03 });
  return man({
    height: 1.14,
    build: BIG,
    coat,
    trousers: '#54453a',
    shirt: '#e9d9b8',
    hair,
    style: 'short',
    headSize: 1,
    face: { size: 0.86, iris: '#4a3520', jaw: 0.1, cheeks: 1.6, thick: 1.6, nose: 1.8, brow: hair },
    manner: { quick: 0.85, stride: 0.6, out: 0.35 },
    sew: (rings) => [
      shirtFront(rings, '#e9d9b8', 0.4),
      ...buttons(rings, [0.6, 0.51, 0.42]),
      ...patch(rings, [-0.62, 0.53], '#b07c3c'),
      ...patch(rings, [0.66, 0.43], '#8a5a72'),
    ],
    wear: {
      head: [
        // A moustache as wide as a broom, and sideburns.
        ...[1, -1].flatMap((s) => [
          whisker(s, hair, 0.052, [0.74, -0.33, -0.36]),
          strand([on(s * 1.32, 0.28, 0.03), on(s * 1.3, -0.1, 0.055), on(s * 1.1, -0.42, 0.02)], 0.075, hair, { flat: 0.55, steps: 5, sides: 6, root: 0.8, tip: 0.5 }),
        ]),
        // A bowler: a round crown, a brim that curls up, and a red band.
        loft([round(0.9, 0.04), round(0.875, 0.19), round(0.815, 0.3), round(0.73, 0.35), round(0.645, 0.362)], hat, { around: 20, steps: 2, least: 10 }),
        loft([round(0.665, 0.355), round(0.648, 0.425), round(0.675, 0.458), round(0.64, 0.466), round(0.622, 0.42), round(0.63, 0.34)], hat, { around: 22, steps: 1, least: 11 }),
        loft([round(0.712, 0.35), round(0.708, 0.37), round(0.668, 0.375), round(0.664, 0.357)], '#a8402f', { around: 20, steps: 1, least: 10 }),
      ],
    },
  });
}

export function thin() {
  const hair = '#2f2622';
  const hat = '#5f6b3a';
  const coat = '#6f7c48';
  const round = (y, rx, x = 0, turn = 0) => ({ x, y, z: -0.03, rx, rz: rx * 0.95, turn });
  const actor = man({
    height: 1.22,
    build: THIN,
    coat,
    trousers: '#6d5a78',
    shirt: '#d9c7a4',
    hair,
    style: 'short',
    chin: 0.02,
    headSize: 0.96,
    face: { size: 0.84, iris: '#2f2622', jaw: -0.07, cheeks: 0.2, thick: 1.2, nose: 1.4, brow: hair },
    manner: { quick: 1.1, stride: 0.7 },
    cut: { hem: 0.03, wide: 0.235 },
    sew: (rings) => [
      shirtFront(rings, '#d9c7a4'),
      ...buttons(rings, [0.52, 0.43]),
      ...patch(rings, [0.6, 0.55], '#b4573f'),
    ],
    also: ({ skirt, fall }) => {
      const a = -0.62;
      skirt.add(solid([
        fall.over('#4f7486', { from: 0.2, to: 0.74, a, b: 0.4, off: 0.004, thick: 0.01, around: 5 }),
        ...sewing([-0.2, 0.2].flatMap((d) => [
          stitch(fall.at(a + d, 0.2, 0.02), a, d), stitch(fall.at(a + d, 0.74, 0.02), a, -d),
          stitch(fall.at(a - 0.4, 0.47 + d * 0.7, 0.02), a - 0.4, PI / 2), stitch(fall.at(a + 0.4, 0.47 + d * 0.7, 0.02), a + 0.4, PI / 2),
        ])),
      ]));
      return {};
    },
    wear: {
      head: [
        // A thin moustache that turns up, and a beard that ends in a point.
        ...[1, -1].map((s) => whisker(s, hair, 0.026, [0.66, -0.35, -0.2])),
        loft([
          { y: 0.13, z: 0.27, rx: 0.015, rz: 0.012 }, { y: 0.11, z: 0.285, rx: 0.115, rz: 0.075 }, { y: 0.03, z: 0.275, rx: 0.095, rz: 0.075 },
          { y: -0.05, z: 0.27, rx: 0.05, rz: 0.048 }, { y: -0.12, z: 0.275, rx: 0.008 },
        ], hair, { around: 12, steps: 2, least: 7 }),
        // A tall soft hat that has flopped over, with a red feather.
        loft([
          round(0.97, 0.025, 0.37, -1.5), round(1.02, 0.08, 0.29, -0.9), round(1.04, 0.15, 0.15, -0.5),
          round(0.93, 0.23, 0.03, -0.15), round(0.79, 0.285), round(0.65, 0.335),
        ], hat, { around: 16, steps: 2, least: 9 }),
        loft([round(0.67, 0.32), round(0.65, 0.4), round(0.662, 0.432), round(0.635, 0.428), round(0.625, 0.31)], hat, { around: 20, steps: 1, least: 10 }),
        loft([round(0.72, 0.306), round(0.716, 0.322), round(0.672, 0.34), round(0.668, 0.322)], '#3f4a28', { around: 16, steps: 1, least: 9 }),
        strand([[-0.29, 0.68, 0.12], [-0.4, 0.86, 0.08], [-0.42, 1.04, -0.04]], 0.062, '#d2502f', { flat: 0.3, steps: 7, sides: 6, root: 0.25, from: [0, 0.8, 0] }),
      ],
    },
  });
  // Long and narrow, face and all.
  actor.group.scale.set(actor.group.scale.x * 0.9, actor.group.scale.y * 1.02, actor.group.scale.z * 0.9);
  return actor;
}

export function small() {
  const hair = '#c06a2a';
  const cloth = '#c23f36';
  // Tipped back: high over the brow and low in the neck.
  const wrap = (y, rx, z, tilt) => ({ y, rx, rz: rx * 0.96, z, tilt });
  const kerchief = [
    wrap(0.815, 0.03, -0.03, -0.1), wrap(0.79, 0.23, -0.02, -0.18), wrap(0.72, 0.36, -0.02, -0.28),
    wrap(0.62, 0.425, -0.025, -0.38), wrap(0.555, 0.435, -0.03, -0.44), wrap(0.54, 0.405, -0.03, -0.44),
  ];
  /** A white dot on the ring `i` of the kerchief, `a` round it from the front. */
  const spot = ([i, a]) => {
    const r = kerchief[i];
    const z = cos(a) * (r.rz + 0.006);
    return dome([sin(a) * (r.rx + 0.006), r.y - sin(r.tilt) * z, r.z + cos(r.tilt) * z], [0.032, 0.032, 0.014], '#f6ead2', { corners: 7, yaw: a, pitch: i < 2 ? -1.1 : -0.55 });
  };
  const behind = (y, rx) => ({ y, rx, rz: rx * 0.95, z: -0.012 });
  return man({
    height: 0.87,
    build: SMALL,
    coat: '#c0913c',
    trousers: '#3f5a66',
    shirt: '#f2e3c2',
    bigger: 1.16,
    face: { size: 1.04, iris: '#4b7a3a', jaw: 0.06, cheeks: 1.4, thick: 1.3, nose: 2.1, brow: hair },
    manner: { quick: 1.25, stride: 0.52, out: 0.25 },
    sew: (rings) => [
      shirtFront(rings, '#f2e3c2'),
      ...buttons(rings, [0.5, 0.42]),
      ...patch(rings, [0.66, 0.5], '#5d7a48'),
    ],
    wear: {
      head: [
        // Red hair that sticks out under the kerchief, and a tuft of beard on his chin.
        ...[1, -1].flatMap((s) => [
          strand([on(s * 1.4, 0.32, 0.02), on(s * 1.52, -0.02, 0.07), on(s * 1.45, -0.36, 0.06)], 0.085, hair, { flat: 0.55, steps: 5, sides: 6 }),
          strand([on(s * 1.9, 0.26, 0.02), on(s * 2.05, -0.08, 0.06), on(s * 1.9, -0.4, 0.06)], 0.095, hair, { flat: 0.55, steps: 5, sides: 6 }),
          strand([on(s * 2.55, 0.22, 0.02), on(s * 2.65, -0.14, 0.055), on(s * 2.6, -0.44, 0.05)], 0.1, hair, { flat: 0.55, steps: 5, sides: 6 }),
          strand([on(s * 0.02, -0.82, 0.015), on(s * 0.26, -0.8, 0.035), on(s * 0.52, -0.64, 0.015)], 0.07, hair, { flat: 0.6, steps: 5, sides: 6, root: 0.95, tip: 0.2 }),
          whisker(s, hair, 0.024, [0.46, -0.3, -0.24]),
        ]),
        strand([on(PI, 0.2, 0.02), on(PI, -0.16, 0.05), on(PI, -0.46, 0.04)], 0.1, hair, { flat: 0.55, steps: 5, sides: 6 }),
        sheet([behind(0.68, 0.29), behind(0.5, 0.385), behind(0.34, 0.405), behind(0.19, 0.355)], hair, { from: 1.7, to: PI * 2 - 1.7, off: 0.004, thick: 0.016, around: 12, steps: 1, edge: (k) => 1 - k * k * 0.22 }),
        // A kerchief with white dots, knotted at the back with two ends.
        loft(kerchief, cloth, { around: 22, steps: 2, least: 11 }),
        dome(on(PI, -0.02, 0.07), [0.075, 0.06, 0.06], cloth, { corners: 10, yaw: PI }),
        ...[1, -1].map((s) => strand([on(PI, -0.02, 0.07), on(PI - s * 0.22, -0.2, 0.11), on(PI - s * 0.4, -0.46, 0.09)], 0.065, cloth, { flat: 0.28, steps: 5, sides: 6, root: 0.4, tip: 0.5 })),
      ],
      trim: [[2, -0.5], [2, 0.55], [3, 0.12], [3, 1.4], [2, -1.5], [3, -1.15], [2, 2.5], [3, -2.5]].map(spot),
    },
  });
}
