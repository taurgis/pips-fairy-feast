/**
 * @file The donkey of Bremen: grey-brown with a pale muzzle and belly, long ears that turn, a dark mane, and a
 * tail with a tuft. He walks slowly, nodding his head with each step, and when he kicks, both hind legs go out.
 */

import { ball, rod, rope } from '../shapes.js';
import { animal, part } from './frame.js';

const COAT = '#9c989e';
const PALE = '#eaded0';
const DARK = '#584a45';
const HOOF = '#453a36';
const INNER = '#dda397';
const CROSS = '#6a5d5c';

const MEASURES = Object.freeze({
  scale: 1,
  rest: [0, 0.8, 0],
  hip: [0.17, -0.1, -0.3],
  shoulder: [0.165, -0.11, 0.3],
  hind: [0.33, 0.32],
  fore: [0.31, 0.32],
  sole: 0.085,
  stride: 0.78,
  lift: 0.11,
  neckRest: 0.62,
  tailRest: 0.35,
  tailBend: 0.06,
  nod: 0.09,
  sitPitch: -0.55,
  lieDrop: 0.45,
  sleepNeck: 0.55,
  sleepHead: 0.3,
  curl: 0.6,
  call: { neck: -0.15, head: -0.6 },
  shadow: [0.46, 0.66],
});

/** Every now and then he shifts a hoof, shakes his head or lifts an ear right up. */
function habit(want, t) {
  const k = t % 9;
  if (k > 7.8) want.headY += Math.sin((k - 7.8) * 22) * 0.22;
  if (k > 3 && k < 4.2) want.earL -= 0.6;
  if (k > 5 && k < 6) want.neck += 0.18;
}

