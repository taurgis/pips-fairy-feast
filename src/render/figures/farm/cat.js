/**
 * @file The cat of Bremen: white with orange and dark patches, so that she is told by her coat and her long
 * tail. She puts her hind paw where her front paw was, carries her tail straight up when she is glad, washes
 * herself, and makes herself tall with a round back to hiss.
 */

import { loft } from '../loft.js';
import { ball, flat, rope } from '../shapes.js';
import { animal, part } from './frame.js';
import { barrel, cut, egg, hide, tube } from './hide.js';

const WHITE = '#fdf6ec';
const GINGER = '#e98f3b';
const DARK = '#54464c';
const PINK = '#f2939a';

const SKULL = [[0, 0.1, 0.02, 0.17, 0.142, 0.135], [0.075, 0.06, 0.04, 0.115, 0.085, 0.095], [-0.075, 0.06, 0.04, 0.115, 0.085, 0.095]];

/** The barrel, `[z, rx, ry, y]`. */
const BARREL = [[0.22, 0.025, 0.03, 0.012], [0.19, 0.084, 0.094, 0.002], [0.11, 0.118, 0.128, -0.003], [-0.03, 0.126, 0.132, 0.002],
  [-0.14, 0.13, 0.132, 0.008], [-0.22, 0.106, 0.11, 0.016], [-0.26, 0.03, 0.035, 0.024]];
/** White with a ginger patch behind and a dark one over her shoulder. */
const coat = hide(WHITE, [[GINGER, egg([0.07, 0.1, -0.11], [0.13, 0.12, 0.13])], [DARK, egg([-0.08, 0.11, 0.08], [0.11, 0.11, 0.11])]]);

const MEASURES = Object.freeze({
  scale: 1,
  rest: [0, 0.35, 0],
  hip: [0.075, -0.045, -0.15],
  shoulder: [0.075, -0.05, 0.14],
  hind: [0.14, 0.145],
  fore: [0.135, 0.145],
  sole: 0.04,
  stride: 0.4,
  lift: 0.055,
  neckRest: 0.5,
  tailRest: 1.05,
  tailBend: 0.1,
  nod: 0.02,
  sitPitch: -0.85,
  lieDrop: 0.19,
  sleepNeck: 1.15,
  sleepHead: 0.35,
  curl: 1.5,
  call: { neck: -0.4, head: -0.5 },
  shadow: [0.2, 0.34],
});

/** Her tail tip goes its own way, and now and then she licks a paw. */
function habit(want, t) {
  const k = t % 10;
  want.tailY += Math.sin(t * 3.1) * 0.25;
  if (k > 7 && k < 9.2) {
    want.paw = 0.85 + Math.sin(t * 8) * 0.12;
    want.headP += 0.45;
    want.headR += 0.25;
    want.tongue = Math.sin(t * 8) > 0 ? 1 : 0;
    want.lids = 1;
    want.sit = 1;
  }
}

/** A pointed ear with a pink inside. */
const ear = (s, colour) => [
  [ball([s * 0.012, 0.055, 0], [0.068, 0.095, 0.036], colour, (v, u) => { v.x *= 1 - Math.max(0, u.y) * 0.88; }, [0, 0, -s * 0.22])],
  [ball([s * 0.015, 0.045, 0.026], [0.038, 0.06, 0.016], PINK, (v, u) => { v.x *= 1 - Math.max(0, u.y) * 0.88; }, [0, 0, -s * 0.22])],
];

