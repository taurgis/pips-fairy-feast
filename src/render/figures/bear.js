/**
 * @file A bear of this wood: round and heavy, with a humped back, a pale muzzle, small round ears and big
 * soft paws. At home it stands and sits like the people do; in the wood it walks on all four, as bears do.
 * Here are only the shapes and the joints; how it moves is in bear-move.js. One builder makes all three, and
 * they differ by size, ears and what they wear, so that they are told apart by shape as well as colour.
 */

import { Color, Group } from 'three';
import { bake } from './bake.js';
import { BEAR } from './bear-legs.js';
import { moveBear } from './bear-move.js';
import { ball, block, finely, flat, loop, placed, rope, shadow, solid } from './shapes.js';

const INK = '#1d3b40';
const NOSE = '#3b2a2a';
const PAD = '#8d5a4a';
const CLAW = '#f4e3c6';

/** The middle of the head above its joint, and its size. */
/** Fur with little shade of its own: a limb of two halves would show a band at every joint. */
const fur = (hex) => ({ dark: new Color(hex).multiplyScalar(0.88), light: new Color(hex).lerp(new Color('#ffffff'), 0.07) });

/** One half of a limb, thicker above than below, so that the two halves go over into each other. */
const limb = (long, top, low, colour) => ball([0, -long / 2, 0], [(top + low) / 2, long / 2 + (top + low) * 0.34, (top + low) / 2], fur(colour), (v, u) => {
  const k = 1 + ((top - low) / (top + low)) * u.y;
  v.x *= k;
  v.z *= k;
});

const SKULL = [0, 0.2, 0.0];
const R = [0.3, 0.27, 0.27];
/** How far the face of the skull comes forward at a point of it. */
const face = (x, y) => SKULL[2] + Math.sqrt(Math.max(0, 1 - (x / R[0]) ** 2 - ((y - SKULL[1]) / R[1]) ** 2)) * R[2];
/** How far the front of the body comes forward at a height above the hips. */
const front = (y, x = 0) => {
  const at = (cy, rx, ry, rz) => rz * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2 - (x / rx) ** 2));
  return Math.max(at(0.19, 0.34, 0.31, 0.29), at(0.4, 0.3, 0.25, 0.25));
};

/** A round ear with a pale hollow. */
function ear(s, size, coat, inner) {
  const g = new Group();
  g.add(solid(
    [ball([0, size * 0.55, 0], [size, size, size * 0.52], coat, null, [0, s * 0.25, -0.12 * s])],
    [flat([0, size * 0.55, size * 0.46], [size * 0.58, size * 0.6, size * 0.14], inner, [0, s * 0.25, 0])],
  ));
  return g;
}

/** A paw: a soft round, with pads under it and three little claws. */
function paw(coat, big = 1) {
  return solid(
    [ball([0, -0.015, 0.012], [0.088 * big, 0.074 * big, 0.095 * big], coat)],
    [
      flat([0, -0.082 * big, 0.022], [0.05 * big, 0.014, 0.05 * big], PAD),
      ...[-1, 0, 1].map((i) => flat([i * 0.036 * big, -0.05 * big, 0.1 * big], [0.013, 0.02, 0.016], CLAW, [0.5, 0, 0])),
    ],
  );
}

/** A sole as long as a shoe: bears walk on the whole foot. */
function sole(coat) {
  return solid(
    [ball([0, 0.012, 0.055], [0.104, 0.064, 0.158], coat, (v, u) => {
      if (u.y < -0.3) v.y = -0.02;
    })],
    [
      flat([0, -0.044, 0.02], [0.06, 0.01, 0.07], PAD),
      ...[-1, 0, 1].map((i) => flat([i * 0.045, -0.012, 0.205], [0.016, 0.02, 0.018], CLAW, [0.3, 0, 0])),
    ],
  );
}

