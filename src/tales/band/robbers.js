/**
 * @file The three robbers of Bremen: a big round one with a moustache, a long thin one with a pointed beard,
 * and a small one with a red kerchief. No weapon and no mask: they are only three men who keep what is not
 * theirs, and they run when they are frightened.
 */

import { collar, hips, neck, sleeves } from '../../render/figures/clothes.js';
import { person } from '../../render/figures/people.js';
import { ball, flat, loop, rod } from '../../render/figures/shapes.js';

/** Light, or the new look makes their chins brown. */
const SKIN = '#ffdcbf';

/** A patch sewn on a coat, with its stitches. */
function patch([x, y, z], colour, turn) {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  return [
    flat([x, y, z], [0.07, 0.06, 0.016], colour, [0, x, turn]),
    ...[[-1, 0], [1, 0], [0, -1], [0, 1]].map(([i, j]) => flat([x + i * 0.062 * c - j * 0.052 * s, y + i * 0.062 * s + j * 0.052 * c, z + 0.016], [0.008, 0.022, 0.004], '#f3e3c2', [0, x, turn + (i ? Math.PI / 2 : 0)])),
  ];
}

/** A coat with a belt, and trousers under it. */
function man({ height, coat, trousers, shirt, head, torso = [], manner }) {
  return person({
    height,
    skin: SKIN,
    dress: coat,
    short: true,
    socks: trousers,
    shoes: '#3a2a20',
    boots: true,
    manner,
    wear: {
      head,
      torso: [
        ...neck(SKIN, coat, 0.3),
        ...collar(shirt),
        ...hips(trousers, 0.25),
        loop([0, 0.4, 0], 0.31, 0.035, '#3a2a20', { rot: [Math.PI / 2, 0, 0] }),
        flat([0, 0.4, 0.325], [0.07, 0.06, 0.02], '#d9b24a'),
        ...torso,
      ],
    },
    also: ({ arms }) => sleeves(arms, coat, 1.05),
  });
}

const nose = (r) => ball([0, 0.31, 0.38], [r, r * 0.9, r], '#e8a58c');

export function big() {
  const hair = '#7a3f1f';
  const hat = '#4a5866';
  return man({
    height: 1.14,
    coat: '#5d6f80',
    trousers: '#54453a',
    shirt: '#e9d9b8',
    manner: { quick: 0.85, stride: 0.6, out: 0.35 },
    head: [
      nose(0.075),
      // A moustache as wide as a broom.
      ...[-1, 1].flatMap((s) => [
        ball([s * 0.1, 0.235, 0.37], [0.12, 0.05, 0.05], hair, null, [0, 0, s * -0.3]),
        ball([s * 0.22, 0.2, 0.31], [0.07, 0.035, 0.035], hair, null, [0, s * 0.5, s * -0.7]),
        ball([s * 0.36, 0.33, 0.06], [0.07, 0.12, 0.08], hair),
      ]),
      // A round hat with a brim.
      ball([0, 0.68, -0.03], [0.34, 0.2, 0.34], hat),
      rod([0, 0.64, -0.03], 0.47, 0.035, hat, { sides: 18 }),
      loop([0, 0.675, -0.03], 0.335, 0.03, '#a8402f', { rot: [Math.PI / 2, 0, 0] }),
    ],
    torso: [
      ball([0, 0.44, 0.05], [0.37, 0.28, 0.33], '#5d6f80'),
      ...[0, 1, 2].map((i) => flat([0, 0.6 - i * 0.09, 0.365 - Math.abs(i - 1.5) * 0.02], [0.028, 0.028, 0.012], '#d9b24a')),
      ...patch([-0.18, 0.55, 0.33], '#b07c3c', 0.25),
      ...patch([0.2, 0.44, 0.34], '#8a5a72', -0.2),
    ],
  });
}

export function thin() {
  const hair = '#2f2622';
  const hat = '#5f6b3a';
  const actor = man({
    height: 1.22,
    coat: '#6f7c48',
    trousers: '#6d5a78',
    shirt: '#d9c7a4',
    manner: { quick: 1.1, stride: 0.7 },
    head: [
      nose(0.055),
      // A pointed beard and a thin moustache.
      ball([0, 0.06, 0.25], [0.1, 0.17, 0.09], hair, (v, u) => { const k = 1 + Math.min(0, u.y) * 0.75; v.x *= k; v.z *= k; }),
      ...[-1, 1].map((s) => ball([s * 0.11, 0.245, 0.37], [0.1, 0.022, 0.025], hair, null, [0, 0, s * 0.35])),
      // A tall soft hat that has flopped over.
      rod([0, 0.65, -0.02], 0.45, 0.035, hat, { sides: 18 }),
      rod([0, 0.76, -0.04], 0.3, 0.2, hat, { top: 0.22, sides: 14 }),
      ball([0.08, 0.9, -0.08], [0.24, 0.11, 0.2], hat, null, [0, 0, -0.45]),
      ball([-0.24, 0.79, 0.12], [0.04, 0.13, 0.02], '#d2502f', null, [0, 0, 0.4]),
    ],
    torso: [...patch([0.13, 0.57, 0.3], '#b4573f', 0.3), ...patch([-0.12, 0.3, 0.29], '#4f7486', -0.25)],
  });
  // Long and thin.
  actor.group.scale.set(actor.group.scale.x * 0.82, actor.group.scale.y * 1.02, actor.group.scale.z * 0.82);
  return actor;
}

export function small() {
  const hair = '#c06a2a';
  const cloth = '#c23f36';
  return man({
    height: 0.9,
    coat: '#c0913c',
    trousers: '#3f5a66',
    shirt: '#f2e3c2',
    manner: { quick: 1.25, stride: 0.52, out: 0.25 },
    head: [
      nose(0.09),
      ...[-1, 1].map((s) => ball([s * 0.35, 0.3, 0.07], [0.09, 0.13, 0.1], hair)),
      ball([0, 0.07, 0.24], [0.19, 0.08, 0.11], hair),
      // A kerchief knotted at the back, with two ends.
      ball([0, 0.6, -0.05], [0.43, 0.25, 0.42], cloth, (v, u) => { if (u.y < -0.2) v.y = -0.05; }),
      ...[-1, 1].map((s) => ball([s * 0.09, 0.53, -0.45], [0.05, 0.12, 0.035], cloth, null, [0.5, 0, s * 0.6])),
      ...[[-0.2, 0.74, 0.22], [0.08, 0.8, 0.18], [0.27, 0.68, 0.2]].map((c) => flat(c, [0.028, 0.028, 0.016], '#f6ead2')),
    ],
    torso: [...patch([0.15, 0.52, 0.31], '#5d7a48', -0.3)],
  });
}
