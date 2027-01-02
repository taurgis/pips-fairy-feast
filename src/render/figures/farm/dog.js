/**
 * @file The dog of Bremen: an old hunting dog, cream with a brown saddle, a patch over one eye, long soft
 * ears and a red collar. He walks heavily and trots when he is glad, pants with his tongue out and scratches
 * behind his ear with a hind foot.
 */

import { loft } from '../loft.js';
import { ball, loop } from '../shapes.js';
import { animal, onFace, part } from './frame.js';
import { barrel, cut, egg, hide, tube } from './hide.js';

const COAT = '#e7b879';
const CREAM = '#fbeedb';
const BROWN = '#8a5632';
const NOSE = '#33272a';
const COLLAR = '#c9353a';

const SKULL = [[0, 0.11, 0.02, 0.175, 0.16, 0.155], [0, 0.06, 0.15, 0.095, 0.075, 0.12], [0.04, 0.035, 0.18, 0.065, 0.055, 0.09], [-0.04, 0.035, 0.18, 0.065, 0.055, 0.09],
  // The brown patch round one eye lies over the skull, so that the eye is set on it.
  [0.062, 0.14, 0.104, 0.074, 0.078, 0.058]];
const EYES = { at: [0.07, 0.15], size: [0.032, 0.042], brow: [0.075, 0.222], browColour: BROWN };
/** An old dog: his muzzle has gone grey. */
const GREY = '#e6e0d8';

/** The barrel, `[z, rx, ry, y]`: deep in the chest and narrower in the loins. */
const BARREL = [[0.35, 0.03, 0.04, 0.012], [0.31, 0.115, 0.135, -0.004], [0.2, 0.172, 0.192, -0.014], [0.04, 0.174, 0.18, 0.002],
  [-0.1, 0.156, 0.158, 0.022], [-0.21, 0.16, 0.16, 0.014], [-0.3, 0.125, 0.128, 0.026], [-0.34, 0.03, 0.04, 0.035]];
/** A brown saddle and a cream bib. */
const coat = hide(COAT, [[BROWN, egg([0, 0.15, -0.08], [0.23, 0.13, 0.17])], [CREAM, egg([0, -0.1, 0.27], [0.13, 0.17, 0.16])]]);

const MEASURES = Object.freeze({
  scale: 1,
  rest: [0, 0.47, 0],
  hip: [0.11, -0.06, -0.19],
  shoulder: [0.11, -0.065, 0.19],
  hind: [0.19, 0.19],
  fore: [0.18, 0.19],
  sole: 0.05,
  stride: 0.5,
  trot: 0.85,
  lift: 0.07,
  neckRest: 0.55,
  tailRest: 0.65,
  tailBend: 0.19,
  nod: 0.05,
  sitPitch: -0.72,
  lieDrop: 0.25,
  sleepNeck: 0.75,
  sleepHead: 0.15,
  curl: 1.1,
  call: { neck: -0.3, head: -0.55 },
  shadow: [0.28, 0.42],
});

/** He pants for a while, sniffs at the ground, or tips his head. */
function habit(want, t) {
  const k = t % 11;
  if (k < 3.5) {
    want.tongue = 0.75;
    want.mouth = 0.22 + Math.sin(t * 11) * 0.05;
    want.wag = 0.25;
  } else if (k > 6 && k < 7.6) {
    want.neck += 0.55;
    want.headP += 0.1 + Math.sin(t * 18) * 0.04;
  } else if (k > 9) want.headR += 0.28;
}

