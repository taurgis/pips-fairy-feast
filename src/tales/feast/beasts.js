/**
 * @file Six mice, six small horses and the king's dog. Each kind of six is one picture: a tree of groups baked
 * into one mesh, so that six cost as much as one. A horse keeps the round ears and the long tail of the mouse.
 */

import { Group } from 'three';
import { bake } from '../../render/figures/bake.js';
import { ball, flat, loop, rope, shadow, solid } from '../../render/figures/shapes.js';
import { herd } from '../../render/stage/herd.js';

const group = (x = 0, y = 0, z = 0, ...parts) => {
  const g = new Group();
  g.position.set(x, y, z);
  if (parts.length) g.add(...parts);
  return g;
};

/** A tail of four pieces, each on the end of the one before. */
function tail(colour, thick, long, at, tip = null) {
  const pieces = [];
  let parent = null;
  for (let i = 0; i < 4; i += 1) {
    const r = thick * (1 - i * 0.17);
    const piece = group(0, i ? 0 : at[1], i ? -long : at[2]);
    piece.add(solid([ball([0, 0, -long / 2], [r, r, long * 0.68], colour)]));
    if (i === 3 && tip) piece.add(solid(tip(-long)));
    if (parent) parent.add(piece);
    pieces.push(piece);
    parent = piece;
  }
  return pieces;
}

/** A leg with a joint in the middle and a foot, hanging from `at`. */
function leg(at, upper, lower, thick, colour, foot) {
  const top = group(...at);
  top.add(solid([ball([0, -upper / 2, 0], [thick, upper * 0.62, thick], colour)]));
  const knee = group(0, -upper, 0);
  knee.add(solid([ball([0, -lower / 2, 0], [thick * 0.8, lower * 0.6, thick * 0.8], colour)]));
  const end = group(0, -lower, 0);
  end.add(solid(foot));
  knee.add(end);
  top.add(knee);
  return { top, knee, end, a: upper, b: lower };
}

const eyes = (x, y, z, r) => [-1, 1].flatMap((s) => [flat([s * x, y, z], [r, r * 1.2, r], '#23282c'), flat([s * x + r * 0.3, y + r * 0.45, z + r * 0.8], [r * 0.34, r * 0.34, r * 0.25], '#ffffff')]);

const MOUSE = { coats: ['#b9b4b4', '#cbc4bf', '#aeaaab', '#d6cbc0', '#bcb6b2', '#c8beb4'], pink: '#f0a8a0' };

/** A mouse: hips at the back, the rest on them, so that it can sit up. */
function mouse(coat) {
  // Grey with a pale tummy, so that a mouse is seen on a floor of brown planks.
  const belly = '#fbf4ea';
  const root = group();
  const hips = group(0, 0.105, -0.07);
  hips.add(solid([ball([0, 0.005, 0.07], [0.082, 0.082, 0.135], coat), ball([0, -0.03, 0.08], [0.062, 0.052, 0.11], belly)]));
  const head = group(0, 0.045, 0.19);
  head.add(solid(
    [ball([0, 0.015, 0.02], [0.067, 0.063, 0.068], coat), ball([0, -0.008, 0.08], [0.036, 0.034, 0.05], coat)],
    [
      flat([0, -0.005, 0.128], [0.018, 0.015, 0.014], MOUSE.pink),
      ...eyes(0.043, 0.037, 0.071, 0.014),
      ...[-1, 1].flatMap((s) => [0, 1].map((i) => rope([[s * 0.022, -0.012 - i * 0.008, 0.105], [s * 0.1, -0.006 - i * 0.03, 0.09]], 0.0025, '#6d625a', 2))),
    ],
  ));
  const ears = [-1, 1].map((s) => {
    const ear = group(s * 0.048, 0.06, 0.005);
    ear.add(solid([ball([s * 0.012, 0.035, 0], [0.043, 0.046, 0.016], coat, null, [0, s * 0.35, 0])], [flat([s * 0.012, 0.035, 0.014], [0.028, 0.031, 0.007], MOUSE.pink, [0, s * 0.35, 0])]));
    head.add(ear);
    return ear;
  });
  hips.add(head);
  const tails = tail(MOUSE.pink, 0.016, 0.065, [0, -0.01, -0.05]);
  hips.add(tails[0]);
  const paw = [ball([0, 0.002, 0.012], [0.019, 0.012, 0.028], MOUSE.pink)];
  const front = [-1, 1].map((s) => leg([s * 0.05, -0.012, 0.135], 0.048, 0.048, 0.022, coat, paw));
  hips.add(...front.map((l) => l.top));
  const hind = [-1, 1].map((s) => leg([s * 0.058, 0.102, -0.07], 0.055, 0.055, 0.028, coat, paw));
  root.add(hips, ...hind.map((l) => l.top));
  return { root, hips, head, ears, tails, legs: [...front, ...hind], hipY: 0.105 };
}