/** What it wears, on the body. `kind`: 'waistcoat', 'apron' or 'overalls'. */
function clothes(kind, colour) {
  const list = [];
  const plain = [];
  // How wide the body is at a height.
  const wide = (y) => Math.max(
    0.34 * Math.sqrt(Math.max(0, 1 - ((y - 0.19) / 0.31) ** 2)),
    0.3 * Math.sqrt(Math.max(0, 1 - ((y - 0.4) / 0.25) ** 2)),
  );
  /** The point on the body at a height and an angle from the middle of the belly, `out` above the fur. */
  const on = (y, a, out) => [Math.sin(a) * (wide(y) + out), y, Math.cos(a) * (front(y) + out)];
  // A surface that follows the body, drawn from a ball, so that its edges are clean lines. `from` and `to`
  // are its bottom and top, `open` how wide it gapes in front, in radians either side of the middle.
  const wrap = (tone, from, to, open, out = 0.022, seg = [30, 14]) => ball([0, 0, 0], 1, tone, (v, u) => {
    const y = from + ((to - from) * (u.y + 1)) / 2;
    const flat_ = Math.hypot(u.x, u.z);
    // The ball's seam comes to the front, so that no face spans the opening: its two sides differ in sign.
    let a = flat_ > 1e-4 ? Math.atan2(u.x, u.z) + Math.PI / 2 : 0;
    if (a > Math.PI) a -= Math.PI * 2;
    const gap = open(y);
    if (gap > 0) a = (a < 0 ? -1 : 1) * (gap + (Math.abs(a) / Math.PI) * (Math.PI - gap));
    const lid = Math.max(0, Math.abs(u.y) - 0.9) / 0.1;
    const r = (flat_ > 1e-4 ? 1 : 0) * (1 - lid * 0.55);
    const [x, , z] = on(y, a, out);
    v.set(x * r, y + (u.y > 0.9 ? -lid * 0.02 : lid * 0.02), z * r);
  }, null, seg);
  /** A patch that lies on the belly: `half` says how wide it is at a height, as an angle. */
  const patch = (tone, from, to, half, out) => ball([0, 0, 0], 1, tone, (v, u) => {
    const across = Math.max(-1, Math.min(1, Math.atan2(u.x, u.z) / 1.5));
    const up = Math.asin(Math.max(-1, Math.min(1, u.y))) / Math.PI + 0.5;
    const y = from + (to - from) * up;
    v.set(...on(y, across * half(up), Math.abs(Math.atan2(u.x, u.z)) <= 1.6 ? out : -0.04));
  }, null, [30, 16]);
  if (kind === 'waistcoat') {
    // Open in a V to the belly, with a hem and two brass buttons.
    list.push(wrap(colour, 0.08, 0.53, (y) => (y > 0.26 ? (y - 0.26) * 2.2 : 0), 0.018, [40, 18]));
    list.push(wrap('#24604f', 0.08, 0.105, () => 0, 0.022, [40, 6]));
    // Round the holes for the arms, so that it reads as a waistcoat from the side too.
    for (const s of [-1, 1]) plain.push(loop([s * 0.262, 0.43, 0.015], 0.112, 0.01, '#24604f', { rot: [0, Math.PI / 2, 0], seg: [5, 24] }));
    for (const y of [0.17, 0.25]) plain.push(flat([0.06, y, front(y, 0.06) + 0.026], [0.024, 0.024, 0.012], '#ffd24d'));
    // A watch chain from the pocket.
    plain.push(rope([0.3, 0.5, 0.7, 0.9].map((a, i) => on([0.22, 0.175, 0.17, 0.2][i], a, 0.03)), 0.008, '#e3ae3c', 8));
  } else if (kind === 'apron') {
    // Over the front only, with a waist band tied behind and white spots on it.
    list.push(patch(colour, 0.03, 0.34, (up) => 0.95 - 0.35 * up, 0.026));
    list.push(wrap('#fff6e4', 0.312, 0.345, () => 0, 0.016, [36, 6]));
    for (const [y, a] of [[0.22, -0.32], [0.22, 0.32], [0.15, 0], [0.09, -0.4], [0.09, 0.4]]) plain.push(flat(on(y, a, 0.033), [0.022, 0.022, 0.008], '#fff6e4', [0, a, 0]));
    for (const s of [-1, 1]) list.push(ball([s * 0.035, 0.325, -front(0.33) - 0.02], [0.042, 0.032, 0.022], '#f6c3cd', null, [0, 0, s * 0.5]));
  } else if (kind === 'overalls') {
    // Trousers on the belly, a bib in front and two straps over the shoulders.
    list.push(wrap(colour, -0.05, 0.215, () => 0, 0.018, [32, 12]));
    list.push(patch(colour, 0.18, 0.36, () => 0.42, 0.028));
    plain.push(block([0, 0.265, front(0.265) + 0.032], [0.1, 0.07, 0.016], '#ffd24d', 0.012, [-0.12, 0, 0]));
    for (const s of [-1, 1]) {
      list.push(rope([[s * 0.1, 0.34, front(0.34, 0.1) + 0.022], [s * 0.17, 0.5, 0.17], [s * 0.18, 0.55, -0.05], [s * 0.12, 0.19, -front(0.19, 0.12)]], 0.024, colour, 14));
      plain.push(flat([s * 0.1, 0.335, front(0.335, 0.1) + 0.048], [0.024, 0.024, 0.012], '#ffd24d'));
    }
  }
  return solid(list, plain);
}

/**
 * @typedef {object} BearLook
 * @property {number} scale how large, the middle bear being 1.15
 * @property {string} coat its fur
 * @property {string} muzzle the pale of muzzle, belly and ears
 * @property {'waistcoat'|'apron'|'overalls'} wear what it has on
 * @property {string} cloth the colour of what it wears
 * @property {number} ears how large its ears are
 * @property {number} apart how far apart they stand
 * @property {'bow'|'tuft'|null} [mark] on its head
 * @property {'slow'|'neat'|'quick'} temper how it waits
 */

