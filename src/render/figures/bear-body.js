/**
 * @file The body of a bear in one piece: a trunk with a humped back, that goes on into the neck and the legs,
 * limbs that bend without a seam, and clothes that lie on the fur and bend with it. The joints are those of
 * bear.js; half-bones halfway each bend keep it round (bear-move.js turns them).
 */

import { Color, Group } from 'three';
import { BEAR } from './bear-legs.js';
import { ramp } from './body.js';
import { loft, sheet } from './loft.js';
import { ball, block, finely, flat, loop, placed, rope, solid } from './shapes.js';

const { sin, cos, sqrt, max, PI } = Math;

/** Fur with little shade of its own, so that no band shows where a limb goes into the body. */
export const fur = (hex) => ({ dark: new Color(hex).multiplyScalar(0.86), light: new Color(hex).lerp(new Color('#ffffff'), 0.08) });

/** The trunk from under the head to between the legs, in the measure of the hips: highest at the hump. */
const TRUNK = [
  { y: 0.65, rx: 0.11, rz: 0.105, z: -0.02 },
  { y: 0.6, rx: 0.195, rz: 0.18, z: -0.035 },
  { y: 0.52, rx: 0.268, rz: 0.255, z: -0.055 },
  { y: 0.43, rx: 0.288, rz: 0.275, z: -0.042 },
  { y: 0.31, rx: 0.305, rz: 0.28, z: -0.008 },
  { y: 0.19, rx: 0.32, rz: 0.282, z: 0 },
  { y: 0.07, rx: 0.303, rz: 0.262, z: 0 },
  { y: -0.04, rx: 0.245, rz: 0.22, z: -0.012 },
  { y: -0.1, rx: 0.13, rz: 0.12, z: -0.018 },
];

/** The trunk at a height, between its rings. */
function at(y) {
  const i = max(1, TRUNK.findIndex((r) => r.y <= y));
  const [hi, lo] = [TRUNK[i - 1], TRUNK[i]];
  const k = max(0, Math.min(1, (hi.y - y) / (hi.y - lo.y)));
  const mix = (key) => hi[key] + (lo[key] - hi[key]) * k;
  return { y, rx: mix('rx'), rz: mix('rz'), z: mix('z') };
}
/** Rings of the trunk from `top` down to `low`, for what is worn on it. */
const between = (top, low, near = 0.025) => [at(top), ...TRUNK.filter((r) => r.y < top - near && r.y > low + near), at(low)];
/** The point at a height and an angle from the middle of the belly, `out` above the fur. */
const on = (y, a, out) => {
  const r = at(y);
  return [sin(a) * (r.rx + out), y, r.z + cos(a) * (r.rz + out)];
};
/** How far the front of the body comes forward at `x` and `y`. */
const front = (y, x = 0) => {
  const r = at(y);
  return r.z + r.rz * sqrt(max(0, 1 - (x / r.rx) ** 2));
};

/** A band of cloth all round. */
const round = (colour, top, low, off = 0.012, thick = 0.008) => sheet(between(top, low, 0.01), colour, { from: -PI, to: PI, off, thick, around: 28, steps: 2 });

