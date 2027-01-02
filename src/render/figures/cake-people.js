/**
 * @file The people of the house of cake, each with a body of one piece (docs/research/figures.md): Hans, Gretel
 * and their father; the old woman is in `cake-witch.js`. Pouches, patches and full cheeks are hung on before
 * the figure is baked, each on the part it moves with.
 */

import { Color } from 'three';
import { beard, on } from './face.js';
import { dome, loft, sheet, strand } from './loft.js';
import { person } from './person.js';
import { ball, solid, sparing, swell } from './shapes.js';
import { knitted, stitched } from './wear.js';

export { witch, witchShoe } from './cake-witch.js';

const { sin, cos, hypot, PI } = Math;
const SKIN = '#ffdcbf';

/** Lights a shape as the face is lit (`face.js`): as if it looked up a little. */
function lit(group) {
  group.traverse((mesh) => {
    const normal = mesh.geometry?.attributes.normal;
    if (!normal) return;
    for (let i = 0; i < normal.count; i += 1) {
      const y = normal.getY(i) + 0.7;
      const long = hypot(normal.getX(i), y, normal.getZ(i)) || 1;
      normal.setXYZ(i, normal.getX(i) / long, y / long, normal.getZ(i) / long);
    }
  });
  return group;
}

/**
 * Cheeks as round as apples, for who has a mouth full; they show only then. They swell out of the face
 * itself, painted as the face is, with no line and no seam.
 */
function fullCheeks(head) {
  const dark = new Color(SKIN).lerp(new Color('#ffdcbc'), 0.7);
  const light = new Color(SKIN).lerp(new Color('#ffffff'), 0.22);
  const paint = (x, y, z, nx, ny, nz, out) => out.copy(dark).lerp(light, Math.min(1, Math.max(0, 0.55 * ((y + 0.02) / 0.76) + 0.45 * (ny * 0.5 + 0.5))));
  const face = { c: [0, 0.36, 0], r: [0.408, 0.38, 0.368] };
  const cheeks = lit(solid([], [1, -1].map((s) => swell(face, [s * 0.25, -0.15, 0.25], 0.64, (k) => 0.975 + 0.18 * (1 - k * k) ** 1.4, paint))));
  cheeks.add(solid([], [1, -1].map((s) => dome([s * 0.283, 0.207, 0.297], [0.06, 0.038, 0.016], '#f7a393', { corners: 10, yaw: s * 0.75, pitch: 0.3 }))));
  head.add(cheeks);
  return cheeks;
}

/** Locks over the back of his head, down into the neck, with ends of unlike length. */
function backHair(hair) {
  const darker = `#${new Color(hair).multiplyScalar(0.68).getHexString()}`;
  const locks = [
    [-0.8, -0.18, 0.08], [-0.47, -0.46, 0.09], [-0.14, -0.3, 0.1], [0.2, -0.52, 0.09], [0.52, -0.26, 0.095], [0.85, -0.38, 0.075],
  ];
  return (sparing() ? locks.filter((_, i) => i % 2 === 0) : locks).map(([a, low, wide], i) => strand(
    [on(PI + a * 0.25, 1.2, 0.03), on(PI + a * 0.75, 0.46, 0.1), on(PI + a * 1.2, low, 0.075)],
    wide, i % 2 ? hair : darker, { flat: 0.4, steps: 5, sides: sparing() ? 4 : 6, tip: 0.08 },
  ));
}

/** The ends of her hair in her neck, under the kerchief. */
function napeHair(hair) {
  const darker = `#${new Color(hair).multiplyScalar(0.68).getHexString()}`;
  const locks = [[-0.95, -0.72, 0.1], [-0.48, -0.98, 0.115], [0, -0.9, 0.125], [0.48, -1, 0.115], [0.95, -0.7, 0.1]];
  return locks.map(([a, low, wide], i) => strand(
    [on(PI + a * 0.55, 0.05, 0.02), on(PI + a * 0.9, -0.45, 0.06), on(PI + a * 1.05, low, 0.045)],
    wide, i % 2 ? hair : darker, { flat: 0.45, steps: sparing() ? 3 : 4, sides: sparing() ? 4 : 5, tip: 0.1 },
  ));
}

