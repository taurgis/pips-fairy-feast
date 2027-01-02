/**
 * @file The donkey of Bremen: grey with a pale muzzle, rings round his eyes, a pale belly and a fluffy chest,
 * long ears that go their own way, a mane that stands up, the dark cross of his kind on his back, and a tail
 * with a tuft. He walks slowly, nodding his head with each step, and when he kicks, both hind legs go out.
 */

import { ball, rod, rope } from '../shapes.js';
import { animal, onFace, part } from './frame.js';
import { barrel, cut, hide, onBarrel, tube } from './hide.js';

const COAT = '#9b979f';
const PALE = '#f0e6da';
const SHIN = '#aaa5ab';
const DARK = '#544844';
const CROSS = '#655755';
const HOOF = '#453a36';
const INNER = '#e3a597';

const SKULL = [[0, 0.11, 0.02, 0.19, 0.185, 0.18], [0, 0.04, 0.17, 0.135, 0.125, 0.17]];
const EYES = { at: [0.112, 0.155], size: [0.038, 0.05], brow: [0.112, 0.235], browColour: DARK };

const MEASURES = Object.freeze({
  scale: 1,
  rest: [0, 0.8, 0],
  hip: [0.16, -0.1, -0.29],
  shoulder: [0.155, -0.11, 0.29],
  hind: [0.33, 0.32],
  fore: [0.31, 0.32],
  sole: 0.085,
  stride: 0.78,
  lift: 0.11,
  neckRest: 0.62,
  tailRest: 0.3,
  tailBend: 0.05,
  nod: 0.09,
  droop: 0.45,
  sitPitch: -0.55,
  lieDrop: 0.45,
  sleepNeck: 0.55,
  sleepHead: 0.3,
  curl: 0.6,
  call: { neck: -0.15, head: -0.6 },
  shadow: [0.46, 0.66],
});

/** Every now and then he shifts a hoof, shakes his head or pricks up one ear, and the other does as it likes. */
function habit(want, t) {
  const k = t % 9;
  if (k > 7.8) want.headY += Math.sin((k - 7.8) * 22) * 0.22;
  // Sad ears hang alike; only at ease does each do as it likes.
  const loose = want.earL < -0.3 ? 0.15 : 1;
  want.earL += (Math.sin(t * 0.9) * 0.28 - (k > 3 && k < 4.4 ? 0.35 : 0)) * loose;
  want.earR += (Math.sin(t * 1.37 + 2) * 0.28 - (k > 5.2 && k < 6 ? 0.35 : 0)) * loose;
  if (k > 5 && k < 6) want.neck += 0.18;
}

/** The barrel, `[z, rx, ry, y]`: round behind, and a little hollow in the back from years of sacks. */
const BARREL = [[0.47, 0.03, 0.04, 0.02], [0.43, 0.15, 0.165, 0.005], [0.32, 0.225, 0.248, 0.012], [0.13, 0.25, 0.252, -0.004],
  [-0.09, 0.275, 0.276, -0.004], [-0.27, 0.275, 0.256, -0.006], [-0.4, 0.225, 0.19, -0.014], [-0.48, 0.12, 0.1, 0.008], [-0.505, 0.03, 0.035, 0.012]];
/** A stripe that runs out thin at both ends. */
const stripe = (points, r) => rope(points, (t) => r * Math.max(0.15, Math.sin(Math.PI * (0.06 + t * 0.9))), CROSS, 16);

/** Grey above, pale below, with no edge between. */
const coat = hide(COAT, [[PALE, (x, y, z) => Math.max((-0.09 - y) / 0.11, Math.min((z - 0.27) / 0.12, (0.06 - y) / 0.12))]]);
const grey = hide(COAT);