/** What it wears, on the trunk. */
function clothes(kind, colour) {
  const list = [];
  const plain = [];
  if (kind === 'waistcoat') {
    // Open in a V to the belly, with a hem and two brass buttons.
    const rings = between(0.53, 0.08);
    const open = (y) => max(0.02, (y - 0.24) * 2.3);
    list.push(sheet(rings, colour, { from: 0, to: PI * 2, off: 0.01, thick: 0.01, around: 30, steps: 2, edge: (k) => 1 - open(rings[0].y + (0.08 - rings[0].y) * k) / PI }));
    list.push(round('#24604f', 0.11, 0.075, 0.014));
    for (const y of [0.16, 0.23]) plain.push(flat([0.055, y, front(y, 0.055) + 0.024], [0.024, 0.024, 0.012], '#ffd24d'));
    // A watch chain from the pocket.
    plain.push(rope([0.3, 0.5, 0.7, 0.9].map((a, i) => on([0.22, 0.175, 0.17, 0.2][i], a, 0.028)), 0.008, '#e3ae3c', 8));
  } else if (kind === 'apron') {
    // Over the front only, with a waist band tied behind and white spots on it.
    list.push(sheet(between(0.34, 0.02), colour, { from: -0.95, to: 0.95, off: 0.018, thick: 0.01, around: 14, steps: 2, edge: (k) => 0.64 + 0.36 * sin(k * PI * 0.75) }));
    list.push(round('#fff6e4', 0.35, 0.312, 0.016));
    for (const [y, a] of [[0.22, -0.32], [0.22, 0.32], [0.15, 0], [0.09, -0.4], [0.09, 0.4]]) plain.push(flat(on(y, a, 0.031), [0.022, 0.022, 0.008], '#fff6e4', [0, a, 0]));
    for (const s of [-1, 1]) list.push(ball([s * 0.035, 0.325, at(0.325).z - at(0.325).rz - 0.03], [0.042, 0.032, 0.022], '#f6c3cd', null, [0, 0, s * 0.5]));
  } else if (kind === 'overalls') {
    // Trousers over the seat, a bib in front and two straps over the shoulders.
    list.push(round(colour, 0.215, -0.065, 0.018));
    list.push(sheet(between(0.37, 0.2), colour, { from: -0.46, to: 0.46, off: 0.022, thick: 0.01, around: 9, steps: 2 }));
    plain.push(block([0, 0.27, front(0.27) + 0.03], [0.1, 0.07, 0.016], '#ffd24d', 0.012, [-0.12, 0, 0]));
    for (const s of [-1, 1]) {
      list.push(rope([on(0.35, s * 0.36, 0.026), on(0.49, s * 0.66, 0.024), on(0.57, s * 1.5, 0.02), on(0.45, s * 2.5, 0.024), on(0.2, s * 2.9, 0.02)], 0.022, colour, 16));
      plain.push(flat(on(0.345, s * 0.34, 0.046), [0.024, 0.024, 0.012], '#ffd24d', [0, s * 0.34, 0]));
    }
  }
  return solid(list, plain);
}

/** The pale of the belly, as an oval that lies on the fur. */
const belly = (colour) => sheet(between(0.45, -0.03), colour, { from: -0.78, to: 0.78, off: 0.002, thick: 0.006, around: 14, steps: 2, edge: (k) => max(0.05, sin(PI * (0.06 + 0.88 * k))) ** 0.6 });

/**
 * Builds the trunk on `torso`, and the half-bone at the waist with which the rump stays round on all four.
 * @param {Group} body @param {Group} torso
 * @param {{ coat: string, muzzle: string, wear: string, cloth: string }} look
 */
export function trunkOf(body, torso, { coat, muzzle, wear, cloth }) {
  const waist = new Group();
  body.add(waist);
  const trunk = new Group();
  torso.add(trunk);
  // Low down it goes only half way with the lean: so on all four the rump stays round, and does not stick out behind.
  trunk.userData.follow = (_x, y) => {
    const high = ramp(-0.06, 0.24, y);
    return [[torso, high], [waist, 1 - high]];
  };
  trunk.add(solid([
    loft(TRUNK, fur(coat), { around: 22, steps: 3, least: 11 }),
    // A short stub of a tail.
    ball([0, 0.09, -0.255], [0.066, 0.066, 0.06], fur(coat), null, null, finely([14, 10])),
  ], [belly(muzzle)]));
  trunk.add(clothes(wear, cloth));
  return { waist, trunk };
}

/** Which of three bones a limb goes with near a bend at `y = 0`: above, halfway, below. */
const bend = (above, half, below, d, wide) => {
  if (d > 0) {
    const k = ramp(0, wide, d);
    return [[above, k], [half, 1 - k]];
  }
  const k = ramp(0, -wide, d);
  return [[half, 1 - k], [below, k]];
};

/**
 * A hind leg in one skin, from inside the trunk to the ankle.
 * @param {Group} body @param {1|-1} s @param {{ coat: string, wear: string, cloth: string }} look
 */
