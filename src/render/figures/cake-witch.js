/**
 * @file The old woman of the cake house, with a body of one piece: a bent back, a long hooked nose, glasses so
 * thick that her eyes are large in them, and a pointed hat whose limp tip swings. Her hat and glasses hang on
 * their own, for a pancake to land on and to set them askew. She also comes out of her oven black with soot.
 */

import { Color } from 'three';
import { bunShape, front } from './face.js';
import { loft } from './loft.js';
import { person } from './person.js';
import { ball, loop, plank, rope, solid } from './shapes.js';
import { sootOnHands, sootOnHead } from './soot.js';

const { cos, PI } = Math;
const SOOT = new Color('#27232a');
/** A colour under a thick black of soot. @param {string} hex @param {number} k */
const sooted = (hex, k) => `#${new Color(hex).lerp(SOOT, k).getHexString()}`;

/** The old woman's big shoe with its buckle, about the ankle. One of them stays outside her oven. */
export function witchShoe(colour = '#3d2b4f', buckle = '#f2c14e') {
  return solid(
    [
      ball([0, 0.02, 0.1], [0.125, 0.09, 0.22], colour, (v, u) => {
        if (u.y < -0.2) v.y = -0.035;
        // The toe curls up.
        if (u.z > 0.6) v.y += (u.z - 0.6) * 0.18;
      }),
      ball([0, 0.1, 0.33], [0.035, 0.035, 0.05], colour),
    ],
    [
      plank([0, 0.105, 0.16], [0.11, 0.018, 0.085], buckle, 0.006, [0.25, 0, 0]),
      plank([0, 0.117, 0.16], [0.055, 0.012, 0.04], colour, 0.003, [0.25, 0, 0]),
    ],
  );
}

/** The nose: out from between her eyes, over a knob and hooked down. */
const nose = (skin) => [
  rope([[0, 0.35, 0.34], [0, 0.372, 0.455], [0.006, 0.33, 0.535], [0.016, 0.245, 0.52]], (t) => 0.054 - 0.032 * t, skin, 12),
  ball([0.016, 0.245, 0.52], [0.023, 0.023, 0.023], skin),
];

/** Her pointed hat, its brim a little wavy, and the limp tip that hangs over to one side. */
function hatOf(tone) {
  const felt = tone('#5f458a');
  const hat = solid([
    loft([{ y: 0.03, rx: 0.3 }, { y: 0.022, rx: 0.53 }, { y: -0.012, rx: 0.545 }, { y: -0.022, rx: 0.51 }, { y: -0.018, rx: 0.27 }], tone('#523a7a'), { around: 30, steps: 1, least: 16, fold: (a, k) => 1 + 0.035 * cos(a * 3 + 0.6) * (k > 0.1 && k < 0.9 ? 1 : 0) }),
    loft([{ y: 0.4, rx: 0.13 }, { y: 0.27, rx: 0.178 }, { y: 0.15, rx: 0.238 }, { y: 0.07, rx: 0.292 }, { y: 0.0, rx: 0.305 }], felt, { around: 16, steps: 2, least: 9 }),
    loop([0, 0.075, 0], 0.288, 0.036, tone('#ff9fb8'), { rot: [PI / 2, 0, 0] }),
  ]);
  hat.position.set(0, 0.69, -0.05);
  hat.rotation.x = -0.14;
  const tip = solid([
    loft([{ y: 0.24, x: 0.16, rx: 0.012 }, { y: 0.27, x: 0.09, rx: 0.046, turn: 1 }, { y: 0.22, x: 0.012, rx: 0.08, turn: 0.35 }, { y: 0.1, rx: 0.11 }, { y: -0.02, rx: 0.136 }], felt, { around: 14, steps: 3, least: 8 }),
  ]);
  tip.position.set(0, 0.38, -0.004);
  hat.add(tip);
  return { hat, tip };
}