export function donkey() {
  return animal({
    measures: MEASURES,
    skull: SKULL,
    eyes: EYES,
    trunk(torso) {
      torso.add(part([0, 0, 0], [barrel(BARREL, coat)], [
        stripe([0.32, 0.22, 0.1, -0.05, -0.2, -0.34, -0.44].map((z) => onBarrel(BARREL, Math.PI, z)), 0.016),
        stripe([-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2].map((a) => onBarrel(BARREL, Math.PI + a, 0.19)), 0.015),
      ]));
      return part([0, 0.18, -0.05], [], [], torso);
    },
    neckAt: [0, 0.1, 0.33],
    neck(neck) {
      neck.add(part([0, 0, 0], [tube([[0.47, 0.07, 0.08, 0.02], [0.4, 0.097, 0.115, 0.008], [0.28, 0.103, 0.128, -0.006], [0.14, 0.116, 0.152, -0.012], [0.01, 0.128, 0.176, -0.024], [-0.1, 0.11, 0.14, -0.05]], grey, 16)], [
        // The mane stands up along the whole of his neck, in tufts.
        rope([[0, -0.02, -0.165], [0, 0.14, -0.18], [0, 0.31, -0.145], [0, 0.43, -0.075]], (t) => 0.028 + Math.sin(t * Math.PI) * 0.02, DARK, 14),
        ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ball([0, 0.01 + i * 0.063, -0.205 + Math.max(0, i - 3) * 0.027], [0.028, 0.075, 0.042], DARK, (v, u) => { v.x *= 1 - Math.max(0, u.y) * 0.7; v.z *= 1 - Math.max(0, u.y) * 0.7; }, [-0.85 + i * 0.07, 0, (i % 2 ? 0.16 : -0.16)])),
      ]));
    },
    headAt: [0, 0.4, 0.02],
    head(head) {
      head.add(part([0, 0, 0], [
        ball([0, 0.11, 0.02], [0.19, 0.185, 0.18], COAT),
        ball([0, 0.04, 0.17], [0.135, 0.125, 0.17], COAT),
        ball([0, 0.005, 0.29], [0.137, 0.112, 0.112], PALE),
      ], [
        // Pale rings round his eyes.
        ...[-1, 1].map((s) => {
          const face = onFace(SKULL, s * EYES.at[0], EYES.at[1]);
          return ball([s * EYES.at[0], EYES.at[1], face.z - 0.02], [0.062, 0.07, 0.02], PALE, null, [face.pitch, face.yaw, 0]);
        }),
        ...[-1, 1].map((s) => ball([s * 0.055, 0.035, 0.39], [0.026, 0.036, 0.016], DARK, null, [0, s * 0.3, s * 0.3])),
        // A forelock between the ears.
        ...[[0, 0.28, 0.09, 0.7, 0], [0.05, 0.27, 0.07, 0.55, -0.55], [-0.05, 0.27, 0.07, 0.55, 0.55]].map(([x, y, z, a, c]) => ball([x, y, z], [0.032, 0.085, 0.03], DARK, (v, u) => { v.x *= 1 - Math.max(0, u.y) * 0.8; }, [a, 0, c])),
      ]));
      return [1, -1].map((s) => part([s * 0.11, 0.26, -0.03], [
        ball([s * 0.048, 0.2, -0.005], [0.068, 0.235, 0.036], COAT, (v, u) => { v.x *= 1 - Math.max(0, u.y) * 0.5; }, [0, 0, -s * 0.23]),
      ], [
        ball([s * 0.05, 0.2, 0.025], [0.038, 0.17, 0.014], INNER, (v, u) => { v.x *= 1 - Math.max(0, u.y) * 0.55; }, [0, 0, -s * 0.23]),
        ball([s * 0.093, 0.415, -0.005], [0.02, 0.042, 0.018], DARK, null, [0, 0, -s * 0.23]),
      ], head));
    },
    jawAt: [0, -0.015, 0.13],
    jaw(jaw) {
      jaw.add(part([0, 0, 0], [ball([0, -0.04, 0.13], [0.105, 0.05, 0.13], PALE)], [
        ball([0, -0.012, 0.13], [0.082, 0.022, 0.11], '#7a2630'),
        ball([0, -0.004, 0.12], [0.05, 0.018, 0.08], '#f08a86'),
        ball([0.028, 0.002, 0.23], [0.022, 0.028, 0.012], '#fffdf2'),
        ball([-0.028, 0.002, 0.23], [0.022, 0.028, 0.012], '#fffdf2'),
      ]));
      return null;
    },
    tailAt: [0, 0.07, -0.465],
    tail: [0, 1, 2, 3, 4].map((i) => (piece) => {
      if (i < 4) return [0, -0.092, -0.027 + i * 0.007];
      piece.add(part([0, 0, 0], [ball([0, -0.07, 0], [0.055, 0.1, 0.052], DARK, (v, u) => { v.x *= 1 - Math.max(0, -u.y) * 0.5; v.z *= 1 - Math.max(0, -u.y) * 0.5; })], [ball([0.016, -0.15, 0], [0.026, 0.065, 0.026], DARK, null, [0, 0, 0.35])]));
      return [0, -0.15, 0];
    }),
    tailSkin: {
      skin: tube([[0.03, 0.02, 0.02, 0.012], [0, 0.04, 0.04, 0], [-0.092, 0.027, 0.027, -0.027], [-0.184, 0.023, 0.023, -0.047], [-0.276, 0.021, 0.021, -0.06], [-0.37, 0.024, 0.024, -0.066], [-0.41, 0.012, 0.012, -0.066]], grey, 8),
      long: 0.092,
      along: (_x, y) => -y,
    },
    leg(front) {
      const [a, c] = front ? MEASURES.fore : MEASURES.hind;
      const colour = hide(COAT, [[SHIN, (_x, y) => (-a * 0.75 - y) / (a * 0.3)]]);
      // Broad at the haunch and the shoulder, a knob at the joint, thin below, and a tuft over the hoof.
      const top0 = front
        ? [[0.08, 0.04, 0.06], [0.01, 0.082, 0.112], [-a * 0.3, 0.07, 0.095], [-a * 0.62, 0.052, 0.064]]
        : [[0.09, 0.045, 0.08], [0.01, 0.09, 0.158], [-a * 0.3, 0.085, 0.135, 0.008], [-a * 0.62, 0.06, 0.085, 0.006]];
      // One skin from the haunch to the hoof. It has a line from where it leaves the body.
      const [top, shank] = cut(tube([...top0, [-a * 0.86, 0.044, 0.05], [-a, 0.047, 0.054, front ? 0.006 : -0.01], [-a - c * 0.2, 0.036, 0.04],
        [-a - c * 0.76, 0.034, 0.036], [-a - c * 0.92, 0.046, 0.048, 0.006], [-a - c - 0.012, 0.042, 0.046, 0.012]], colour, 12), -a * 0.58);
      return {
        top: [top],
        shank: [shank],
        // A hoof is a blunt cone: flat on the ground and wider there than above.
        foot: [rod([0, -0.034, 0.014], 0.068, 0.086, HOOF, { top: 0.046, sides: 14 })],
      };
    },
  }, habit);
}
