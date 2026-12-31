/**
 * @file A pig of this wood: round, pink, with a snout disc, floppy ears and a curly tail. It stands on its
 * hind legs in its trousers and drops on all four when it is frightened. Here are only the shapes and the
 * joints; how it moves is in pig-move.js. The three little pigs, their mother and the pigs at the window of
 * the brick house are all made of these.
 */

import { Group } from 'three';
import { bake } from './bake.js';
import { PIG } from './pig-legs.js';
import { movePig } from './pig-move.js';
import { ball, block, flat, placed, rod, rope, shadow, solid } from './shapes.js';

export const SKIN = '#f7a9b4';
const SNOUT = '#ef8b9b';
const HOOF = '#9d5460';
const INNER = '#ee8797';
const INK = '#1d3b40';
const BLUSH = '#f0808f';
const BUTTON = '#ffd24d';
/** Mother's head scarf. */
const SCARF = '#8a63b8';

/** The middle of the head above its joint, and its size. */
const SKULL = [0, 0.22, 0.02];
const R = [0.34, 0.31, 0.31];
/** How far the face of the skull comes forward at a point of it. */
const face = (x, y) => SKULL[2] + Math.sqrt(Math.max(0, 1 - (x / R[0]) ** 2 - ((y - SKULL[1]) / R[1]) ** 2)) * R[2];

/** An ear that stands out from the head, with its tip folded forward. */
function ear(s, inner = true) {
  const g = new Group();
  const shape = (v, u) => {
    const up = Math.max(0, u.y);
    v.x *= 1 - up * 0.66;
    v.z += up * up * 0.11;
    v.y -= up * up * 0.03;
  };
  g.add(solid([ball([s * 0.02, 0.1, 0], [0.105, 0.15, 0.05], SKIN, shape, [0.1, 0, -0.45 * s])], inner ? [ball([s * 0.035, 0.095, 0.03], [0.062, 0.095, 0.03], INNER, shape, [0.1, 0, -0.45 * s])] : []));
  return g;
}

/** Two trotter toes at the end of a limb, at `y`. */
const trotter = (y, z) => [-1, 1].map((s) => ball([s * 0.033, y, z], [0.038, 0.036, 0.05], HOOF));

/** The thing that tells a pig by its shape: a straw in the mouth. */
function straw() {
  const g = new Group();
  g.add(solid([
    rope([[0.05, 0.07, face(0.05, 0.07) - 0.02], [0.18, 0.05, face(0.1, 0.07) + 0.05], [0.33, 0.07, face(0.1, 0.07) + 0.04], [0.46, 0.13, face(0.1, 0.07) - 0.02]], 0.011, '#e3ae3c', 10),
    ...[-0.5, 0, 0.5].map((a) => ball([0.475 + Math.cos(a) * 0.02, 0.14 + Math.sin(a) * 0.05, face(0.1, 0.07) - 0.02], [0.045, 0.016, 0.016], '#f7d06a', null, [0, 0, a + 0.4])),
  ]));
  return g;
}

/** A stick, held in the fist. */
function stick() {
  const g = new Group();
  g.add(solid([
    rod([0, 0.11, 0], 0.024, 0.46, '#8d5a35', { top: 0.019 }),
    rod([0.04, 0.22, 0], 0.015, 0.11, '#8d5a35', { rot: [0, 0, -0.8] }),
    ball([0.085, 0.265, 0], [0.032, 0.018, 0.012], '#6fae5a'),
  ]));
  return g;
}

/** A mason's trowel: a wooden grip and a pointed blade of steel. */
function trowel() {
  const g = new Group();
  const blade = (v, u) => {
    v.x *= 1 - Math.max(0, u.y) * 0.9;
  };
  g.add(solid([
    rod([0, 0, 0], 0.028, 0.14, '#8d5a35'),
    rod([0, 0.09, 0], 0.012, 0.06, '#8f98a6'),
    ball([0, 0.2, 0], [0.12, 0.12, 0.02], '#b9c3d1', blade),
  ]));
  return g;
}

const ITEMS = { straw, stick, trowel };

