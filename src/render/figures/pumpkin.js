/**
 * @file The pumpkin that Hans and Gretel's Pip is given, and the face that is cut into it in the town
 * musicians: two eyes and a mouth, with light inside. A face is four small numbers, so that the save can
 * keep it.
 */

import { BufferAttribute, BufferGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial } from 'three';
import { ball, rod, rope, solid } from './shapes.js';

const RIBS = Array.from({ length: 7 }, (_, i) => {
  const a = (i / 7) * Math.PI * 2;
  return [Math.sin(a) * 0.24, Math.cos(a) * 0.24];
});
const [HIGH, WIDE] = [0.36, 0.27];

/** A pumpkin nearly as large as Pip. Its origin is on the ground. */
export function pumpkin() {
  return solid([
    ...RIBS.map(([x, z], i) => ball([x, HIGH, z], [WIDE, HIGH, WIDE], i % 2 ? '#ee8a2d' : '#f59b3f')),
    rod([0, 0.76, 0], 0.07, 0.18, '#5a8a3c', { top: 0.05, rot: [0, 0, 0.2] }),
    rope([[0.02, 0.8, 0], [0.18, 0.9, 0.05], [0.3, 0.82, 0.1], [0.27, 0.74, 0.12]], 0.02, '#7aa84a', 12),
  ]);
}

/** Where its front is at this height and this far aside: the rib that sticks out most. */
export function skin(x, y) {
  let most = 0;
  for (const [cx, cz] of RIBS) {
    const left = 1 - ((x - cx) / WIDE) ** 2 - ((y - HIGH) / HIGH) ** 2;
    if (left > 0) most = Math.max(most, cz + WIDE * Math.sqrt(left));
  }
  return most;
}

/** Eyes: round, a triangle, happily shut. Mouths: a smile, a wide grin, with teeth, round. */
export const EYES = 3;
export const MOUTHS = 4;
/** The face of the sketch: what is there when nobody draws one. */
export const PLAIN_FACE = Object.freeze([1, 1, 0, 50]);

const dome = (u) => Math.sqrt(Math.max(0, 1 - u * u));
const tooth = (u) => Math.abs((((u % 1) + 1) % 1) - 0.5) * 2;

/** Upper and lower edge of each cut, across from -1 to 1. */
const EYE = [
  [(u) => 0.075 * dome(u), (u) => -0.075 * dome(u)],
  [(u) => -0.05 + 0.14 * (1 - Math.abs(u)), () => -0.05],
  [(u) => 0.07 * (1 - u * u), (u) => 0.012 * (1 - u * u) - 0.012],
];
const smile = (u) => 0.08 * u * u - 0.03;
const MOUTH = [
  [(u) => smile(u) + 0.008, (u) => smile(u) - 0.075 * (1 - u * u) - 0.008],
  [(u) => 0.035 * u * u + 0.012, (u) => 0.035 * u * u + 0.012 - 0.15 * dome(u)],
  [(u) => smile(u) + 0.015 - 0.035 * tooth(u * 1.5 + 0.25) * (1 - u * u), (u) => smile(u) - 0.085 * (1 - u * u) + 0.03 * tooth(u * 1.5 + 0.75) * (1 - u * u)],
  [(u) => 0.085 * dome(u), (u) => -0.085 * dome(u)],
];

const LIGHT = new MeshBasicMaterial({ color: '#ffe06a', toneMapped: false, side: DoubleSide });

/** One cut, laid on the skin of the pumpkin. */
function cut([top, bottom], cx, cy, w) {
  const [across, down] = [16, 4];
  const points = [];
  for (let i = 0; i <= across; i += 1) {
    const u = (i / across) * 2 - 1;
    for (let j = 0; j <= down; j += 1) {
      const y = cy + bottom(u) + (top(u) - bottom(u)) * (j / down);
      const x = cx + u * w;
      points.push(x, y, skin(x, y) + 0.022);
    }
  }
  const index = [];
  for (let i = 0; i < across; i += 1) {
    for (let j = 0; j < down; j += 1) {
      const a = i * (down + 1) + j;
      index.push(a, a + down + 1, a + down + 2, a, a + down + 2, a + 1);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
  geometry.setIndex(index);
  return new Mesh(geometry, LIGHT);
}

/** @param {number} side -1 left as it is seen, 1 right @param {number} kind */
export const eyeCut = (side, kind) => cut(EYE[kind % EYES], side * 0.15, 0.47, 0.085);
/** @param {number} kind @param {number} wide 0 to 99 */
export const mouthCut = (kind, wide) => cut(MOUTH[kind % MOUTHS], 0, 0.27, kind % MOUTHS === 3 ? 0.075 : 0.13 + (wide / 99) * 0.09);

/** The whole face; a save without one gives that of the sketch. @param {readonly number[]} [face] */
export function faceCuts(face) {
  const [left, right, mouth, wide] = face?.length === 4 ? face : PLAIN_FACE;
  const g = new Group();
  g.add(eyeCut(-1, left), eyeCut(1, right), mouthCut(mouth, wide));
  return g;
}
