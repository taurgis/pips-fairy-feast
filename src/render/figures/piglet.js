/**
 * @file A pig with a body of one piece (docs/research/figures.md): the three little pigs and their mother. Trunk,
 * legs, arms and head are each one skin that bends; the joints are those of pig.js, and pig-move.js moves them.
 * Who stands small in the wood or at the feast is still a pig of pig.js.
 */

import { Color, Group, Quaternion } from 'three';
import { bake } from './bake.js';
import { ramp } from './body.js';
import { dome, loft, sheet } from './loft.js';
import { PIG } from './pig-legs.js';
import { movePig } from './pig-move.js';
import { ear, ITEMS } from './pig.js';
import { frock, kerchief, sleeve } from './piglet-frock.js';
import { ball, flat, laid, placed, rope, shadow, solid } from './shapes.js';

const { sin, cos, abs, exp, max, min, PI } = Math;
const SKIN = { dark: new Color('#f09aa8'), light: new Color('#ffc6c9') };
const SNOUT = '#ef8b9b';
const HOOF = '#9d5460';
const INK = '#1d3b40';
const LINE = '#6e2f3a';
const BUTTON = '#ffd24d';
const BROW = 0.415;
/** The middle of the head above its joint, and its size. */
const SKULL = [0, 0.22, 0.02];
const R = [0.34, 0.31, 0.31];
/** How far the face of the skull comes forward at a point of it. */
const face = (x, y) => SKULL[2] + Math.sqrt(max(0, 1 - (x / R[0]) ** 2 - ((y - SKULL[1]) / R[1]) ** 2)) * R[2];
const bump = (v, top, wide) => exp(-(((v - top) / wide) ** 2));

/** A pear: narrow shoulders, and a tummy that hangs forward. */
const TRUNK = [
  { y: 0.52, rx: 0.1 }, { y: 0.475, z: 0.005, rx: 0.17, rz: 0.15 }, { y: 0.4, z: 0.004, rx: 0.222, rz: 0.19 }, { y: 0.29, z: 0.012, rx: 0.258, rz: 0.232 },
  { y: 0.16, z: 0.026, rx: 0.284, rz: 0.266 }, { y: 0.04, z: 0.018, rx: 0.268, rz: 0.245 }, { y: -0.05, z: 0, rx: 0.19, rz: 0.18 }, { y: -0.09, rx: 0.08 },
];
/** The trunk at a height, `off` wider. */
function at(y, off) {
  const i = max(1, TRUNK.findIndex((r) => r.y <= y));
  const [a, b] = [TRUNK[i - 1], TRUNK[i]];
  const k = (a.y - y) / (a.y - b.y);
  const mix = (n) => (a[n] ?? 0) + ((b[n] ?? 0) - (a[n] ?? 0)) * k;
  return { y, z: mix('z'), rx: mix('rx') + off, rz: (a.rz ?? a.rx) + ((b.rz ?? b.rx) - (a.rz ?? a.rx)) * k + off };
}

/** What he wears below the waist and over his shoulders. */
function clothes(trousers, wear) {
  const list = [loft([at(0.215, 0), at(0.21, 0.014), at(0.17, 0.016), at(0.1, 0.014), at(0.02, 0.014), at(-0.04, 0.012), { y: -0.085, rx: 0.12 }], trousers, { around: 22, steps: 1, least: 12 })];
  const strap = (a, b) => [
    sheet([at(0.505, 0), at(0.44, 0), at(0.34, 0), at(0.26, 0), at(0.19, 0.012)], trousers, { from: a - 0.13, to: a + 0.13, off: 0.004, thick: 0.014, around: 5, steps: 1 }),
    sheet([at(0.505, 0), at(0.44, 0), at(0.34, 0), at(0.26, 0), at(0.19, 0.012)], trousers, { from: PI + b - 0.11, to: PI + b + 0.11, off: 0.004, thick: 0.014, around: 5, steps: 1 }),
    ball([sin(a) * (at(0.2, 0.034).rx), 0.2, at(0.2, 0).z + cos(a) * at(0.2, 0.034).rz], 0.03, BUTTON),
  ];
  if (wear === 'strap') list.push(...strap(0.7, -0.6));
  else list.push(...strap(0.62, 0.45), ...strap(-0.62, -0.45));
  if (wear === 'bib') list.push(
    sheet([at(0.36, 0), at(0.28, 0), at(0.2, 0.01)], trousers, { from: -0.6, to: 0.6, off: 0.014, thick: 0.014, around: 9, steps: 1 }),
    sheet([at(0.3, 0), at(0.23, 0)], '#a8374b', { from: -0.24, to: 0.24, off: 0.03, thick: 0.012, around: 5, steps: 1 }),
  );
  return list;
}