/** A small bag at the belt with a flap, which the pearls will fill to bursting. */
const pouch = (cloth, flap) => solid([
  ball([0, 0, 0], [0.062, 0.066, 0.038], cloth, (v, u) => { v.x *= 1 - 0.18 * Math.max(0, u.y); }),
  loft([{ y: 0.07, rx: 0.044, rz: 0.028 }, { y: 0.058, rx: 0.056, rz: 0.038 }, { y: 0.03, rx: 0.06, rz: 0.042 }, { y: 0.024, rx: 0.05, rz: 0.035 }], flap, { around: 10, steps: 1, least: 6 }),
]);

export function hans() {
  const hair = '#b5652f';
  const coat = '#4f8a55';
  return person({
    height: 0.98,
    dress: coat,
    short: true,
    socks: '#7b6248',
    shoes: '#5a3a2a',
    hair,
    build: 'child',
    style: 'tousled',
    collar: '#f6ead2',
    belt: '#8a5a32',
    cuff: '#3c6b41',
    // A little under the others' size: two children side by side must not knock heads.
    headSize: 0.96,
    face: { iris: '#4b7a3a', jaw: 0.03 },
    manner: { quick: 1.1, stride: 0.62, out: 0.08 },
    wear: sparing() ? { trim: backHair(hair) } : { head: backHair(hair) },
    also: ({ head, torso, legs, fall, pelvis }) => {
      const [left, right] = [-1, 1].map((s) => {
        const bag = pouch('#3c6b41', '#335c38');
        const [x, y, z] = fall.at(s * 0.74, 0.34, 0.028);
        bag.position.set(x, y, z);
        bag.rotation.y = s * 0.74;
        torso.add(bag);
        return bag;
      });
      legs[0].thigh.add(stitched([0, -0.25, 0.082], 0.085, '#b9825a'));
      return { cheeks: fullCheeks(head), pocketLeft: left, pocketRight: right, hips: pelvis };
    },
  });
}

const KERCHIEF = { colour: '#379c94', edge: '#226a64', dot: '#fdf3e0' };
/** How much wider than her head the kerchief is, and how far it is open round her face. */
const [OVER, OPEN, LOOK] = [1.12, 1.48, -0.55];

/** It is full behind, where her hair is gathered under it. `z` is how far to the front a direction points. */
const full = (z) => 1 + 0.085 * Math.max(0, Math.min(1, (0.15 - z) / 0.45));

/** Behind it ends above her neck, so that her hair shows under it: a direction from the middle of her head, kept above that. */
function kept(x, y, z) {
  const low = -1.5 + 1.5 * Math.max(0, Math.min(1, -z / 0.45));
  if (y >= sin(low)) return [x, y, z];
  const out = cos(low) / (hypot(x, z) || 1);
  return [x * out, sin(low), z * out];
}

/** A point on the kerchief, `a` round it from the front and `e` up. */
const onCloth = (a, e, more = 1) => {
  const k = 0.4 * OVER * more * full(cos(a) * cos(e));
  return [sin(a) * cos(e) * k, 0.36 + sin(e) * k * 0.95, cos(a) * cos(e) * k * (cos(a) < 0 ? 0.97 : 0.92)];
};

/** The kerchief as a ring at the height `e`, for what hangs from it. */
const ring = (e, more) => {
  const [, y, z] = onCloth(PI, e, more);
  const across = onCloth(PI / 2, e, more)[0];
  return { y, rx: across, rz: -z };
};

/** A headscarf tied under her chin: the cloth over her head, its point in the neck, and its knot. */
function kerchief() {
  const { colour, edge } = KERCHIEF;
  const rows = 11;
  const cloth = ball([0, 0.36, 0], [1, 1, 1], colour, (v, u) => {
    const row = (Math.acos(Math.max(-1, Math.min(1, u.y))) / PI) * rows;
    const level = hypot(u.x, u.z) || 1;
    // The first rows turn the edge in, as a hem does; the rest go from the face to the back.
    const from = row < 2.01 ? OPEN : OPEN + ((row - 2) / (rows - 2)) * (PI - OPEN);
    const size = row < 0.5 ? 0.88 : row < 1.5 ? 0.96 : 1;
    const [x, y, z] = [(sin(from) * u.x) / level, (sin(from) * -u.z) / level, cos(from)];
    const up = y * cos(LOOK) + z * sin(LOOK);
    const ahead = z * cos(LOOK) - y * sin(LOOK);
    const k = 0.4 * OVER * size * full(ahead);
    const [px, py, pz] = kept(x, up, ahead);
    v.set(px * k, py * k * 0.95, pz * k * (pz < 0 ? 0.97 : 0.92));
  }, null, [22, rows / 0.84]);
  const knot = [0, -0.035, 0.245];
  return [
    cloth,
    // The point that hangs in her neck.
    sheet([[0.28, 0.99], [0.12, 1.02], [-0.04, 1.07], [-0.2, 1.11], [-0.34, 1.13]].map(([e, more]) => ring(e, more)), colour, { from: PI - 0.6, to: PI + 0.6, thick: 0.014, around: 7, steps: 1, edge: (k) => 1 - 0.95 * k }),
    ...[1, -1].map((s) => strand([[s * 0.43, 0.24, -0.02], [s * 0.285, 0.045, 0.215], knot], 0.055, colour, { flat: 0.45, steps: 6, sides: 6, root: 0.35, tip: 0.4 })),
    ball(knot, [0.05, 0.04, 0.036], edge),
    ...[1, -1].map((s) => strand([knot, [s * 0.05, -0.08, 0.26], [s * 0.095, -0.13, 0.23]], 0.042, colour, { flat: 0.3, steps: 4, sides: 6, root: 0.3, tip: 0.05 })),
  ];
}