const HORSE = { coats: ['#e9e2d8', '#d9d0c6', '#efe9e0', '#cfc6bd', '#e3dbd0', '#f3eee5'], mane: '#93817a', pink: '#f2b2a8' };

/** A small horse that was a mouse a moment ago. */
function horse(coat, plume) {
  const root = group();
  const hips = group(0, 0.4, -0.16);
  hips.add(solid([
    ball([0, 0.02, 0.16], [0.14, 0.145, 0.24], coat),
    ball([0, 0.03, 0.3], [0.13, 0.14, 0.12], coat),
    ball([0, 0.04, 0.02], [0.135, 0.14, 0.125], coat),
  ]));
  const neck = group(0, 0.08, 0.32);
  neck.add(solid(
    [
      ball([0, 0.08, 0.04], [0.075, 0.14, 0.085], coat, null, [0.55, 0, 0]),
      ...[0, 1, 2, 3].map((i) => ball([0, 0.04 + i * 0.055, -0.045 + i * 0.034], [0.032, 0.05, 0.042], HORSE.mane, null, [0.7, 0, 0])),
    ],
    [loop([0, 0.03, 0.02], 0.088, 0.017, '#f2b52e', { rot: [Math.PI / 2 + 0.55, 0, 0], seg: [5, 16] })],
  ));
  const head = group(0, 0.19, 0.11);
  head.add(solid(
    [ball([0, 0.01, 0.02], [0.082, 0.082, 0.09], coat), ball([0, -0.035, 0.11], [0.058, 0.056, 0.082], coat)],
    [
      ...eyes(0.06, 0.028, 0.072, 0.018),
      ...[-1, 1].map((s) => flat([s * 0.024, -0.028, 0.188], [0.009, 0.012, 0.008], '#7a4d48')),
      flat([0, -0.062, 0.16], [0.032, 0.014, 0.026], HORSE.pink),
    ],
  ));
  const ears = [-1, 1].map((s) => {
    const ear = group(s * 0.052, 0.068, -0.012);
    ear.add(solid([ball([s * 0.016, 0.044, 0], [0.052, 0.056, 0.02], coat, null, [0, s * 0.3, 0])], [flat([s * 0.016, 0.044, 0.018], [0.034, 0.038, 0.008], HORSE.pink, [0, s * 0.3, 0])]));
    head.add(ear);
    return ear;
  });
  const feather = group(0, 0.085, 0.035);
  feather.add(solid([ball([0, 0.06, 0], [0.028, 0.07, 0.028], plume), ball([0, 0.11, -0.02], [0.034, 0.042, 0.036], plume)]));
  head.add(feather);
  neck.add(head);
  hips.add(neck);
  const tails = tail(HORSE.pink, 0.022, 0.1, [0, 0.07, -0.06], (z) => [ball([0, 0, z], [0.036, 0.036, 0.062], HORSE.mane)]);
  hips.add(tails[0]);
  const hoof = [ball([0, 0.006, 0.008], [0.042, 0.032, 0.048], '#5b4a44')];
  const front = [-1, 1].map((s) => leg([s * 0.085, -0.01, 0.31], 0.205, 0.17, 0.045, coat, hoof));
  hips.add(...front.map((l) => l.top));
  const hind = [-1, 1].map((s) => leg([s * 0.09, 0.4, -0.16], 0.205, 0.19, 0.052, coat, hoof));
  root.add(hips, ...hind.map((l) => l.top));
  return { root, hips, neck, head, ears, tails, feather, legs: [...front, ...hind], hipY: 0.4 };
}