export function dog() {
  return animal({
    measures: MEASURES,
    trunk(torso) {
      torso.add(part([0, 0, 0], [barrel(BARREL, coat, 26, 3)]));
      return part([0, 0.12, -0.02], [], [], torso);
    },
    neckAt: [0, 0.08, 0.22],
    neck(neck) {
      neck.add(part([0, 0, 0], [tube([[0.24, 0.055, 0.06], [0.18, 0.09, 0.095], [0.09, 0.098, 0.104], [0.01, 0.112, 0.12], [-0.08, 0.09, 0.1, -0.02]], hide(COAT), 14)], [
        loop([0, 0.1, 0], 0.103, 0.024, COLLAR, { rot: [Math.PI / 2, 0, 0], seg: [6, 20] }),
        ball([0, 0.07, 0.125], [0.03, 0.035, 0.015], '#ffd24d'),
      ]));
    },
    headAt: [0, 0.18, 0.02],
    head(head) {
      head.add(part([0, 0, 0], [
        ball([0, 0.11, 0.02], [0.175, 0.16, 0.155], COAT),
        ball([0, 0.06, 0.15], [0.095, 0.075, 0.12], GREY),
        ball([0.04, 0.035, 0.18], [0.065, 0.055, 0.09], GREY),
        ball([-0.04, 0.035, 0.18], [0.065, 0.055, 0.09], GREY),
      ], [
        ball([0, 0.105, 0.26], [0.044, 0.032, 0.03], NOSE),
        // The patch round one eye.
        ball([0.062, 0.14, 0.104], [0.074, 0.078, 0.058], BROWN),
        // A pale rim, or the eye in the patch would be lost in it.
        ball([EYES.at[0], EYES.at[1], onFace(SKULL, ...EYES.at).z - 0.018], [0.045, 0.056, 0.018], CREAM, null, [onFace(SKULL, ...EYES.at).pitch, onFace(SKULL, ...EYES.at).yaw, 0]),
        ball([0, 0.22, 0.1], [0.04, 0.075, 0.035], CREAM, null, [0.6, 0, 0]),
      ]));
      return [1, -1].map((s) => part([s * 0.14, 0.2, -0.01], [
        ball([s * 0.052, -0.085, -0.002], [0.062, 0.135, 0.036], BROWN, (v, u) => { v.x *= 1 - Math.max(0, u.y) * 0.4; }, [0, s * 0.35, s * 0.42]),
      ], [], head));
    },
    jawAt: [0, 0.015, 0.09],
    jaw(jaw) {
      jaw.add(part([0, 0, 0], [ball([0, -0.028, 0.08], [0.072, 0.032, 0.095], GREY)], [
        ball([0, -0.006, 0.08], [0.055, 0.016, 0.08], '#7a2630'),
      ]));
      return part([0, -0.002, 0.11], [], [
        ball([0, -0.005, 0.07], [0.038, 0.014, 0.08], '#f4788c'),
        ball([0, -0.012, 0.13], [0.038, 0.013, 0.035], '#f4788c'),
      ], jaw);
    },
    skull: SKULL,
    eyes: EYES,
    tailAt: [0, 0.07, -0.29],
    tail: [0, 1, 2, 3, 4].map((i) => (piece) => {
      if (i === 4) piece.add(part([0, 0, 0], [ball([0, 0.012, -0.062], 0.022, CREAM)]));
      return [0, 0.011, -0.058];
    }),
    tailSkin: {
      skin: loft([[0.04, 0, 0.03], [0, 0, 0.044], [-0.058, 0.011, 0.038], [-0.116, 0.022, 0.033], [-0.174, 0.033, 0.028], [-0.232, 0.044, 0.025], [-0.29, 0.055, 0.022]]
        .map(([z, y, r]) => ({ y, z, rx: r, tilt: Math.PI / 2 })), hide(BROWN, [[CREAM, (_x, _y, z) => (-0.22 - z) / 0.03]]), { around: 9, steps: 2, least: 5 }),
      long: 0.058,
      along: (_x, _y, z) => -z,
    },
    leg(front, s) {
      const [a, c] = front ? MEASURES.fore : MEASURES.hind;
      const thigh = front || s < 0 ? COAT : BROWN;
      const colour = hide(thigh, [[front ? CREAM : COAT, (_x, y) => (-a * 0.7 - y) / (a * 0.25)]]);
      const top0 = front
        ? [[0.06, 0.035, 0.05], [0.005, 0.062, 0.082], [-a * 0.35, 0.052, 0.068], [-a * 0.65, 0.04, 0.05]]
        : [[0.065, 0.04, 0.06], [0.005, 0.07, 0.112], [-a * 0.35, 0.068, 0.096, 0.006], [-a * 0.65, 0.048, 0.062, 0.008]];
      // One skin from the haunch to the paw. It has a line from where it leaves the body.
      const [top, shank] = cut(tube([...top0, [-a, 0.037, 0.042, front ? 0.004 : -0.006], [-a - c * 0.25, 0.031, 0.034],
        [-a - c * 0.78, 0.031, 0.033], [-a - c, 0.036, 0.038, 0.006], [-a - c - 0.02, 0.022, 0.026, 0.01]], colour, 11), -a * 0.58);
      return {
        top: [top],
        shank: [shank],
        foot: [ball([0, -0.018, 0.025], [0.05, 0.034, 0.07], CREAM)],
        plain: [-1, 0, 1].map((i) => ball([i * 0.024, -0.022, 0.09], [0.007, 0.012, 0.007], BROWN)),
      };
    },
  }, habit);
}
