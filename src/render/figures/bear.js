/**
 * @file A bear of this wood: round and heavy, with a humped back, a pale muzzle, small round ears and big
 * soft paws. At home it stands and sits like the people do; in the wood it walks on all four, as bears do.
 * Here are only the shapes and the joints; how it moves is in bear-move.js. One builder makes all three, and
 * they differ by size, ears and what they wear, so that they are told apart by shape as well as colour.
 */

import { Group } from 'three';
import { bake } from './bake.js';
import { armholes, armOf, legOf, trunkOf } from './bear-body.js';
import { BEAR } from './bear-legs.js';
import { moveBear } from './bear-move.js';
import { ball, finely, flat, loop, placed, rope, shadow, solid } from './shapes.js';

const INK = '#1d3b40';
const NOSE = '#3b2a2a';
const PAD = '#8d5a4a';
const CLAW = '#f4e3c6';

/** The middle of the head above its joint, and its size. */
const SKULL = [0, 0.2, 0.0];
const R = [0.3, 0.27, 0.27];
/** How far the face of the skull comes forward at a point of it. */
const face = (x, y) => SKULL[2] + Math.sqrt(Math.max(0, 1 - (x / R[0]) ** 2 - ((y - SKULL[1]) / R[1]) ** 2)) * R[2];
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
    const leg = legOf(body, s, look);
    const foot = placed(sole(coat), 0, -BEAR.shin, 0);
    leg.shin.add(foot);
    return { ...leg, foot };
  });
  const torso = new Group();
  body.add(torso);
  const { waist, trunk } = trunkOf(body, torso, look);
  if (wear === 'waistcoat') torso.add(armholes('#24604f'));
  const arms = [1, -1].map((s) => {
    const arm = armOf(torso, s, look);
    const hand = placed(paw(coat, 1), 0, -BEAR.fore, 0);
    const grip = placed(new Group(), 0, -0.04, 0.09);
    hand.add(grip);
    arm.fore.add(hand);
    return { ...arm, paw: hand, hand: grip };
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
    waist: b(waist),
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
    arms: arms.map((a) => ({ upper: b(a.upper), fore: b(a.fore), paw: b(a.paw), hand: b(a.hand), yoke: b(a.yoke), elbow: b(a.elbow), s: a.s })),
    legs: legs.map((l) => ({ thigh: b(l.thigh), shin: b(l.shin), foot: b(l.foot), haunch: b(l.haunch), knee: b(l.knee), s: l.s })),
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
