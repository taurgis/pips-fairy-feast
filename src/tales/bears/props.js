/**
 * @file What only a game shows: the cushion of moss off the roof, the icicle, round cheeks, a bird, the cloud
 * with what she dreams, and the last blob of porridge.
 */

import { Group } from 'three';
import { ball, finely, flat, loop, placed, plank, rod, rope, solid } from '../../render/figures/shapes.js';

export function moss() {
  return solid([[0, 0, 0, 0.17], [-0.15, -0.04, 0.02, 0.12], [0.16, -0.03, 0, 0.13], [0.02, 0.07, -0.03, 0.11]].map(([x, y, z, r], i) => ball([x, y, z], [r, r * 0.7, r], ['#6fae4e', '#83c05c', '#97cc66', '#5f9e4a'][i])));
}

export function icicle() {
  // Three drips of ice from the rim, and rime along it: cold, and no spoon.
  return solid([
    ...[[0, 0.13, 0], [-0.065, 0.075, -0.012], [0.062, 0.095, -0.008]].map(([x, long, z]) => rod([x, -long / 2, z], 0.004, long, '#d6f1ff', { top: 0.026, sides: 8 })),
    ...[-0.1, -0.05, 0, 0.05, 0.1].map((x, i) => ball([x, 0.006 - x * x * 0.6, -x * x * 2.2], [0.034, 0.018 + (i % 2) * 0.006, 0.026], '#f2fbff')),
  ], [flat([-0.008, -0.035, 0.024], [0.005, 0.025, 0.004], '#ffffff')]);
}

/** Two round, red cheeks; each is put in its place on her face. */
export function cheeks() {
  const g = new Group();
  for (let i = 0; i < 2; i += 1) g.add(solid([], [ball([0, 0, 0], [0.12, 0.1, 0.085], '#f58c80'), flat([-0.03, 0.035, 0.075], [0.025, 0.018, 0.01], '#ffd3cc')]));
  return g;
}

/** A small blue bird that goes along. Its wings beat about their roots. */
export function bird() {
  const g = new Group();
  const wings = [1, -1].map((s) => {
    const wing = placed(solid([ball([-0.02, 0, s * 0.08], [0.07, 0.018, 0.09], '#3f7fc4')]), 0, 0.03, s * 0.05);
    g.add(wing);
    return wing;
  });
  g.add(solid([
    ball([0, 0, 0], [0.11, 0.09, 0.08], '#5aa0e0'),
    ball([0.09, 0.07, 0], 0.065, '#5aa0e0'),
    ball([-0.12, 0.02, 0], [0.07, 0.02, 0.04], '#3f7fc4', null, [0, 0, -0.4]),
  ], [
    ball([0.03, -0.04, 0.02], [0.07, 0.045, 0.065], '#fff0d6'),
    rod([0.165, 0.06, 0], 0.022, 0.06, '#e2a43b', { axis: 'x', top: 0.002, rot: [0, 0, -Math.PI / 2] }),
    ...[-1, 1].map((s) => flat([0.115, 0.095, s * 0.055], [0.014, 0.017, 0.008], '#1d3b40')),
  ]));
  g.userData = { wings };
  return g;
}