export function donkey() {
  return animal({
    measures: MEASURES,
    trunk(body) {
      // A barrel of a body: fuller in the hind quarters, and a little hollow in the back from years of sacks.
      const barrel = (v, u) => {
        const k = 1.01 - 0.03 * Math.max(-1, Math.min(1, u.z * 3));
        v.x *= k;
        v.y *= k;
        if (u.y > 0) v.y -= 0.035 * Math.max(0, 1 - u.z * u.z * 2);
        v.z *= 1 + 0.06 * (1 - Math.abs(u.y));
      };
      const size = [0.275, 0.285, 0.46];
      /** A point on that body, `x` of the way round its side and `z` of the way along. */
      const on = (x, z) => {
        const u = { x, y: Math.sqrt(Math.max(0, 1 - x * x - z * z)), z };
        const v = { x: size[0] * u.x, y: size[1] * u.y, z: size[2] * u.z };
        barrel(v, u);
        return [v.x * 1.005, 0.01 + v.y * 1.005, v.z * 1.005];
      };
      const torso = part([0, 0, 0], [ball([0, 0.01, 0], size, COAT, barrel, null, [20, 28])], [
        ball([0, -0.085, 0.01], [0.23, 0.205, 0.39], PALE),
        // The dark cross that a donkey has: along its back and down over its shoulders.
        rope([-0.75, -0.5, -0.25, 0, 0.25, 0.45, 0.65].map((z) => on(0, z)), 0.018, CROSS, 14),
        ...[-1, 1].map((s) => rope([0, 0.35, 0.65, 0.84, 0.9].map((x) => on(s * x, 0.4)), 0.017, CROSS, 12)),
      ], body);
      const hump = part([0, 0.18, -0.05], [], [], torso);
      return { torso, hump };
    },
    neckAt: [0, 0.1, 0.34],
    neck(neck) {
      const slim = (v, u) => {
        const k = 1.12 - u.y * 0.24;
        v.x *= k;
        v.z *= k;
      };
      neck.add(part([0, 0, 0], [ball([0, 0.15, -0.01], [0.135, 0.3, 0.165], COAT, slim, null, [18, 22])], [
        ...[0, 1, 2, 3, 4, 5].map((i) => ball([0, 0.06 + i * 0.075, -0.155 + Math.sin(i * 0.5) * 0.012], [0.035, 0.065, 0.055], DARK, null, [-0.35, 0, 0])),
      ]));
    },
    headAt: [0, 0.4, 0.02],
    head(head) {
      head.add(part([0, 0, 0], [
        ball([0, 0.11, 0.02], [0.19, 0.185, 0.18], COAT),
        ball([0, 0.04, 0.17], [0.135, 0.125, 0.17], COAT),
        ball([0, 0.005, 0.29], [0.135, 0.11, 0.11], PALE),
      ], [
        ...[-1, 1].map((s) => ball([s * 0.055, 0.035, 0.39], [0.026, 0.036, 0.016], DARK, null, [0, s * 0.3, s * 0.3])),
        // A forelock between the ears.
        ball([0, 0.28, 0.09], [0.045, 0.075, 0.04], DARK, null, [0.7, 0, 0]),
        ball([0.05, 0.27, 0.07], [0.03, 0.06, 0.03], DARK, null, [0.6, 0, -0.5]),
        ball([-0.05, 0.27, 0.07], [0.03, 0.06, 0.03], DARK, null, [0.6, 0, 0.5]),
      ]));
      return [1, -1].map((s) => part([s * 0.115, 0.26, -0.03], [
        ball([s * 0.045, 0.19, -0.005], [0.065, 0.22, 0.038], COAT, (v, u) => { v.x *= 1 - Math.max(0, u.y) * 0.45; }, [0, 0, -s * 0.23]),
      ], [
        ball([s * 0.047, 0.19, 0.027], [0.036, 0.16, 0.016], INNER, (v, u) => { v.x *= 1 - Math.max(0, u.y) * 0.5; }, [0, 0, -s * 0.23]),
        ball([s * 0.086, 0.39, -0.005], [0.022, 0.04, 0.02], DARK, null, [0, 0, -s * 0.23]),
      ], head));
    },
    jawAt: [0, -0.015, 0.13],
    jaw(jaw) {
      jaw.add(part([0, 0, 0], [
        ball([0, -0.04, 0.13], [0.105, 0.05, 0.13], PALE),
      ], [
        ball([0, -0.012, 0.13], [0.082, 0.022, 0.11], '#7a2630'),
        ball([0, -0.004, 0.12], [0.05, 0.018, 0.08], '#f08a86'),
        ball([0.028, 0.002, 0.23], [0.022, 0.028, 0.012], '#fffdf2'),
        ball([-0.028, 0.002, 0.23], [0.022, 0.028, 0.012], '#fffdf2'),
      ]));
      return null;
    },
    eyes: { at: [0.115, 0.15, 0.18], size: [0.04, 0.052], brow: [0.115, 0.235, 0.18], browColour: DARK },
    tailAt: [0, 0.11, -0.47],
    tail: [
      (piece) => {
        piece.add(part([0, 0, 0], [rope([[0, 0, 0], [0, -0.09, -0.04], [0, -0.17, -0.05]], 0.035, COAT, 6)]));
        return [0, -0.16, -0.05];
      },
      (piece) => {
        piece.add(part([0, 0, 0], [rope([[0, 0, 0], [0, -0.09, -0.012], [0, -0.17, -0.014]], 0.028, COAT, 6)]));
        return [0, -0.16, -0.014];
      },
      (piece) => {
        piece.add(part([0, 0, 0], [
          ball([0, -0.08, 0], [0.058, 0.1, 0.055], DARK),
          ball([0.015, -0.16, 0], [0.03, 0.07, 0.03], DARK, null, [0, 0, 0.35]),
        ]));
        return [0, -0.16, 0];
      },
    ],
    leg(front) {
      const [a, c] = front ? MEASURES.fore : MEASURES.hind;
      return {
        upper: [rod([0, -a * 0.62, 0], 0.054, a * 0.76, COAT, { top: 0.074 })],
        thigh: [ball([0, -a * 0.24, 0], [front ? 0.08 : 0.095, a * 0.5, front ? 0.095 : 0.14], COAT), ball([0, -a, 0], 0.056, COAT)],
        lower: [rod([0, -c / 2, 0], 0.046, c, COAT, { top: 0.056 })],
        knee: [ball([0, -c, 0], 0.052, COAT)],
        foot: [
          rod([0, -0.045, 0.012], 0.068, 0.08, HOOF, { top: 0.052, sides: 12 }),
          ball([0, -0.002, 0.005], [0.058, 0.032, 0.06], PALE),
        ],
      };
    },
  }, habit);
}