/**
 * @typedef {Object} PigLook
 * @property {number} [scale] how large, the middle pig being about 1
 * @property {string} [trousers] their colour
 * @property {'strap'|'braces'|'bib'} [wear] one strap, two braces, or a bib: each pig can be told by shape
 * @property {keyof typeof ITEMS | null} [item] what it carries, its second mark besides the clothes
 * @property {boolean} [mother] a dress, an apron and a scarf on her head
 * @property {'quick'|'copy'|'steady'|'slow'} [temper] how it waits: each of them in its own way
 * @property {boolean} [face] without legs, arms and tail, for who is seen at a window
 */

/** How wide mother's dress is at a height: close round her torso, and flaring out to the hem. */
function around(y) {
  const at = (r, cy, ry) => r * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2));
  const fits = Math.max(at(0.285, 0.19, 0.29), at(0.24, 0.34, 0.17)) + 0.024;
  return Math.max(fits, 0.31 + (0.19 - y) * 0.34);
}

/**
 * A surface that follows the dress, drawn from a ball, so that its edges are clean lines. `turn` and `out`
 * say for a point of the ball how far round it goes and how far off the dress it lies.
 */
function cloth(colour, low, high, turn, out) {
  return ball([0, 0, 0], 1, colour, (v, u) => {
    const lid = Math.max(0, -u.y - 0.9) / 0.1;
    const y = low + ((high - low) * (u.y + 1)) / 2 + lid * 0.2;
    const flat_ = Math.hypot(u.x, u.z);
    const a = flat_ > 1e-4 ? turn(u.x / flat_, u.z / flat_) : 0;
    const r = flat_ > 1e-4 ? (around(y) + out(u.z / flat_)) * (1 - lid * 0.5) : 0;
    v.set(Math.sin(a) * r, y, Math.cos(a) * r * 0.9);
  }, null, [26, 18]);
}

const dress = () => [
  cloth('#6f9bd1', -0.07, 0.43, (x, z) => Math.atan2(x, z), () => 0),
  cloth('#fff6e4', -0.04, 0.23, (x) => Math.asin(x) * 0.55, (z) => (z > -0.01 ? 0.016 : -0.05)),
];

/** What he wears below the waist and over his shoulders. @param {PigLook} look */
function clothes({ trousers, wear, mother }) {
  if (mother) return dress();
  // Shorts: the lower half of the tummy, a little rounder than he is, with an edge at the waist.
  const cut = (v, u) => {
    if (u.y > 0.12) v.y = 0.12 * 0.27 + (u.y - 0.12) * 0.015;
  };
  const list = [ball([0, 0.17, 0.005], [0.3, 0.27, 0.272], trousers, cut)];
  const strap = (s, x, tilt) => [
    rope([[s * 0.19, 0.2, 0.245], [x, 0.33, 0.228], [x * 0.9, 0.44, 0.13], [x * 0.9 + tilt, 0.46, -0.05], [s * 0.13, 0.2, -0.25]], 0.026, trousers, 12),
    ball([s * 0.19, 0.205, 0.262], 0.032, BUTTON),
  ];
  if (wear === 'strap') list.push(...strap(1, -0.02, -0.08));
  else list.push(...strap(1, 0.14, 0), ...strap(-1, -0.14, 0));
  if (wear === 'bib') list.push(block([0, 0.25, 0.235], [0.27, 0.17, 0.06], trousers, 0.04, [-0.2, 0, 0]), block([0, 0.25, 0.262], [0.11, 0.07, 0.03], '#a8374b', 0.015, [-0.2, 0, 0]));
  return list;
}