/** Thick round glasses, with their arms to her ears. */
function glassesOf() {
  const rim = '#4a3426';
  return solid([], [
    ...[-1, 1].flatMap((s) => [
      loop([s * 0.158, 0.385, front(0.158, 0.385) + 0.052], 0.126, 0.024, rim, { rot: [0, s * 0.32, 0] }),
      rope([[s * 0.285, 0.4, 0.34], [s * 0.38, 0.41, 0.2], [s * 0.42, 0.37, 0.01]], 0.012, rim, 5),
    ]),
    rope([[-0.035, 0.43, 0.415], [0, 0.45, 0.425], [0.035, 0.43, 0.415]], 0.018, rim, 4),
  ]);
}

/** Rings round her stockings, which bend at the knee with the leg. */
function stripes(leg, colour) {
  const band = (y, r, z) => loop([0, y, z], r, 0.014, colour, { rot: [PI / 2, 0, 0], seg: [4, 12] });
  leg.thigh.add(solid([], [band(-0.13, 0.078, 0.004), band(-0.2, 0.068, 0.007), band(-0.27, 0.068, -0.002), band(-0.335, 0.062, -0.006)]));
}

/** White lace that shows under her hem, and all the more when she bends over. */
function lace(skirt, fall, white) {
  const hem = fall.rings[fall.rings.length - 1];
  const ring = (y, k) => ({ y: hem.y + y, z: hem.z, rx: hem.rx * k, rz: hem.rz * k });
  const frill = (a, k) => 1 + 0.035 * cos(a * 17) * k;
  skirt.add(solid([loft([ring(0.06, 0.9), ring(0.0, 0.96), ring(-0.045, 0.99), ring(-0.04, 0.9), ring(0.005, 0.72)], white, { around: 40, steps: 1, least: 18, fold: frill })]));
}

/** @param {{ soot?: boolean }} [more] `soot`: as she comes out of the oven */
export function witch({ soot = false } = {}) {
  const tone = (hex, k = 0.72) => (soot ? sooted(hex, k) : hex);
  // Her face keeps its own colour: the soot lies on it in black smudges, and on her hands (`soot.js`).
  const skin = '#ffdcbf';
  const hair = tone('#dfe2e8', 0.86);
  const shawl = tone('#4c3570');
  return person({
    height: 1.12,
    skin,
    dress: tone('#7a5aa6'),
    apron: tone('#ffe6ef', 0.7),
    hair,
    shawl,
    sleeveColour: shawl,
    cuff: tone('#6a4d92'),
    shoes: tone('#3d2b4f'),
    socks: tone('#6f8f5a'),
    build: 'old',
    style: 'parted',
    headSize: 0.98,
    chin: 0.045,
    face: { size: 1.14, iris: '#5b7a3a', old: true, brow: tone('#b9bcc4'), thick: 1.25, nose: 0.7, jaw: 0.02 },
    cut: { hem: -0.13, wide: 0.37 },
    manner: { quick: 0.85, stride: 0.6, stoop: 0.2, out: 0.14 },
    wear: {
      head: nose(skin),
      // Her bent back, under the shawl.
      torso: [ball([0, 0.61, -0.11], [0.18, 0.15, 0.12], shawl)],
    },
    also: ({ head, skirt, fall, arms, legs, pelvis }) => {
      head.position.z += 0.08;
      head.position.y -= 0.03;
      // A low bun in her neck, out of the way of the hat.
      const bun = solid(bunShape(hair));
      bun.position.set(0, 0.17, -0.38);
      head.add(bun);
      for (const leg of legs) {
        const shoe = witchShoe(tone('#3d2b4f'), tone('#f2c14e'));
        shoe.position.set(0, -0.022, 0);
        leg.foot.add(shoe);
        stripes(leg, tone('#f4efe2', 0.5));
      }
      lace(skirt, fall, tone('#fbf6ee', 0.3));
      const { hat, tip } = hatOf(tone);
      const glasses = glassesOf();
      head.add(hat, glasses);
      if (soot) {
        head.add(sootOnHead(hair));
        hat.rotation.z = -0.15;
        // Askew and slipped down, so the clean rings show where they were.
        glasses.position.y = -0.055;
        glasses.position.z = 0.02;
        glasses.rotation.z = 0.12;
        sootOnHands(arms);
      }
      return { hat, tip, glasses, hips: pelvis };
    },
  });
}