/** A trotter: a cuff of skin, two toes side by side, and a small one behind. */
const trotter = (y, z, size = 1) => [
  ...[-1, 1].map((s) => ball([s * 0.034 * size, y, z], [0.039 * size, 0.042 * size, 0.056 * size], HOOF, (v, u) => {
    // Flat below and pointed in front.
    v.y = max(v.y, -0.03 * size);
    v.x *= 1 - 0.25 * max(0, u.z);
  })),
];

/** Mother is older: her eyes are smaller, with lashes, and her brows lighter. */
const OLDER = 0.84;

/** @param {import('./pig.js').PigLook} [look] */
export function piglet({ scale = 1, trousers = '#e2a43b', wear = 'braces', item = null, mother = false, temper = 'steady' } = {}) {
  const group = new Group();
  const body = new Group();
  group.add(body);
  const torso = new Group();
  const trunk = new Group();
  body.add(torso);
  torso.add(trunk);
  const legs = [1, -1].map((s) => {
    const thigh = placed(new Group(), PIG.hipX * s, 0, 0);
    const knee = placed(new Group(), 0, -PIG.thigh, 0);
    const shin = placed(new Group(), 0, -PIG.thigh, 0);
    const foot = placed(new Group(), 0, -PIG.shin, 0);
    body.add(thigh);
    thigh.add(knee, shin);
    shin.add(foot);
    thigh.userData.follow = (_x, y) => {
      const d = y + PIG.thigh;
      if (d < 0.05) return [[thigh, ramp(0, 0.05, d)], [knee, ramp(0.05, 0, d) * ramp(-0.05, 0, d)], [shin, ramp(0, -0.05, d)]];
      const top = ramp(-0.05, 0.05, y);
      return [[trunk, top], [thigh, 1 - top]];
    };
    const leg = [loft([{ y: 0.05, rx: 0.07 }, { y: -0.02, rx: 0.088 }, { y: -0.1, rx: 0.08 }, { y: -0.14, z: 0.004, rx: 0.07 }, { y: -0.19, z: -0.006, rx: 0.07, rz: 0.073 }, { y: -0.235, rx: 0.058 }, { y: -0.258, rx: 0.056 }], SKIN, { around: 12, steps: 2, least: 7 })];
    if (!mother) leg.push(loft([{ y: 0.07, x: -0.01 * s, rx: 0.1 }, { y: 0.0, rx: 0.122, rz: 0.13 }, { y: -0.075, rx: 0.115, rz: 0.12 }, { y: -0.1, rx: 0.116, rz: 0.12 }, { y: -0.108, rx: 0.1 }, { y: -0.09, rx: 0.07 }], trousers, { around: 14, steps: 1, least: 8 }));
    thigh.add(solid(leg));
    foot.add(solid([ball([0, 0.0, 0.006], [0.06, 0.036, 0.066], SKIN)]), laid(trotter(-0.014, 0.05)));
    return { thigh, shin, foot, knee, s };
  });
  const [pants, ...straps] = mother ? [] : clothes(trousers, wear);
  const skinned = loft(TRUNK, SKIN, { around: 20, steps: 2, least: 10 });
  trunk.add(solid(pants ? [skinned, pants] : [skinned]));
  const hem = mother ? frock(trunk, at) : null;
  if (!mother) trunk.add(laid(straps));
  const arms = [1, -1].map((s) => {
    const upper = placed(new Group(), PIG.shoulder[0] * s, PIG.shoulder[1], PIG.shoulder[2]);
    const yoke = placed(new Group(), PIG.shoulder[0] * s, PIG.shoulder[1], PIG.shoulder[2]);
    const elbow = placed(new Group(), 0, -PIG.upper, 0);
    const fore = placed(new Group(), 0, -PIG.upper, 0);
    const paw = placed(laid(trotter(0, 0.006, 0.94)), 0, -PIG.fore - 0.012, 0);
    const hand = placed(new Group(), 0, -PIG.fore - 0.03, 0.05);
    torso.add(yoke, upper);
    upper.add(elbow, fore);
    fore.add(paw, hand);
    upper.userData.follow = (x, y) => {
      const d = y + PIG.upper;
      if (d < 0.05) return [[upper, ramp(0, 0.05, d)], [elbow, ramp(0.05, 0, d) * ramp(-0.05, 0, d)], [fore, ramp(0, -0.05, d)]];
      const inside = ramp(-0.03, -0.12, x * s);
      const top = ramp(-0.07, 0.02, y);
      return [[trunk, inside], [yoke, (1 - inside) * top], [upper, (1 - inside) * (1 - top)]];
    };
    upper.add(solid([loft([
      { x: -0.11 * s, y: 0.035, z: -0.02, rx: 0.055, rz: 0.066, turn: s * 1.3 }, { x: -0.045 * s, y: 0.03, z: -0.012, rx: 0.07, rz: 0.076, turn: s * 0.95 }, { x: -0.004 * s, y: -0.01, rx: 0.074, rz: 0.077, turn: s * 0.35 },
      { y: -0.075, rx: 0.068, rz: 0.07 }, { y: -0.14, rx: 0.061, rz: 0.063 }, { y: -0.2, rx: 0.06, rz: 0.062 }, { y: -0.255, rx: 0.05 }, { y: -0.27, rx: 0.046 },
    ], SKIN, { around: 11, steps: 2, least: 7 }), ...(mother ? sleeve(s) : [])]));
    return { upper, fore, paw, hand, yoke, elbow, s };
  });
  // The tail: little pieces, each turned on the one before, so that it can curl and hang straight.
  const tail = [];
  // Her frock stands further out than a tummy does.
  const tailAt = mother ? -0.285 : -0.245;
  let on = torso;
  for (let i = 0; i < 6; i += 1) {
    const thick = 0.034 - i * 0.0035;
    const piece = placed(solid([ball([0, 0, -0.028], [thick, thick, 0.048], SNOUT)]), 0, i ? 0 : 0.16, i ? -0.052 : tailAt);
    on.add(piece);
    on = piece;
    tail.push(piece);
  }
  const head = placed(new Group(), ...PIG.head);
  torso.add(head);
  // One head: full cheeks below, and the snout grows out of it.
  const grow = (ux, uy) => 1 + 0.05 * bump(uy, -0.3, 0.4) + 0.3 * bump(Math.hypot(ux / 0.42, (uy + 0.22) / 0.34), 0, 0.72);
  const skull = ball(SKULL, R, SKIN, (v, u) => {
    v.x *= 1 + 0.085 * bump(u.y, -0.38, 0.42);
    if (u.z > 0) v.z *= grow(u.x, u.y);
  }, null, [28, 20]);
  const skin = (x, y) => SKULL[2] + (face(x, y) - SKULL[2]) * grow(x / R[0], (y - SKULL[1]) / R[1]);
  head.add(solid([skull], [-1, 1].map((s) => dome([s * 0.25, 0.135, skin(0.24, 0.13) - 0.004], [0.062, 0.042, 0.02], '#f0808f', { corners: 14, yaw: s * 0.85, pitch: 0.15 }))));
  if (mother) head.add(solid(kerchief(SKULL, R)));
  // The end of the snout is its own piece, so that it can sniff and wiggle.
  const snout = placed(new Group(), 0, 0.155, skin(0, 0.155) - 0.085);
  const plate = { dark: new Color('#e37b8d'), light: new Color('#f9a3ae') };
  snout.add(solid(
    [loft([{ y: 0.13, rx: 0.06, rz: 0.05 }, { y: 0.125, rx: 0.108, rz: 0.083 }, { y: 0.105, rx: 0.128, rz: 0.1 }, { y: 0.05, rx: 0.124, rz: 0.097 }, { y: 0.0, rx: 0.138, rz: 0.108 }], plate, { around: 20, steps: 1, least: 12 }).rotateX(PI / 2)],
    [-1, 1].map((s) => dome([s * 0.046, 0.004, 0.127], [0.023, 0.039, 0.008], '#8c3f4f', { corners: 10 })),
  ));
  head.add(snout);
  const ears = [1, -1].map((s) => {
    const e = ear(s);
    e.position.set(s * 0.19, 0.44, 0.02);
    head.add(e);
    return e;
  });
  const size = mother ? OLDER : 1;
  const [wx, wy] = [0.066 * size, 0.083 * size];
  const eyes = [1, -1].map((s) => {
    const x = 0.135 * s;
    const yaw = s * 0.56;
    const lid = Array.from({ length: 7 }, (_, i) => {
      const a = PI * (0.97 - (0.94 * i) / 6);
      return [cos(a) * wx * 1.04 * cos(yaw), sin(a) * wy * 1.02, -cos(a) * wx * 1.04 * sin(yaw) + 0.01];
    });
    const e = placed(solid([], [
      dome([0, 0, -0.01], [wx, wy, 0.026], '#fffaf0', { corners: 15, yaw, row: true }),
      dome([-s * 0.003, -0.003, 0.014], [wx * 0.86, wy * 0.88, 0.013], (_x, y, _z, _a, _b, _c, out) => out.set(INK).lerp(new Color('#7a4a2c'), max(0, min(1, 0.42 - ((y + 0.003) / wy) * 0.95))), { corners: 13, yaw, row: true }),
      dome([-s * 0.003, 0, 0.0225], [wx * 0.44, wy * 0.45, 0.007], '#10262b', { corners: 9, yaw }),
      dome([-0.014, wy * 0.32, 0.029], [wx * 0.23, wy * 0.22, 0.005], '#ffffff', { corners: 8, yaw }),
      rope(lid, (t) => 0.005 + 0.004 * sin(PI * t), LINE, 8),
      ...(mother ? [0.62, 0.84].map((k) => {
        const from = lid[Math.round(s > 0 ? (1 - k) * 6 : k * 6)];
        return rope([from, [from[0] + s * 0.022, from[1] + 0.012 + (k < 0.7 ? 0.01 : 0), from[2] - 0.006]], (t) => 0.006 * (1 - t) + 0.002, LINE, 3);
      }) : []),
    ]), x, 0.305, skin(x, 0.305) - 0.004);
    head.add(e);
    return e;
  });
  const lash = (up) => {
    const g = new Group();
    for (const s of [1, -1]) {
      g.add(solid([], [rope([-0.05, 0, 0.05].map((d, i) => [s * 0.135 + d, (i === 1 ? 0.265 : 0.29) * (up ? -1 : 1) + (up ? 0.562 : 0), skin(s * 0.135 + d, 0.285) + 0.02]), 0.012, INK, 6)]));
    }
    head.add(g);
    return g;
  };
  const shut = lash(false);
  const glee = lash(true);
  const brows = [1, -1].map((s) => {
    const b = solid([], [rope([[-0.045, -0.006, 0], [0, 0.01, 0.006], [0.045, -0.006, -0.004]], mother ? 0.008 : 0.011, mother ? '#cf7c89' : '#c26272', 5)]);
    b.position.set(s * 0.145, BROW, face(0.145, BROW) + 0.012);
    b.rotation.y = s * 0.56;
    head.add(b);
    return b;
  });
  // Under the snout: a mouth that opens, and a smile.
  const mouth = placed(solid([], [flat([0, 0, 0], [0.055, 0.045, 0.02], '#7a2d2d'), flat([0, -0.018, 0.008], [0.032, 0.018, 0.016], '#ff8f86')]), 0, 0.02, skin(0, 0.02) + 0.004);
  const smile = solid([], [rope([[-0.09, 0.052, skin(0.09, 0.052) + 0.006], [-0.04, 0.02, skin(0.04, 0.02) + 0.009], [0.04, 0.02, skin(0.04, 0.02) + 0.009], [0.09, 0.052, skin(0.09, 0.052) + 0.006]], 0.012, '#8a3b35', 8)]);
  head.add(mouth, smile);
  const items = {};
  if (item === 'straw') {
    items.straw = ITEMS.straw();
    head.add(items.straw);
  } else if (item) {
    items[item] = ITEMS[item]();
    // Held upright in the right trotter, out to the side so that it shows.
    items[item].position.set(-0.04, 0.01, 0.05);
    arms[1].hand.add(items[item]);
  }
  const spot = shadow(0.36, 0.34);
  group.add(spot);
  group.scale.setScalar(scale);
  const tree = bake(body);
  group.remove(body);
  group.add(tree.object);
  const b = tree.bone;
  const self = movePig({
    group,
    body: b(body),
    torso: b(torso),
    trunk: b(trunk),
    head: b(head),
    snout: b(snout),
    ears: ears.map(b),
    eyes: eyes.map(b),
    shut: b(shut),
    glee: b(glee),
    brows: brows.map(b),
    browY: BROW,
    mouth: b(mouth),
    smile: b(smile),
    tail: tail.map(b),
    tailAt,
    arms: arms.map((a) => ({ upper: b(a.upper), fore: b(a.fore), paw: b(a.paw), hand: b(a.hand), s: a.s })),
    legs: legs.map((l) => ({ thigh: b(l.thigh), shin: b(l.shin), foot: b(l.foot), s: l.s })),
    items: Object.fromEntries(Object.entries(items).map(([k, v]) => [k, b(v)])),
    spot,
    height: scale,
    temper,
    /** Where each foot of the run landed (pig-legs.js). */
    contacts: [],
  });
  // What is halfway a joint turns half as far, after the joints have.
  const half = new Quaternion();
  const limbs = arms.map((a) => ({ yoke: b(a.yoke), elbow: b(a.elbow) }));
  const knees = legs.map((l) => b(l.knee));
  const swing = hem && b(hem);
  let [tipped, leant] = [0, 0];
  const update = self.update;
  self.update = (dt) => {
    update(dt);
    self.arms.forEach(({ upper, fore }, i) => {
      limbs[i].yoke.quaternion.copy(half.identity()).slerp(upper.quaternion, 0.5);
      limbs[i].elbow.quaternion.copy(half.identity()).slerp(fore.quaternion, 0.5);
      limbs[i].elbow.scale.setScalar(1 + 0.1 * min(2, abs(fore.rotation.x)));
    });
    self.legs.forEach(({ shin }, i) => {
      knees[i].position.copy(shin.position);
      knees[i].quaternion.copy(half.identity()).slerp(shin.quaternion, 0.5);
      knees[i].scale.setScalar(1 + 0.1 * min(2, abs(shin.rotation.x)));
    });
    if (!swing) return;
    // The frock hangs: it follows her waddle late and does not lean as far as she does.
    const late = dt > 0 ? min(1, dt * 7) : 1;
    tipped += (self.torso.rotation.z - tipped) * late;
    leant += (self.torso.rotation.x - leant) * late;
    swing.rotation.set(-leant * 0.7, 0, -tipped * 1.6 + self.torso.rotation.z * 0.3);
  };
  self.update(0);
  return self;
}