/** @param {PigLook} [look] */
export function pig({ scale = 1, trousers = '#e2a43b', wear = 'braces', item = null, mother = false, face: onlyFace = false, temper = 'steady' } = {}) {
  const group = new Group();
  const body = new Group();
  group.add(body);
  const legs = onlyFace ? [] : [1, -1].map((s) => {
    const thigh = placed(solid([ball([0, -PIG.thigh / 2, 0], [0.084, PIG.thigh / 2 + 0.065, 0.086], mother ? SKIN : trousers)]), PIG.hipX * s, 0, 0);
    const shin = placed(solid([ball([0, -PIG.shin / 2 + 0.01, 0], [0.074, PIG.shin / 2 + 0.065, 0.076], SKIN)]), 0, -PIG.thigh, 0);
    const foot = placed(solid([ball([0, -0.004, 0.012], [0.07, 0.04, 0.082], SKIN), ...trotter(-0.016, 0.068)]), 0, -PIG.shin, 0);
    body.add(thigh);
    thigh.add(shin);
    shin.add(foot);
    return { thigh, shin, foot, s };
  });
  const torso = new Group();
  body.add(torso);
  // The belly and what is worn round it: flatter on all four, without bending the head.
  const trunk = new Group();
  torso.add(trunk);
  trunk.add(solid([
    ball([0, 0.19, 0], [0.285, 0.29, 0.255], SKIN),
    ball([0, 0.34, 0.01], [0.24, 0.17, 0.21], SKIN),
  ]));
  if (!onlyFace) trunk.add(solid(clothes({ trousers, wear, mother })));
  const arms = onlyFace ? [] : [1, -1].map((s) => {
    const sleeve = mother ? '#6f9bd1' : SKIN;
    const upper = placed(solid([ball([0, -PIG.upper / 2, 0], [0.07, PIG.upper / 2 + 0.062, 0.072], sleeve)]), PIG.shoulder[0] * s, PIG.shoulder[1], PIG.shoulder[2]);
    const fore = placed(solid([ball([0, -PIG.fore / 2 + 0.01, 0], [0.064, PIG.fore / 2 + 0.058, 0.066], SKIN)]), 0, -PIG.upper, 0);
    const paw = placed(solid(trotter(0, 0.012)), 0, -PIG.fore - 0.012, 0);
    const hand = placed(new Group(), 0, -PIG.fore - 0.03, 0.05);
    torso.add(upper);
    upper.add(fore);
    fore.add(paw, hand);
    return { upper, fore, paw, hand, s };
  });
  // The tail: five little pieces, each turned on the one before, so that it can curl and hang straight.
  const tail = [];
  if (!onlyFace) {
    let on = torso;
    for (let i = 0; i < 6; i += 1) {
      const thick = 0.034 - i * 0.003;
      const piece = solid([ball([0, 0, -0.028], [thick, thick, 0.048], SNOUT)]);
      if (i) piece.position.set(0, 0, -0.052);
      else piece.position.set(0, 0.16, mother ? -0.3 : -0.27);
      on.add(piece);
      on = piece;
      tail.push(piece);
    }
  }
  const head = placed(new Group(), ...PIG.head);
  torso.add(head);
  const inked = [ball(SKULL, R, SKIN), ball([0.14, 0.11, 0.1], [0.17, 0.13, 0.17], SKIN), ball([-0.14, 0.11, 0.1], [0.17, 0.13, 0.17], SKIN)];
  const plain = [-1, 1].map((s) => flat([s * 0.235, 0.15, face(0.235, 0.15) - 0.006], [0.058, 0.037, 0.018], BLUSH, [0, s * 0.7, 0]));
  if (mother) {
    // A kerchief over the back of her head, knotted at the nape with two ends.
    inked.push(
      ball([0, 0.33, -0.07], [R[0] * 0.98, R[1] * 0.9, R[2] * 0.93], SCARF, (v, u) => {
        const edge = 0.1 - u.y * 0.55;
        if (u.z > edge) v.z = R[2] * 0.93 * edge;
        if (u.y < -0.25) v.y = -0.25 * R[1];
      }),
      ball([0, 0.2, -0.36], [0.06, 0.05, 0.05], SCARF),
      ball([0.06, 0.12, -0.36], [0.045, 0.085, 0.025], SCARF, null, [0, 0, 0.55]),
      ball([-0.06, 0.12, -0.36], [0.045, 0.085, 0.025], SCARF, null, [0, 0, -0.55]),
    );
  }
  head.add(solid(inked, plain));
  // The snout is its own piece, so that it can sniff and wiggle.
  const snout = placed(new Group(), 0, 0.155, face(0, 0.155) - 0.035);
  const flatten = (v, u) => {
    if (u.z > 0.35) v.z = 0.07 + (u.z - 0.35) * 0.008;
  };
  snout.add(solid(
    [ball([0, 0, 0.045], [0.135, 0.105, 0.1], SNOUT, flatten)],
    [-1, 1].map((s) => flat([s * 0.048, 0.004, 0.118], [0.022, 0.036, 0.01], '#8c3f4f', [0, 0, s * 0.15])),
  ));
  head.add(snout);
  const ears = [1, -1].map((s) => {
    const e = ear(s);
    e.position.set(s * 0.19, 0.44, 0.02);
    head.add(e);
    return e;
  });
  const eyes = [1, -1].map((s) => {
    const x = 0.135 * s;
    const e = placed(solid([], [flat([0, 0, 0], [0.042, 0.055, 0.028], INK, [0, s * 0.36, 0]), flat([0.013, 0.02, 0.025], [0.015, 0.017, 0.009], '#ffffff')]), x, 0.285, face(x, 0.285) - 0.01);
    head.add(e);
    return e;
  });
  const lash = (up) => {
    const g = new Group();
    for (const s of [1, -1]) {
      g.add(solid([], [rope([-0.05, 0, 0.05].map((d, i) => [s * 0.135 + d, (i === 1 ? 0.265 : 0.29) * (up ? -1 : 1) + (up ? 0.562 : 0), face(s * 0.135 + d, 0.285) + 0.012]), 0.012, INK, 6)]));
    }
    head.add(g);
    return g;
  };
  const shut = lash(false);
  const glee = lash(true);
  const brows = [1, -1].map((s) => {
    const b = solid([], [rope([[-0.045, -0.006, 0], [0, 0.01, 0.006], [0.045, -0.006, -0.004]], 0.011, '#c26272', 5)]);
    b.position.set(s * 0.14, 0.375, face(0.14, 0.375) + 0.01);
    b.rotation.y = s * 0.4;
    head.add(b);
    return b;
  });
  // Under the snout: a mouth that opens, and a smile.
  const mouth = placed(solid([], [flat([0, 0, 0], [0.055, 0.045, 0.02], '#7a2d2d'), flat([0, -0.018, 0.008], [0.032, 0.018, 0.016], '#ff8f86')]), 0, 0.02, face(0, 0.02) + 0.004);
  const smile = solid([], [rope([[-0.09, 0.052, face(0.09, 0.052) + 0.006], [-0.04, 0.02, face(0.04, 0.02) + 0.009], [0.04, 0.02, face(0.04, 0.02) + 0.009], [0.09, 0.052, face(0.09, 0.052) + 0.006]], 0.012, '#8a3b35', 8)]);
  head.add(mouth, smile);
  const items = {};
  if (item === 'straw') {
    items.straw = straw();
    head.add(items.straw);
  } else if (item) {
    items[item] = ITEMS[item]();
    // Held upright in the right trotter, out to the side so that it shows.
    items[item].position.set(-0.04, 0.01, 0.05);
    arms[1]?.hand.add(items[item]);
  }
  const spot = shadow(0.36, 0.34);
  group.add(spot);
  group.scale.setScalar(scale);
  const tree = bake(body);
  group.remove(body);
  group.add(tree.object);
  const b = tree.bone;
  return movePig({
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
    tail: tail.map(b),
    tailAt: mother ? -0.3 : -0.27,
    arms: arms.map((a) => ({ upper: b(a.upper), fore: b(a.fore), paw: b(a.paw), hand: b(a.hand), s: a.s })),
    legs: legs.map((l) => ({ thigh: b(l.thigh), shin: b(l.shin), foot: b(l.foot), s: l.s })),
    items: Object.fromEntries(Object.entries(items).map(([k, v]) => [k, b(v)])),
    spot,
    height: scale,
    temper,
    /** Where each foot of the gallop landed (pig-legs.js). */
    contacts: [],
  });
}

/** The three little pigs, the smallest first. */
export const PIGS = Object.freeze([
  Object.freeze({ scale: 0.8, trousers: '#e2a43b', wear: 'strap', item: 'straw', temper: 'quick' }),
  Object.freeze({ scale: 0.88, trousers: '#3f8f8a', wear: 'braces', item: 'stick', temper: 'copy' }),
  Object.freeze({ scale: 0.96, trousers: '#c9455a', wear: 'bib', item: 'trowel', temper: 'steady' }),
]);

export const motherPig = () => pig({ scale: 1.2, mother: true, temper: 'slow' });