/** Small light dots on the kerchief, on to the back. */
function dots() {
  const where = [
    [0.35, 1.08], [-0.45, 0.98], [1.5, 0.75], [-1.45, 0.68], [2.25, 0.95], [-2.2, 1.05], [PI, 0.72], [2.55, 0.34], [-2.65, 0.4],
    [1.85, 0.2], [-1.9, 0.12], [PI - 0.35, 0.2], [PI + 0.4, 0.14], [2.35, -0.3], [-2.3, -0.28], [PI, -0.2],
  ];
  return (sparing() ? where.filter((_, i) => i % 2 === 0) : where).map(([a, e]) => dome(onCloth(a, e, e < -0.5 ? 1.085 : 1.008), [0.024, 0.024, 0.008], KERCHIEF.dot, { corners: 6, yaw: a, pitch: -e }));
}

export function gretel() {
  const hair = '#6b3f22';
  const dress = '#e7b63f';
  const apron = '#fdf3e0';
  return person({
    height: 0.93,
    dress,
    apron,
    hair,
    braids: true,
    bow: '#c9382f',
    shoes: '#8a2b2b',
    socks: '#f6ead2',
    build: 'child',
    style: 'parted',
    collar: apron,
    cuff: apron,
    headSize: 0.96,
    // The kerchief lies over her ears.
    face: { iris: '#5b3a24', lash: 0.35, ears: false },
    manner: { quick: 1.18, stride: 0.56, out: 0.14 },
    wear: sparing() ? { head: kerchief(), trim: [...dots(), ...napeHair(hair)] } : { head: [...kerchief(), ...napeHair(hair)], trim: dots() },
    also: ({ head, torso, arms, fall, pelvis }) => {
      // The red string of her apron.
      const [rx, rz] = [fall.rings[0].rx + 0.028, fall.rings[0].rz + 0.028];
      torso.add(solid([], [loft([{ y: 0.405, rx: rx - 0.01, rz: rz - 0.01 }, { y: 0.397, rx, rz }, { y: 0.378, rx, rz }, { y: 0.37, rx: rx - 0.01, rz: rz - 0.01 }], '#c9573f', { around: 16, steps: 1, least: 10 })]));
      arms[0].fore.add(stitched([0, -0.06, 0.068], 0.068, '#c9734a'));
      return { cheeks: fullCheeks(head), hips: pelvis };
    },
  });
}

export function father() {
  const hair = '#5d3a20';
  return person({
    height: 1.42,
    skin: '#f3cba6',
    dress: '#8a5a3a',
    short: true,
    socks: '#4d5a66',
    shoes: '#3f2b1d',
    hair,
    build: 'man',
    style: 'short',
    collar: '#e9d3b0',
    belt: '#3f2b1d',
    headSize: 0.88,
    chin: 0.05,
    bigger: 1.18,
    face: { size: 0.82, iris: '#4a3520', jaw: 0.1, thick: 1.5, nose: 1.35, brow: hair },
    cut: { hem: 0.04 },
    wear: { head: [...beard(hair), ...knitted('#b4472f', '#8f3524', '#fff1d8')] },
    manner: { quick: 0.88, stride: 0.84, out: 0.1 },
    also: ({ pelvis }) => ({ hips: pelvis }),
  });
}