/** @param {BearLook} look */
export function bear(look) {
  const { scale, coat, muzzle, wear, cloth, ears: size, apart, mark = null, temper } = look;
  const group = new Group();
  const body = new Group();
  group.add(body);
  const legs = [1, -1].map((s) => {
    const thigh = placed(solid([
      limb(BEAR.thigh, 0.14, 0.104, coat),
      // The overalls have short trouser legs, turned up at the end.
      ...(wear === 'overalls'
        ? [ball([0, -0.05, 0], [0.148, 0.135, 0.152], cloth), loop([0, -0.135, 0], 0.115, 0.02, '#3b6aa6', { rot: [Math.PI / 2, 0, 0], seg: [5, 16] })]
        : []),
    ]), BEAR.hipX * s, 0, 0);
    const shin = placed(solid([limb(BEAR.shin, 0.108, 0.094, coat)]), 0, -BEAR.thigh, 0);
    const foot = placed(sole(coat), 0, -BEAR.shin, 0);
    body.add(thigh);
    thigh.add(shin);
    shin.add(foot);
    return { thigh, shin, foot, s };
  });
  const torso = new Group();
  body.add(torso);
  const trunk = new Group();
  torso.add(trunk);
  trunk.add(solid(
    [
      ball([0, 0.19, 0], [0.34, 0.31, 0.29], coat, null, null, finely([28, 18])),
      ball([0, 0.4, 0], [0.3, 0.25, 0.25], coat, null, null, finely([26, 16])),
      // The hump over the shoulders that only a bear has: on all four the highest of its back.
      ball([0, 0.45, -0.11], [0.235, 0.2, 0.215], coat, null, null, finely([22, 15])),
      // A short stub of a tail.
      ball([0, 0.07, -0.27], [0.075, 0.075, 0.07], coat),
    ],
    [flat([0, 0.21, 0.176], [0.21, 0.23, 0.12], muzzle)],
  ));
  trunk.add(clothes(wear, cloth));
  const arms = [1, -1].map((s) => {
    const upper = placed(solid([limb(BEAR.upper, 0.128, 0.094, coat)]), BEAR.shoulder[0] * s, BEAR.shoulder[1], BEAR.shoulder[2]);
    const fore = placed(solid([limb(BEAR.fore, 0.098, 0.084, coat)]), 0, -BEAR.upper, 0);
    const hand = placed(paw(coat, 1), 0, -BEAR.fore, 0);
    const grip = placed(new Group(), 0, -0.04, 0.09);
    hand.add(grip);
    torso.add(upper);
    upper.add(fore);
    fore.add(hand);
    return { upper, fore, paw: hand, hand: grip, s };
  });
  const head = placed(new Group(), ...BEAR.head);
  torso.add(head);
  head.add(solid(
    [
      ball(SKULL, R, coat, null, null, finely([28, 18])),
      // Round cheeks, well into the head.
      ball([0.138, 0.125, 0.035], [0.13, 0.11, 0.135], coat),
      ball([-0.138, 0.125, 0.035], [0.13, 0.11, 0.135], coat),
    ],
    [-1, 1].map((s) => flat([s * 0.2, 0.135, face(0.2, 0.135) - 0.008], [0.05, 0.032, 0.016], '#e98f7c', [0, s * 0.7, 0])),
  ));
  if (mark === 'tuft') head.add(solid([-1, 0, 1].map((i) => ball([i * 0.045, 0.47 - Math.abs(i) * 0.02, 0.06], [0.035, 0.085, 0.04], coat, null, [0.25, 0, -i * 0.45]))));
  if (mark === 'bow') {
    const bow = solid([
      ball([-0.07, 0, 0], [0.085, 0.055, 0.035], cloth, null, [0, 0, 0.45]),
      ball([0.07, 0, 0], [0.085, 0.055, 0.035], cloth, null, [0, 0, -0.45]),
      ball([0, 0, 0.012], 0.036, '#fff6e4'),
    ]);
    placed(bow, 0.14, 0.465, 0.11);
    bow.rotation.set(-0.3, 0.3, -0.25);
    head.add(bow);
  }
  if (wear === 'apron') {
    // A scarf knotted round the neck.
    torso.add(solid([
      loop([0, 0.545, 0.03], 0.2, 0.05, '#6d5bb5', { rot: [Math.PI / 2 - 0.12, 0, 0], seg: [6, 26] }),
      ball([0.05, 0.49, 0.25], [0.04, 0.085, 0.026], '#6d5bb5', null, [0, 0, 0.3]),
      ball([-0.04, 0.485, 0.248], [0.04, 0.075, 0.026], '#6d5bb5', null, [0, 0, -0.35]),
    ]));
  }
  // The muzzle is its own piece, so that it can sniff and wrinkle.
  const snout = placed(new Group(), 0, 0.11, face(0, 0.11) - 0.07);
  snout.add(solid(
    [ball([0, 0, 0.06], [0.145, 0.11, 0.125], muzzle)],
    [
      flat([0, 0.058, 0.172], [0.062, 0.042, 0.035], NOSE),
      flat([0.012, 0.074, 0.198], [0.018, 0.009, 0.008], '#ffffff'),
      rope([[0, 0.035, 0.18], [0, -0.005, 0.185]], 0.006, NOSE, 3),
    ],
  ));
  head.add(snout);
  const ears = [1, -1].map((s) => {
    const e = ear(s, size, coat, muzzle);
    e.position.set(s * apart, 0.36, -0.02);
    head.add(e);
    return e;
  });
  const eyes = [1, -1].map((s) => {
    const x = 0.112 * s;
    const e = placed(solid([], [flat([0, 0, 0], [0.033, 0.043, 0.024], INK, [0, s * 0.36, 0]), flat([0.01, 0.015, 0.022], [0.012, 0.013, 0.008], '#ffffff')]), x, 0.235, face(x, 0.235) - 0.006);
    head.add(e);
    return e;
  });
  const lash = (up) => {
    const g = new Group();
    for (const s of [1, -1]) g.add(solid([], [rope([-0.042, 0, 0.042].map((d, i) => [s * 0.112 + d, (i === 1 ? 0.22 : 0.24) * (up ? -1 : 1) + (up ? 0.47 : 0), face(s * 0.112 + d, 0.235) + 0.012]), 0.011, INK, 6)]));
    head.add(g);
    return g;
  };
  const shut = lash(false);
  const glee = lash(true);
  const brows = [1, -1].map((s) => {
    const b = solid([], [rope([[-0.042, -0.01, 0], [-0.02, 0.008, 0.005], [0, 0.015, 0.006], [0.02, 0.008, 0.003], [0.042, -0.01, -0.004]], 0.01, '#5a3420', 8)]);
    b.position.set(s * 0.115, 0.33, face(0.115, 0.33) + 0.01);
    b.rotation.y = s * 0.4;
    head.add(b);
    return b;
  });
  // Under the muzzle: a mouth that opens, and a smile.
  const mz = face(0, 0.11) - 0.07 + 0.06 + 0.125;
  const mouth = placed(solid([], [flat([0, 0, 0], [0.056, 0.048, 0.02], '#6e2b2b'), flat([0, -0.018, 0.008], [0.032, 0.02, 0.016], '#ff8f86')]), 0, 0.045, mz - 0.038);
  // Two round bows under the nose that go up at the sides.
  const bow_ = [[-0.074, 0.078, -0.05], [-0.064, 0.054, -0.042], [-0.038, 0.038, -0.024], [-0.014, 0.045, -0.015], [0, 0.064, -0.01]];
  const smile = solid([], [rope([...bow_, ...bow_.slice(0, -1).reverse().map(([x, y, z]) => [-x, y, z])].map(([x, y, z]) => [x, y, mz + z]), 0.0085, NOSE, 20)]);
  head.add(mouth, smile);
  const spot = shadow(0.44, 0.4);
  group.add(spot);
  group.scale.setScalar(scale);
  const tree = bake(body);
  group.remove(body);
  group.add(tree.object);
  const b = tree.bone;
  return moveBear({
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
    mouth: b(mouth),
    smile: b(smile),
    arms: arms.map((a) => ({ upper: b(a.upper), fore: b(a.fore), paw: b(a.paw), hand: b(a.hand), s: a.s })),
    legs: legs.map((l) => ({ thigh: b(l.thigh), shin: b(l.shin), foot: b(l.foot), s: l.s })),
    spot,
    height: scale,
    temper,
    /** Where each paw on the ground landed (bear-legs.js). */
    contacts: [],
  });
}

/** The three bears, the large one first. */
export const BEARS = Object.freeze({
  b1: Object.freeze({ scale: 1.52, coat: '#8a5434', muzzle: '#e3b887', wear: 'waistcoat', cloth: '#2f7d68', ears: 0.078, apart: 0.215, temper: 'slow' }),
  b2: Object.freeze({ scale: 1.25, coat: '#a86b40', muzzle: '#f0cc98', wear: 'apron', cloth: '#d9566f', ears: 0.096, apart: 0.19, mark: 'bow', temper: 'neat' }),
  b3: Object.freeze({ scale: 0.82, coat: '#c58a50', muzzle: '#f7dcab', wear: 'overalls', cloth: '#4a82c4', ears: 0.13, apart: 0.2, mark: 'tuft', temper: 'quick' }),
});
