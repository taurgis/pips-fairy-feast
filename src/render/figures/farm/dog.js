/**
 * @file The dog of Bremen: an old hunting dog, cream with a brown saddle, a patch over one eye, long soft
 * ears and a red collar. He walks heavily and trots when he is glad, pants with his tongue out and scratches
 * behind his ear with a hind foot.
 */

import { ball, loop, rope } from '../shapes.js';
import { animal, onFace, part } from './frame.js';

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

/** A leg from the top: wide where it leaves the body, narrow at the knee. */
const taper = (v, u) => {
  const k = 1 + Math.min(0, u.y) * 0.46;
  v.x *= k;
  v.z *= k;
};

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
    trunk(body) {
      // Deep in the chest and narrower in the loins.
      const chest = (v, u) => {
        const k = 1 + u.z * 0.07;
        v.x *= k;
        v.y *= k;
        if (u.z > 0 && u.y < 0) v.y *= 1.08;
      };
      const torso = part([0, 0, 0], [ball([0, 0.005, 0], [0.17, 0.178, 0.32], COAT, chest, null, [18, 24])], [
        ball([0, 0.055, -0.07], [0.178, 0.145, 0.2], BROWN),
        ball([0, -0.045, 0.2], [0.13, 0.14, 0.13], CREAM),
      ], body);
      const hump = part([0, 0.12, -0.02], [], [], torso);
      return { torso, hump };
    },
    neckAt: [0, 0.08, 0.22],
    neck(neck) {
      neck.add(part([0, 0, 0], [ball([0, 0.07, 0], [0.105, 0.15, 0.11], COAT)], [
        loop([0, 0.1, 0], 0.108, 0.024, COLLAR, { rot: [Math.PI / 2, 0, 0], seg: [6, 20] }),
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
        ball([s * 0.052, -0.085, 0.01], [0.062, 0.135, 0.038], BROWN, (v, u) => { v.x *= 1 - Math.max(0, u.y) * 0.4; }, [0, s * 0.35, s * 0.42]),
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
      const r = 0.042 - i * 0.005;
      const end = i === 4 ? [ball([0, 0.012, -0.062], 0.022, CREAM)] : [];
      piece.add(part([0, 0, 0], end, [rope([[0, 0, 0], [0, 0.006, -0.032], [0, 0.012, -0.064]], r, i === 4 ? CREAM : BROWN, 4)]));
      return [0, 0.011, -0.058];
    }),
    leg(front, s) {
      const [a, c] = front ? MEASURES.fore : MEASURES.hind;
      return {
        upper: [ball([0, -a * 0.4, 0], [front ? 0.062 : 0.072, a * 0.74, front ? 0.078 : 0.108], front || s < 0 ? COAT : BROWN, taper, null, [12, 14])],
        lower: [ball([0, -c * 0.47, 0], [0.036, c * 0.64, 0.039], front ? CREAM : COAT)],
        foot: [ball([0, -0.018, 0.025], [0.05, 0.034, 0.07], CREAM)],
        plain: [-1, 0, 1].map((i) => ball([i * 0.024, -0.022, 0.09], [0.007, 0.012, 0.007], BROWN)),
      };
    },
  }, habit);
}
