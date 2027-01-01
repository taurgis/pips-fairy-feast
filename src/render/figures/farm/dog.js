/**
 * @file The dog of Bremen: an old hunting dog, cream with a brown saddle, a patch over one eye, long soft
 * ears and a red collar. He walks heavily and trots when he is glad, pants with his tongue out and scratches
 * behind his ear with a hind foot.
 */

import { ball, loop, rod, rope } from '../shapes.js';
import { animal, part } from './frame.js';

const COAT = '#e7b879';
const CREAM = '#fbeedb';
const BROWN = '#8a5632';
const NOSE = '#33272a';
const COLLAR = '#c9353a';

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
  tailRest: 0.85,
  tailBend: 0.25,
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
        ball([0, 0.06, 0.15], [0.095, 0.075, 0.12], CREAM),
        ball([0.04, 0.035, 0.18], [0.065, 0.055, 0.09], CREAM),
        ball([-0.04, 0.035, 0.18], [0.065, 0.055, 0.09], CREAM),
      ], [
        ball([0, 0.105, 0.26], [0.044, 0.032, 0.03], NOSE),
        // The patch round one eye.
        ball([0.076, 0.145, 0.118], [0.07, 0.075, 0.052], BROWN, null, [0, 0.5, 0]),
        ball([0, 0.22, 0.1], [0.04, 0.075, 0.035], CREAM, null, [0.6, 0, 0]),
      ]));
      return [1, -1].map((s) => part([s * 0.14, 0.2, -0.01], [
        ball([s * 0.052, -0.085, 0.01], [0.062, 0.135, 0.038], BROWN, (v, u) => { v.x *= 1 - Math.max(0, u.y) * 0.4; }, [0, s * 0.35, s * 0.42]),
      ], [], head));
    },
    jawAt: [0, 0.015, 0.09],
    jaw(jaw) {
      jaw.add(part([0, 0, 0], [ball([0, -0.028, 0.08], [0.072, 0.032, 0.095], CREAM)], [
        ball([0, -0.006, 0.08], [0.055, 0.016, 0.08], '#7a2630'),
      ]));
      return part([0, -0.002, 0.11], [], [
        ball([0, -0.005, 0.07], [0.038, 0.014, 0.08], '#f4788c'),
        ball([0, -0.012, 0.13], [0.038, 0.013, 0.035], '#f4788c'),
      ], jaw);
    },
    eyes: { at: [0.072, 0.155, 0.162], size: [0.032, 0.042], brow: [0.075, 0.225, 0.16], browColour: BROWN },
    tailAt: [0, 0.07, -0.3],
    tail: [0, 1, 2].map((i) => (piece) => {
      const r = 0.042 - i * 0.008;
      piece.add(part([0, 0, 0], [rope([[0, 0, 0], [0, 0.01, -0.055], [0, 0.02, -0.11]], r, i === 2 ? CREAM : BROWN, 6)], i === 2 ? [ball([0, 0.022, -0.115], 0.028, CREAM)] : []));
      return [0, 0.018, -0.1];
    }),
    leg(front, s) {
      const [a, c] = front ? MEASURES.fore : MEASURES.hind;
      return {
        upper: [rod([0, -a * 0.64, 0], 0.04, a * 0.72, COAT, { top: 0.052 })],
        thigh: [ball([0, -a * 0.28, 0], [front ? 0.06 : 0.074, a * 0.54, front ? 0.068 : 0.096], front ? COAT : s > 0 ? BROWN : COAT), ball([0, -a, 0], 0.041, COAT)],
        lower: [ball([0, -c * 0.48, 0], [0.038, c * 0.62, 0.042], front ? CREAM : COAT)],
        foot: [ball([0, -0.018, 0.025], [0.05, 0.034, 0.07], CREAM)],
        plain: [-1, 0, 1].map((i) => ball([i * 0.024, -0.022, 0.09], [0.007, 0.012, 0.007], BROWN)),
      };
    },
  }, habit);
}
