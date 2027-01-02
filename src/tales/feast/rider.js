/**
 * @file Cinderella looking out of both windows of the coach: the head she has everywhere else, with her
 * bun and her leaves, and a hand to wave with.
 */

import { Group } from 'three';
import { ball, flat, loop, rope, solid } from '../../render/figures/shapes.js';
import { leaf } from './figures.js';

const SKIN = '#ffdcbf';
const HAIR = '#4a2a1e';
const GOLD = '#d99c2e';
const SHINE = ['#ffe58a', '#f7cf52', '#c8d86a'];
const INK = '#1d3b40';
/** The head is built as large as on a person, and made small enough for a window. */
const R = 0.4;
const SMALL = 0.31;
/** How far the face is from the middle of the head, at this height. */
const front = (x, y, out = 0.006) => Math.sqrt(Math.max(0, 1 - (x / R) ** 2 - ((y - 0.36) / (R * 0.95)) ** 2)) * R * 0.92 + out;

function head() {
  const g = new Group();
  const inked = [
    ball([0, 0.36, 0], [R, R * 0.95, R * 0.92], SKIN),
    ball([0, 0.42, -0.05], [R * 1.07, R * 0.98, R], HAIR, (v, u) => {
      if (u.z > 0.2 && u.y < 0.55) v.z = R * 0.2;
    }),
    ball([0.13, 0.67, 0.22], [0.24, 0.1, 0.13], HAIR, null, [0.5, 0.3, -0.35]),
    ball([-0.16, 0.66, 0.22], [0.2, 0.1, 0.13], HAIR, null, [0.5, -0.3, 0.4]),
    ball([0, 0.76, -0.1], [0.19, 0.17, 0.19], HAIR),
    ball([0, 0.9, -0.12], [0.1, 0.09, 0.1], HAIR),
    // Her shoulders, in the gold of her gown.
    ball([0, -0.07, -0.08], [0.36, 0.14, 0.2], GOLD),
  ];
  const plain = [
    ...Array.from({ length: 9 }, (_, i) => {
      const a = -1.5 + (i / 8) * 3;
      return leaf([Math.sin(a) * 0.35, 0.69 - Math.abs(a) * 0.035, Math.cos(a) * 0.28 + 0.03], a, 0.085, SHINE[i % 3], i % 2 ? 0.9 : -0.9);
    }),
    flat([0, 0.735, 0.3], [0.04, 0.04, 0.025], '#ff9d7a'),
    flat([0, 0.31, front(0, 0.31, -0.005)], [0.042, 0.036, 0.042], '#eba98a'),
    ...[-1, 1].flatMap((s) => [
      flat([s * 0.235, 0.255, front(0.235, 0.255)], [0.066, 0.042, 0.02], '#f39a8b', [0, s * 0.62, 0]),
      flat([s * 0.145, 0.39, front(0.145, 0.39)], [0.058, 0.076, 0.03], INK, [0, s * 0.34, 0]),
      flat([s * 0.145 + 0.018, 0.418, front(0.145, 0.418, 0.032)], [0.021, 0.024, 0.01], '#ffffff'),
      rope([-0.06, 0, 0.06].map((d, i) => [s * 0.15 + d, i === 1 ? 0.52 : 0.5, front(0.15, 0.5, 0.016)]), 0.016, HAIR, 5),
    ]),
    rope([[-0.095, 0.215], [-0.045, 0.18], [0.045, 0.18], [0.095, 0.215]].map(([x, y]) => [x, y, front(x, y, 0.01)]), 0.018, '#8a3b35', 8),
  ];
  g.add(solid(inked, plain));
  g.scale.setScalar(SMALL);
  g.position.set(0, -0.36 * SMALL, 0);
  return g;
}

/** A hand beside the face, about its wrist. */
function hand(side) {
  const g = new Group();
  g.add(solid([
    rope([[0, -0.01, 0], [0, 0.04, 0.004]], 0.022, GOLD, 4),
    ball([0, 0.075, 0.006], [0.032, 0.04, 0.02], SKIN),
    ball([-side * 0.03, 0.062, 0.008], [0.012, 0.022, 0.012], SKIN),
    loop([0, 0.022, 0.002], 0.021, 0.007, '#f4d384', { rot: [Math.PI / 2, 0, 0], seg: [3, 10] }),
  ]));
  return g;
}

/**
 * @param {number} x how far her face is from the middle of the coach, to each side
 * @param {number} y @param {number} z the middle of the windows
 */
export function rider(x, y, z) {
  const group = new Group();
  const hands = [-1, 1].map((s) => {
    const at = new Group();
    at.position.set(s * x, y, z);
    at.rotation.y = (s * Math.PI) / 2;
    const one = hand(s);
    one.position.set(s * 0.13, -0.11, 0.07);
    at.add(head(), one);
    group.add(at);
    return one;
  });
  return { group, hands };
}