/** The king's dog: long and low, with ears that hang. */
function hound() {
  const coat = '#c98a4e';
  const dark = '#8a5632';
  const root = group();
  const hips = group(0, 0.22, -0.18);
  hips.add(solid([ball([0, 0, 0.18], [0.13, 0.13, 0.27], coat), ball([0, -0.05, 0.28], [0.1, 0.09, 0.12], '#f2e3c8')]));
  const neck = group(0, 0.05, 0.36);
  neck.add(solid([ball([0, 0.05, 0.02], [0.082, 0.1, 0.085], coat, null, [0.5, 0, 0])], [loop([0, 0.035, 0.015], 0.085, 0.017, '#b33a3a', { rot: [Math.PI / 2 + 0.5, 0, 0], seg: [5, 16] })]));
  const head = group(0, 0.12, 0.07);
  head.add(solid(
    [ball([0, 0.02, 0.02], [0.1, 0.095, 0.1], coat), ball([0, -0.012, 0.125], [0.058, 0.05, 0.078], '#f2e3c8')],
    [flat([0, 0.006, 0.2], [0.028, 0.022, 0.022], '#2b2421'), ...eyes(0.055, 0.052, 0.103, 0.018)],
  ));
  const ears = [-1, 1].map((s) => {
    const ear = group(s * 0.08, 0.07, 0);
    ear.add(solid([ball([s * 0.035, -0.055, 0], [0.042, 0.095, 0.058], dark, null, [0, 0, s * 0.35])]));
    head.add(ear);
    return ear;
  });
  neck.add(head);
  hips.add(neck);
  const tails = tail(coat, 0.028, 0.065, [0, 0.07, -0.06]);
  hips.add(tails[0]);
  const paw = [ball([0, 0.008, 0.014], [0.046, 0.028, 0.056], '#f2e3c8')];
  const front = [-1, 1].map((s) => leg([s * 0.08, -0.04, 0.33], 0.085, 0.085, 0.046, coat, paw));
  hips.add(...front.map((l) => l.top));
  const hind = [-1, 1].map((s) => leg([s * 0.085, 0.18, -0.16], 0.09, 0.09, 0.052, coat, paw));
  root.add(hips, ...hind.map((l) => l.top));
  return { root, hips, neck, head, ears, tails, legs: [...front, ...hind], hipY: 0.22 };
}

const PLUMES = ['#d6453d', '#e8a32c', '#5c9e46', '#3f8fb8', '#8e5bb0', '#d85f92'];
const KINDS = {
  mouse: { make: (i) => mouse(MOUSE.coats[i]), shade: [0.07, 0.1], size: 1.75 },
  horse: { make: (i) => horse(HORSE.coats[i], PLUMES[i]), shade: [0.13, 0.22], size: 1 },
  dog: { make: () => hound(), shade: [0.13, 0.23], size: 1 },
};

/**
 * `count` of one kind in one drawing, their shadows in another. Each comes back as its bones, for `moves.js`.
 * @param {keyof typeof KINDS} kind @param {number} count @param {import('three').Object3D} scene
 */
export function beasts(kind, count, scene) {
  const { make, shade, size } = KINDS[kind];
  const top = new Group();
  const made = Array.from({ length: count }, (_, i) => make(i));
  top.add(...made.map((one) => one.root));
  const picture = bake(top);
  scene.add(picture.object);
  const shades = made.map(() => {
    // The herd places the group, not the patch in it: its size goes on the group.
    const patch = new Group();
    const disc = shadow(0.5, 0.5);
    disc.scale.set(1, 1, 1);
    disc.position.set(0, 0, 0);
    patch.add(disc);
    patch.scale.set(shade[0] * 2, 1, shade[1] * 1.82);
    return patch;
  });
  const spots = shades.map(() => new Group());
  spots.forEach((spot, i) => {
    spot.add(shades[i]);
    scene.add(spot);
  });
  herd(scene, shades);
  return {
    object: picture.object,
    all: made.map((one, i) => {
      const b = picture.bone;
      const bone = (l) => ({ top: b(l.top), knee: b(l.knee), end: b(l.end), a: l.a, b: l.b, rest: l.top.position.y });
      const root = b(one.root);
      root.scale.setScalar(size);
      return {
        root,
        spot: spots[i],
        size,
        hipY: one.hipY,
        hips: b(one.hips),
        neck: one.neck && b(one.neck),
        head: b(one.head),
        ears: one.ears.map(b),
        tails: one.tails.map(b),
        feather: one.feather && b(one.feather),
        legs: one.legs.map(bone),
      };
    }),
  };
}