export function legOf(body, s, { coat, wear, cloth }) {
  const thigh = placed(new Group(), BEAR.hipX * s, 0, 0);
  const shin = placed(new Group(), 0, -BEAR.thigh, 0);
  const haunch = placed(new Group(), BEAR.hipX * s, 0, 0);
  const knee = placed(new Group(), 0, -BEAR.thigh, 0);
  body.add(thigh, haunch);
  thigh.add(shin, knee);
  thigh.userData.follow = (_x, y) => {
    if (y < -BEAR.thigh + 0.07) return bend(thigh, knee, shin, y + BEAR.thigh, 0.07);
    const k = ramp(-0.09, 0.07, y) * 2;
    return k < 1 ? [[thigh, 1 - k], [haunch, k]] : [[haunch, 2 - k], [body, k - 1]];
  };
  const rings = [
    { x: -0.035 * s, y: 0.1, rx: 0.085, rz: 0.095 },
    { x: -0.012 * s, y: 0.05, rx: 0.135, rz: 0.145 },
    { y: -0.04, rx: 0.138, rz: 0.146 },
    { y: -0.12, rx: 0.12, rz: 0.126, z: 0.004 },
    { y: -BEAR.thigh, rx: 0.106, rz: 0.11, z: 0.008 },
    { y: -0.26, rx: 0.104, z: 0.002 },
    { y: -0.33, rx: 0.094 },
    { y: -BEAR.thigh - BEAR.shin - 0.01, rx: 0.084 },
    { y: -BEAR.thigh - BEAR.shin - 0.03, rx: 0.045 },
  ];
  const parts = [loft(rings, fur(coat), { around: 13, steps: 2, least: 7 })];
  if (wear === 'overalls') {
    // The overalls have short trouser legs, turned up at the end.
    const out = (r, more) => ({ ...r, rx: r.rx + more, rz: (r.rz ?? r.rx) + more });
    parts.push(loft([...rings.slice(0, 4).map((r) => out(r, 0.012)), { y: -0.14, rx: 0.128, rz: 0.134, z: 0.005 }], cloth, { around: 13, steps: 2, least: 7 }));
    parts.push(loft([{ y: -0.118, rx: 0.132, rz: 0.138 }, { y: -0.13, rx: 0.144, rz: 0.15 }, { y: -0.156, rx: 0.142, rz: 0.148 }, { y: -0.166, rx: 0.115, rz: 0.12 }], '#3b6aa6', { around: 13, steps: 1, least: 7 }));
  }
  thigh.add(solid(parts));
  return { thigh, shin, haunch, knee, s };
}

/**
 * An arm, or front leg, in one skin from inside the trunk to the paw.
 * @param {Group} torso @param {1|-1} s @param {{ coat: string }} look
 */
export function armOf(torso, s, { coat }) {
  const [x, y, z] = BEAR.shoulder;
  const upper = placed(new Group(), x * s, y, z);
  const fore = placed(new Group(), 0, -BEAR.upper, 0);
  const yoke = placed(new Group(), x * s, y, z);
  const elbow = placed(new Group(), 0, -BEAR.upper, 0);
  torso.add(upper, yoke);
  upper.add(fore, elbow);
  upper.userData.follow = (px, py) => {
    if (py < -BEAR.upper + 0.08) return bend(upper, elbow, fore, py + BEAR.upper, 0.08);
    const inside = ramp(-0.03, -0.11, px * s);
    const k = ramp(-0.1, 0.03, py);
    return [[torso, inside], [yoke, (1 - inside) * k], [upper, (1 - inside) * (1 - k)]];
  };
  const end = -BEAR.upper - BEAR.fore;
  upper.add(solid([loft([
    { x: -0.12 * s, y: 0.012, z: -0.012, rx: 0.068, rz: 0.075, turn: s * 1.3 },
    { x: -0.058 * s, y: 0.048, z: -0.008, rx: 0.098, rz: 0.105, turn: s },
    { x: -0.008 * s, y: 0.016, z: -0.004, rx: 0.122, rz: 0.128, turn: s * 0.45 },
    { y: -0.07, rx: 0.11, rz: 0.116 },
    { y: -0.14, rx: 0.098 },
    { y: -BEAR.upper, rx: 0.091 },
    { y: -0.29, rx: 0.092, z: 0.004 },
    { y: -0.36, rx: 0.084 },
    { y: end + 0.005, rx: 0.074 },
    { y: end - 0.022, rx: 0.042 },
  ], fur(coat), { around: 13, steps: 2, least: 7 })]));
  return { upper, fore, yoke, elbow, s };
}

/** A waistcoat goes round the arms: its edge there, so that it reads from the side too. */
export const armholes = (colour) => solid([], [1, -1].map((s) => loop([s * 0.272, 0.425, 0.022], 0.128, 0.012, colour, { rot: [0, PI / 2 + s * 0.12, 0], seg: [5, 24] })));