export function cat() {
  return animal({
    measures: MEASURES,
    trunk(torso) {
      torso.add(part([0, 0, 0], [barrel(BARREL, coat, 26, 3)]));
      // Her back goes round when she hisses.
      return part([0, 0.06, -0.02], [ball([0, 0.04, 0], [0.105, 0.11, 0.15], WHITE)], [ball([0.02, 0.09, -0.03], [0.07, 0.07, 0.08], GINGER)], torso);
    },
    neckAt: [0, 0.06, 0.16],
    neck(neck) {
      neck.add(part([0, 0, 0], [tube([[0.15, 0.045, 0.045], [0.11, 0.074, 0.076], [0.04, 0.08, 0.08], [-0.03, 0.086, 0.08, -0.014], [-0.07, 0.068, 0.068, -0.032]], hide(WHITE), 12)]));
    },
    headAt: [0, 0.11, 0.02],
    head(head) {
      head.add(part([0, 0, 0], [
        ball([0, 0.1, 0.02], [0.17, 0.142, 0.135], WHITE),
        ball([0.075, 0.06, 0.04], [0.115, 0.085, 0.095], WHITE),
        ball([-0.075, 0.06, 0.04], [0.115, 0.085, 0.095], WHITE),
      ], [
        ball([0.07, 0.165, 0.045], [0.11, 0.085, 0.105], GINGER),
        ball([-0.085, 0.17, 0.035], [0.09, 0.08, 0.095], DARK),
        ball([0.028, 0.055, 0.135], [0.042, 0.032, 0.026], WHITE),
        ball([-0.028, 0.055, 0.135], [0.042, 0.032, 0.026], WHITE),
        flat([0, 0.082, 0.16], [0.018, 0.012, 0.01], PINK),
        ...[-1, 1].flatMap((s) => [0, 1, 2].map((i) => rope([[s * 0.04, 0.056 - i * 0.012, 0.155], [s * 0.13, 0.063 - i * 0.02, 0.15], [s * 0.22, 0.06 - i * 0.032, 0.115]], 0.0035, '#a8979a', 6))),
      ]));
      return [1, -1].map((s) => {
        const [inked, plain] = ear(s, s > 0 ? GINGER : DARK);
        return part([s * 0.1, 0.205, 0], inked, plain, head);
      });
    },
    jawAt: [0, 0.035, 0.09],
    jaw(jaw) {
      jaw.add(part([0, 0, 0], [ball([0, -0.022, 0.035], [0.042, 0.022, 0.04], WHITE)], [ball([0, -0.002, 0.04], [0.03, 0.012, 0.032], '#7a2630')]));
      return part([0, 0, 0.055], [], [ball([0, -0.006, 0.028], [0.018, 0.008, 0.035], PINK)], jaw);
    },
    skull: SKULL,
    eyes: { at: [0.066, 0.118], size: [0.037, 0.046], iris: '#7fc257', brow: [0.07, 0.186], browColour: '#b7a09a' },
    tailAt: [0, 0.05, -0.23],
    tail: [0, 1, 2, 3, 4].map((i) => (piece) => {
      if (i === 4) piece.add(part([0, 0, 0], [ball([0, 0.011, -0.078], 0.027, DARK)]));
      return [0, 0.008, -0.068];
    }),
    tailSkin: {
      // Ringed: white, white, ginger, white and a dark tip.
      skin: loft([[0.04, 0, 0.025], [0, 0, 0.035], [-0.068, 0.008, 0.032], [-0.102, 0.012, 0.031], [-0.136, 0.016, 0.03], [-0.17, 0.02, 0.029], [-0.204, 0.024, 0.028], [-0.238, 0.028, 0.028], [-0.272, 0.032, 0.027], [-0.346, 0.042, 0.026]]
        .map(([z, y, r]) => ({ y, z, rx: r, tilt: Math.PI / 2 })), hide(WHITE, [[GINGER, (_x, _y, z) => (z < -0.132 && z > -0.204 ? 1 : 0)], [DARK, (_x, _y, z) => (z < -0.268 ? 1 : 0)]]), { around: 9, steps: 2, least: 5 }),
      long: 0.068,
      along: (_x, _y, z) => -z,
    },
    leg(front, s) {
      const [a, c] = front ? MEASURES.fore : MEASURES.hind;
      const thigh = !front && s > 0 ? GINGER : WHITE;
      const colour = hide(thigh, [[WHITE, (_x, y) => (-a * 0.7 - y) / (a * 0.25)]]);
      const top0 = front
        ? [[0.04, 0.028, 0.036], [0.005, 0.046, 0.052], [-a * 0.35, 0.039, 0.043], [-a * 0.65, 0.03, 0.031]]
        : [[0.045, 0.03, 0.045], [0.005, 0.056, 0.09], [-a * 0.35, 0.054, 0.076, 0.005], [-a * 0.65, 0.037, 0.048, 0.006]];
      // One skin from the haunch to the paw. It has a line from where it leaves the body.
      const [top, shank] = cut(tube([...top0, [-a, 0.028, 0.029, front ? 0 : -0.004], [-a - c * 0.25, 0.024, 0.026],
        [-a - c * 0.8, 0.024, 0.026], [-a - c, 0.028, 0.03, 0.005], [-a - c - 0.015, 0.017, 0.02, 0.008]], colour, 11), -a * 0.58);
      return {
        top: [top],
        shank: [shank],
        foot: [ball([0, -0.015, 0.018], [0.039, 0.027, 0.052], WHITE)],
      };
    },
  }, habit);
}
