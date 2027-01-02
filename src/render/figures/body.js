/**
 * @file The body of a person in one piece: a trunk with shoulders and a waist, sleeves and legs that bend
 * without a seam, hands with fingers, shoes with a sole, and clothes that fall in folds and go with the legs.
 * Here are the shapes and which bones they go with; `follow` of a group says it for all that hangs on it.
 */

import { Group } from 'three';
import { BONE } from './pose.js';
import { loft, sheet } from './loft.js';
import { ball, placed, sparing } from './shapes.js';

const { sin, cos, PI, max, min } = Math;
const TURN = PI * 2;
/** Goes from 0 at `a` to 1 at `b`, softly, in either order. */
export const ramp = (a, b, v) => {
  const t = max(0, min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** How a person is built: half widths of the trunk, and how round it is in front. */
export const BUILD = {
  child: { hips: 0.23, waist: 0.212, chest: 0.212, shoulder: 0.198, deep: 0.88, belly: 0.008 },
  woman: { hips: 0.21, waist: 0.158, chest: 0.19, shoulder: 0.185, deep: 0.82, belly: 0 },
  man: { hips: 0.215, waist: 0.218, chest: 0.232, shoulder: 0.215, deep: 0.8, belly: 0.02 },
  old: { hips: 0.225, waist: 0.21, chest: 0.2, shoulder: 0.18, deep: 0.88, belly: 0.02 },
};

/** The rings of a trunk from the neck down to `low`. @returns {import('./loft.js').Ring[]} */
export function trunkRings(build, low = -0.02) {
  const { hips, waist, chest, shoulder, deep, belly } = build;
  const ring = (y, rx, z = 0, rz = rx * deep) => ({ y, rx, rz, z });
  return [
    ring(0.792, 0.074, 0.004, 0.074), ring(0.762, 0.098, 0, 0.094), ring(0.715, shoulder * 0.86, -0.004, shoulder * 0.66), ring(0.645, shoulder * 1.06, 0, shoulder * 0.82),
    ring(0.54, chest, 0.006), ring(0.36, waist, belly * 0.6, waist * deep + belly),
    // Under a coat the trunk ends at the waist; the coat and the seat of the trousers go on from there.
    ...(low < 0.1 ? [ring(0.2, (waist + hips) / 2 + 0.006, belly * 0.7, ((waist + hips) / 2) * deep + belly), ring(0.08, hips, belly * 0.3), ring(low, hips * 0.9)] : [ring(low, waist * 0.9, belly * 0.5)]),
  ];
}

/** Everything that bends, and by which bones. */
export function skeleton(body, torso, legs, arms, head) {
  const add = (parent, x, y, z) => {
    const node = placed(new Group(), x, y, z);
    parent.add(node);
    return node;
  };
  const pelvis = add(body, 0, 0, 0);
  // Of the front of a skirt a part hangs from each thigh and a part from each knee; the back is one on each side.
  const drapes = [1, -1].map((s) => {
    const upper = add(pelvis, 0.1 * s, 0.06, 0.02);
    const lower = add(upper, 0, -0.26, 0.05);
    return { s, upper, lower, back: add(pelvis, 0.1 * s, 0.06, -0.02) };
  });
  const trunk = (_x, y) => {
    if (y > 0.77) {
      const k = ramp(0.77, 0.91, y);
      return [[torso, 1 - k], [head, k]];
    }
    const k = ramp(0.02, 0.38, y);
    return [[pelvis, 1 - k], [torso, k]];
  };
  const skirt = (x, y, z) => {
    const k = 0.94 * ramp(0.34, -0.02, y);
    const left = ramp(-0.13, 0.13, x);
    const ahead = ramp(-0.75, 0.55, z / (Math.hypot(x, z) || 1));
    const low = ramp(-0.1, -0.34, y);
    const out = k > 0.5 ? [[pelvis, 1 - k]] : trunk(x, y).map(([node, w]) => [node, w * (1 - k)]);
    for (const { s, upper, lower, back } of drapes) {
      const share = k * (s > 0 ? left : 1 - left);
      out.push([upper, share * ahead * (1 - low)], [lower, share * ahead * low], [back, share * (1 - ahead)]);
    }
    return out;
  };
  torso.userData.follow = trunk;
  const limbs = arms.map(({ upper, fore, s }) => {
    const yoke = add(torso, 0.25 * s, 0.665, 0.03);
    const bend = add(upper, 0, -BONE.upper, 0);
    const wrist = add(fore, 0, -BONE.fore + 0.012, 0.002);
    const fingers = add(wrist, 0, -0.062, 0.004);
    upper.userData.follow = (x, y) => {
      const d = y + BONE.upper;
      if (d < 0.08) return [[upper, ramp(0, 0.08, d)], [bend, ramp(0.08, 0, d) * ramp(-0.08, 0, d)], [fore, ramp(0, -0.08, d)]];
      const inside = ramp(-0.05, -0.15, x * s);
      const top = ramp(-0.1, 0.03, y);
      return [[torso, inside], [yoke, (1 - inside) * top], [upper, (1 - inside) * (1 - top)]];
    };
    fore.userData.follow = (_x, y) => {
      if (y > -0.1) return [[bend, ramp(-0.08, 0, y)], [fore, ramp(0, -0.08, y)]];
      const hand = ramp(-0.165, -0.195, y);
      const tip = ramp(-0.225, -0.255, y);
      return [[fore, 1 - hand], [wrist, hand * (1 - tip)], [fingers, hand * tip]];
    };
    return { yoke, bend, wrist, fingers, s };
  });
  const shanks = legs.map(({ thigh, shin }) => {
    const knee = add(thigh, 0, -BONE.thigh, 0);
    thigh.userData.follow = (_x, y) => {
      const d = y + BONE.thigh;
      if (d < 0.09) return [[thigh, ramp(0, 0.09, d)], [knee, ramp(0.09, 0, d) * ramp(-0.09, 0, d)], [shin, ramp(0, -0.09, d)]];
      const top = ramp(-0.02, 0.1, y);
      return [[pelvis, top], [thigh, 1 - top]];
    };
    shin.userData.follow = (_x, y) => [[knee, ramp(-0.09, 0, y)], [shin, ramp(0, -0.09, y)]];
    return { knee };
  });
  return { pelvis, drapes, limbs, shanks, skirt };
}

/** A sleeve from inside the trunk to the wrist, hung on the upper arm. `puff`: how full it is at the shoulder. */
export function sleeve(s, colour, { puff = 0, wide = 1, cuff = null, short = false } = {}) {
  const w = wide;
  const rings = [
    { x: -0.13 * s, y: 0.02, z: -0.016, rx: 0.062, rz: 0.066, turn: s * 1.35 },
    { x: -0.06 * s, y: 0.03 + puff * 0.01, z: -0.012, rx: 0.074 * w, rz: 0.08 * w, turn: s * 1.05 },
    { x: -0.008 * s, y: 0.004, z: -0.006, rx: 0.08 * w * (1 + puff * 0.45), rz: 0.084 * w * (1 + puff * 0.45), turn: s * 0.5 },
    { y: -0.07, rx: 0.075 * w * (1 + puff * 0.5), rz: 0.079 * w * (1 + puff * 0.5) },
    { y: -0.14, rx: 0.069 * w, rz: 0.072 * w },
    ...(short ? [{ y: -0.16, rx: 0.06 * w }] : [
      { y: -BONE.upper, z: -0.004, rx: 0.066 * w, rz: 0.069 * w },
      { y: -0.26, z: 0.002, rx: 0.065 * w, rz: 0.067 * w },
      { y: -0.345, rx: 0.058 * w, rz: 0.06 * w },
      { y: -0.366, rx: 0.056 * w, rz: 0.058 * w },
    ]),
  ];
  const parts = [loft(rings, colour, { around: 11, steps: 2, least: 6 })];
  if (cuff) parts.push(loft([{ y: -0.325, rx: 0.06 * w }, { y: -0.335, rx: 0.071 * w }, { y: -0.368, rx: 0.073 * w }, { y: -0.378, rx: 0.06 * w }], cuff, { around: 11, steps: 1, least: 6 }));
  return parts;
}

/** A hand with a thumb, three fingers and a palm, hanging beside the body with its thumb forward. Hung on the forearm. */
export function hand(s, skin, size = 1) {
  const y0 = -BONE.fore + 0.02;
  const k = size;
  const palm = loft([
    { y: y0 + 0.02, rx: 0.032 * k, rz: 0.036 * k }, { y: y0 - 0.012, rx: 0.03 * k, rz: 0.04 * k }, { y: y0 - 0.045, rx: 0.033 * k, rz: 0.056 * k },
    { y: y0 - 0.078, x: -s * 0.003, rx: 0.029 * k, rz: 0.055 * k }, { y: y0 - 0.095, x: -s * 0.006, rx: 0.016 * k, rz: 0.04 * k },
  ], skin, { around: 10, steps: 1, least: 6 });
  const finger = (z, long, lean) => loft([
    { y: y0 - 0.07, z: z * 0.9, rx: 0.02 * k }, { y: y0 - 0.1, x: -s * 0.007, z: z + lean * 0.4, rx: 0.0225 * k },
    { y: y0 - 0.1 - long * 0.7, x: -s * 0.014, z: z + lean * 0.8, rx: 0.0205 * k }, { y: y0 - 0.1 - long, x: -s * 0.018, z: z + lean, rx: 0.008 * k },
  ], skin, { around: 7, steps: 1, least: 5 });
  const thumb = loft([
    { y: y0 - 0.022, z: 0.03, rx: 0.018 * k }, { y: y0 - 0.045, x: -s * 0.008, z: 0.057, rx: 0.0215 * k, tilt: -0.6 }, { y: y0 - 0.076, x: -s * 0.016, z: 0.074, rx: 0.0185 * k, tilt: -0.4 }, { y: y0 - 0.095, x: -s * 0.018, z: 0.078, rx: 0.007 * k },
  ], skin, { around: 7, steps: 1, least: 5 });
  if (sparing()) {
    // From afar three fingers side by side are a mitten.
    return [loft([
      { y: y0 + 0.02, rx: 0.033 * k, rz: 0.037 * k }, { y: y0 - 0.045, rx: 0.033 * k, rz: 0.056 * k }, { y: y0 - 0.1, x: -s * 0.007, rx: 0.026 * k, rz: 0.05 * k }, { y: y0 - 0.14, x: -s * 0.016, rx: 0.012 * k, rz: 0.03 * k },
    ], skin, { around: 10, steps: 1, least: 5 }), thumb];
  }
  return [palm, finger(0.028, 0.038, 0.002), finger(0, 0.046, 0), finger(-0.028, 0.036, -0.004), thumb];
}

/** A leg from inside the trunk to the ankle, with a knee and a calf, hung on the thigh. `loose`: trousers. */
export function leg(colour, { loose = 0 } = {}) {
  const w = 1 + loose;
  return [loft([
    { y: 0.1, rx: 0.07 * w }, { y: 0.02, rx: 0.088 * w, rz: 0.092 * w }, { y: -0.1, z: 0.004, rx: 0.08 * w, rz: 0.084 * w },
    { y: -BONE.thigh, z: 0.008, rx: 0.067 * w, rz: 0.069 * w }, { y: -0.3, z: -0.007, rx: 0.068 * w, rz: 0.072 * w },
    { y: -0.385, rx: loose ? 0.072 * w : 0.05, rz: loose ? 0.074 * w : 0.052 }, { y: -0.42, rx: loose ? 0.07 * w : 0.048 },
  ], colour, { around: 11, steps: 2, least: 6 })];
}

/** A shoe on its sole, with a heel and a round toe, hung on the foot. `high`: a boot. */
export function shoe(colour, { sole = '#3a2a22', high = 0, sock = null } = {}) {
  // Broad and low at the toe, narrow at the heel, and flat below.
  const last = (grow, low, top) => (v, u) => {
    const ahead = (u.z + 1) / 2;
    v.x *= (0.76 + 0.32 * ahead) * grow;
    v.y *= 1.08 - 0.34 * ahead;
    v.y = max(low, min(top, v.y));
  };
  const parts = [
    ball([0, 0.014, 0.052], [0.092, 0.088, 0.165], colour, last(1, -0.036, 1)),
    ball([0, 0.014, 0.052], [0.092, 0.088, 0.17], sole, last(1.06, -0.053, -0.03)),
  ];
  if (high) parts.push(loft([{ y: high, rx: 0.088 }, { y: high - 0.02, rx: 0.094 }, { y: 0.06, rx: 0.076, z: -0.004 }, { y: 0.0, rx: 0.072, z: 0 }], colour, { around: 10, steps: 1, least: 6 }));
  if (sock) parts.push(loft([{ y: 0.075, rx: 0.055 }, { y: 0.085, rx: 0.066 }, { y: 0.1, rx: 0.066 }, { y: 0.112, rx: 0.052 }], sock, { around: 10, steps: 1, least: 6 }));
  return parts;
}

/** The folds of a skirt: `n` of them, deeper to the hem. */
const folds = (n, deep) => (a, k) => 1 + deep * k ** 1.4 * (cos(a * n + PI) + 0.3 * sin(a * 3 + 1));

/**
 * A skirt from the waist to the hem, in folds, closed below by its dark inside.
 * @param {{ top?: number, hem: number, waist: number, wide: number, deep?: number, n?: number, fold?: number, bell?: number }} cut
 */
export function skirtCut({ top = 0.4, hem, waist, wide, deep = 0.86, n = 10, fold = 0.055, bell = 0.5, belly = 0 }) {
  const ring = (k) => ({ z: belly * 0.6, y: top + (hem - top) * k, rx: waist + (wide - waist) * k ** (1 - bell * 0.35), rz: (waist + (wide - waist) * k ** (1 - bell * 0.35)) * (deep + 0.06 * k) });
  const levels = [0, 0.12, 0.3, 0.52, 0.76, 1];
  const rings = levels.map(ring);
  const wave = folds(n, fold);
  return {
    rings,
    wave,
    cloth(colour, { inside = '#5a4a48', around = n * (sparing() ? 3.6 : 4.9) } = {}) {
      const last = ring(1);
      return [
        loft(rings, colour, { around, steps: 1, least: 14, fold: wave }),
        // The edge turns in, so that from below there is cloth and no hole.
        loft([{ ...last, y: hem + 0.004 }, { ...last, y: hem + 0.05, rx: last.rx * 0.72, rz: last.rz * 0.72 }], inside, { around: around * 0.6, steps: 1, least: 8, fold: (a) => wave(a, 1) * 0.99 }),
      ];
    },
    /** Something on the skirt, `off` above the cloth: an apron, a border. */
    over(colour, { from, to, a = 0, b = 1, off = 0.014, thick = 0.012, around = 12, edge }) {
      // Its rows lie on those of the skirt, so that it bends where that does and does not sink into it.
      const rows = [from, ...levels.filter((k) => k > from + 0.04 && k < to - 0.04), to];
      const level = (k) => {
        const i = min(rows.length - 2, Math.floor(k * (rows.length - 1)));
        return rows[i] + (rows[i + 1] - rows[i]) * (k * (rows.length - 1) - i);
      };
      return sheet(rows.map(ring), colour, { from: a - b, to: a + b, off, thick, around, steps: 1, edge: edge && ((k) => edge((level(k) - from) / (to - from))), fold: (x, k) => wave(x, level(k)) });
    },
    at: (a, k, off = 0) => {
      const r = ring(k);
      const w = wave(a, k);
      return [sin(a) * (r.rx * w + off), r.y, cos(a) * (r.rz * w + off)];
    },
  };
}

/** A ribbon round the waist. */
export const sash = (cut, build, colour, y = 0.375) => {
  const [rx, rz] = [Math.max(cut.rings[0].rx, build.waist), Math.max(cut.rings[0].rz, build.waist * build.deep + build.belly * 1.4)];
  return loft([{ y: y + 0.03, rx, rz }, { y: y + 0.022, rx: rx + 0.018, rz: rz + 0.018 }, { y: y - 0.022, rx: rx + 0.026, rz: rz + 0.026 }, { y: y - 0.032, rx: rx + 0.01, rz: rz + 0.01 }], colour, { around: 18, steps: 1, least: 10 });
};
/** A bow: two loops, two ends and a knot, facing forward. */
export const bowShape = ([x, y, z], colour, size = 1) => [
  ...[1, -1].flatMap((s) => [
    ball([x + s * 0.055 * size, y + 0.008 * size, z], [0.055 * size, 0.036 * size, 0.022 * size], colour, (v, u) => { v.y *= 0.5 + 0.5 * (u.x * s + 1) / 2; }, [0, 0, s * 0.3]),
    ball([x + s * 0.03 * size, y - 0.055 * size, z - 0.004], [0.02 * size, 0.055 * size, 0.01 * size], colour, null, [0, 0, s * 0.35]),
  ]),
  ball([x, y, z + 0.01 * size], [0.02 * size, 0.022 * size, 0.018 * size], colour),
];

/** An apron with a bib, a band and a bow behind. */
export function apronCut(cut, build, rings, colour, band = colour) {
  const waistRing = { y: 0.395, rx: max(cut.rings[0].rx, build.waist) + 0.018, rz: max(cut.rings[0].rz, build.waist * build.deep + build.belly * 1.4) + 0.018 };
  return {
    low: [cut.over(colour, { from: 0.02, to: 0.9, b: 0.92, around: 14, edge: (k) => 1 - 0.25 * (k > 0.9 ? (k - 0.9) * 10 : 0) })],
    high: [
      sheet(rings.slice(3, 6), colour, { from: -0.62, to: 0.62, off: 0.006, thick: 0.012, around: 8, steps: 1, edge: (k) => 0.82 + 0.18 * k }),
      loft([{ ...waistRing, y: 0.42, rx: waistRing.rx - 0.008, rz: waistRing.rz - 0.008 }, waistRing, { ...waistRing, y: 0.375 }, { ...waistRing, y: 0.35, rx: waistRing.rx - 0.004, rz: waistRing.rz - 0.004 }], band, { around: 16, steps: 1, least: 10 }),
      ...[1, -1].map((s) => ball([s * 0.07, 0.395, -waistRing.rz - 0.03], [0.07, 0.045, 0.026], band, (v, u) => { v.y *= 0.55 + 0.45 * (u.x * s + 1) / 2; }, [0, 0, s * 0.35])),
      ball([0, 0.39, -waistRing.rz - 0.04], [0.026, 0.026, 0.02], band),
    ],
  };
}

/** A cape from the neck down the back, in folds. Its own middle is the neck. */
export function capeCut(colour, { long = 0.66, wide = 0.37 } = {}) {
  const rings = [
    { y: 0.03, rx: 0.115, rz: 0.11 }, { y: -0.03, rx: 0.2, rz: 0.165 }, { y: -0.1, rx: 0.262, rz: 0.2 }, { y: -long * 0.5, rx: 0.31, rz: 0.25 }, { y: -long * 0.8, rx: wide * 0.97, rz: 0.3 }, { y: -long, rx: wide, rz: 0.325 },
  ];
  return [sheet(rings, colour, { from: PI * 0.52, to: PI * 1.48, thick: 0.02, around: 20, steps: 1, fold: folds(9, 0.05), edge: (k) => 1.24 - 0.24 * ramp(0, 0.3, k) })];
}