/** A cloud of what she dreams, with a picture for each bear and two bubbles down to her head. */
export function dreamCloud() {
  const g = new Group();
  const white = '#fdfbff';
  g.add(solid([
    ...[[-0.6, -0.05, 0.34], [-0.28, 0.2, 0.4], [0.18, 0.24, 0.42], [0.58, 0.04, 0.36], [0.3, -0.18, 0.38], [-0.22, -0.2, 0.36]].map(([x, y, r]) => ball([x, y, -0.12], [r, r * 0.82, 0.16], white, null, null, finely([18, 12]))),
    ball([0.08, -0.6, -0.05], [0.11, 0.09, 0.06], white),
    ball([0.15, -0.81, -0.05], [0.065, 0.055, 0.04], white),
  ]));
  // Thunder: a dark cloud and lightning.
  const rain = new Group();
  rain.add(solid([[-0.3, 0.2, 0.15], [-0.08, 0.26, 0.19], [0.17, 0.2, 0.15]].map(([x, y, r]) => ball([x, y, 0.08], [r, r * 0.75, 0.09], '#6f7a99'))));
  const bolts = [-0.24, 0.12, 0.42].map((x) => {
    const bolt = solid([], [flat([0.035, 0.06, 0], [0.028, 0.085, 0.012], '#ffd24d', [0, 0, -0.5]), flat([-0.02, -0.06, 0], [0.024, 0.085, 0.012], '#ffd24d', [0, 0, -0.5]), flat([0.008, 0, 0], [0.06, 0.02, 0.012], '#ffd24d')]);
    bolt.position.set(x, -0.04, 0.16);
    rain.add(bolt);
    return bolt;
  });
  // Wind: her bed sails along on it.
  const gust = new Group();
  gust.add(solid(
    [plank([0.02, -0.14, 0.12], [0.62, 0.11, 0.2], '#c78a52', 0.03), plank([-0.3, -0.04, 0.12], [0.07, 0.34, 0.22], '#a86f45', 0.02), ball([0.05, -0.07, 0.16], [0.24, 0.085, 0.12], '#e2a43b'), ball([-0.19, -0.02, 0.18], 0.085, '#f7d2b0')],
    [...[-0.26, -0.3, -0.36].map((y, i) => rope([[-0.55 + i * 0.1, y, 0.14], [-0.1, y - 0.03, 0.14], [0.3, y + 0.01, 0.14], [0.42 - i * 0.05, y + 0.08, 0.14]], 0.016, '#8ecbe6', 12)), ball([-0.19, 0.05, 0.18], [0.095, 0.05, 0.08], '#f2bd3c')],
  ));
  // A mouse in her nightcap, seen from the side: round ears, a pointed snout, whiskers and a long tail.
  const mouse = new Group();
  const fur = '#a9a3ab';
  const pink = '#f0a7b0';
  mouse.add(solid([
    ball([0.37, -0.1, 0.19], [0.17, 0.12, 0.11], fur),
    ball([0.19, 0, 0.23], [0.115, 0.105, 0.1], fur),
    ball([0.07, -0.035, 0.24], [0.11, 0.06, 0.06], fur, (v, u) => {
      if (u.x < 0) {
        v.y *= 1 + u.x * 0.75;
        v.z *= 1 + u.x * 0.75;
      }
    }),
    ball([0.15, 0.125, 0.22], [0.08, 0.085, 0.028], fur),
    ball([0.3, 0.12, 0.17], [0.085, 0.09, 0.028], fur),
    rope([[0.5, -0.13, 0.2], [0.64, -0.17, 0.2], [0.72, -0.07, 0.2], [0.66, 0.02, 0.2]], (t) => 0.022 - t * 0.012, pink, 14),
    ...[0.28, 0.45].map((x) => ball([x, -0.215, 0.25], [0.055, 0.028, 0.045], pink)),
    ball([0.23, 0.11, 0.25], [0.065, 0.045, 0.055], '#8fb8e8', null, [0, 0, -0.35]),
    ball([0.3, 0.135, 0.25], [0.055, 0.028, 0.035], '#8fb8e8', null, [0, 0, -0.7]),
    ball([0.355, 0.11, 0.26], 0.032, '#ffffff'),
  ], [
    flat([0.15, 0.125, 0.25], [0.045, 0.05, 0.012], pink),
    flat([0.3, 0.12, 0.2], [0.048, 0.055, 0.012], pink),
    flat([0.145, 0.03, 0.325], [0.022, 0.028, 0.012], '#1d3b40'),
    flat([0.152, 0.04, 0.338], [0.008, 0.009, 0.005], '#ffffff'),
    ball([-0.035, -0.04, 0.25], 0.028, '#e8637a'),
    ...[0.03, -0.015, -0.06].map((y, i) => rope([[0.06, -0.045, 0.3], [-0.09, y - 0.02 + i * 0.005, 0.33]], 0.005, '#6b6068', 4)),
  ]));
  // An umbrella, for a mouse in a thunderstorm.
  const brolly = new Group();
  brolly.add(solid([ball([0.26, 0.28, 0.24], [0.24, 0.12, 0.16], '#d8262f', (v, u) => {
    if (u.y < 0) v.y *= 0.15;
  }), rod([0.26, 0.17, 0.26], 0.014, 0.24, '#8a5434')], [loop([0.29, 0.05, 0.26], 0.03, 0.012, '#8a5434', { seg: [4, 8] })]));
  g.add(rain, gust, mouse, brolly);
  g.userData = { rain, gust, mouse, brolly, bolts };
  return g;
}

export function blob() {
  return solid([ball([0, 0, 0], [0.085, 0.065, 0.08], '#f1dca6'), ball([0.05, -0.035, 0.02], [0.04, 0.045, 0.04], '#f1dca6')], [flat([-0.02, 0.05, 0.04], [0.022, 0.012, 0.016], '#fff6e4')]);
}
