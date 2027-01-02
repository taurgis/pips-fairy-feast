/**
 * @file The clock of the castle: a face of cream with two eyes and two hands. It hangs large on the stairs,
 * where it strikes, and small on the wall of the hall, where her way home is on it before she looks up.
 */

import { Group } from 'three';
import { bake } from '../../../render/figures/bake.js';
import { ball, flat, loop, plank as block, rod, solid } from '../../../render/figures/shapes.js';

const GOLD = '#e8b23c';
/** Where the middle of the face is on the stairs. */
export const FACE = Object.freeze([1.9, 3.4, -2.72]);

/** The clock's face of cream with twelve marks, its two eyes and a little mouth. */
export function clock() {
  const [x, y, z] = FACE;
  const inked = [
    rod([x, y, z], 1.06, 0.16, '#8a5a32', { axis: 'z', sides: 28 }),
    rod([x, y, z + 0.06], 0.92, 0.08, '#fdf6e3', { axis: 'z', sides: 28 }),
    loop([x, y, z + 0.11], 0.97, 0.05, GOLD, { seg: [5, 32] }),
    ball([x, y + 1.16, z], [0.16, 0.14, 0.1], GOLD),
  ];
  const plain = [];
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    plain.push(block([x + Math.sin(a) * 0.76, y + Math.cos(a) * 0.76, z + 0.11], [0.045, i % 3 ? 0.08 : 0.16, 0.012], '#3a3148', 0.003, [0, 0, -a]));
  }
  return { inked, plain };
}

/** Hands round the middle of the clock: a short one and a long one, and the eyes above them. */
export function moving() {
  const [x, y, z] = FACE;
  const hand = (len, wide, colour) => {
    const g = new Group();
    g.position.set(x, y, z + 0.14);
    g.add(solid([block([0, len / 2 - 0.06, 0], [wide, len, 0.02], colour, 0.008), rod([0, len - 0.02, 0], wide * 0.85, wide * 1.5, colour, { top: 0.004, sides: 4 })]));
    return g;
  };
  // A short broad hand and a long thin one, each with a point, so that they are told apart by shape.
  const hour = hand(0.46, 0.11, '#3a3148');
  const minute = hand(0.72, 0.055, '#b8404a');
  const eyes = new Group();
  // Under the middle, where the hands do not cross them at eleven and twelve.
  eyes.position.set(x, y - 0.26, z + 0.14);
  for (const s of [-1, 1]) eyes.add(solid([], [flat([s * 0.26, 0, 0], [0.13, 0.16, 0.02], '#ffffff'), flat([s * 0.26, -0.01, 0.018], [0.065, 0.085, 0.012], '#23282c'), flat([s * 0.26 + 0.02, 0.04, 0.032], [0.022, 0.022, 0.006], '#ffffff')]));
  const holder = new Group();
  holder.add(hour, minute, eyes);
  const tree = bake(holder);
  return { object: tree.object, hour: tree.bone(hour), minute: tree.bone(minute), eyes: tree.bone(eyes) };
}

/**
 * The same clock, small, for a wall.
 * @param {[number, number, number]} at @param {number} size of one as large as on the stairs
 */
export function wallClock(at, size) {
  const face = clock();
  const m = moving();
  const g = new Group();
  g.add(solid(face.inked, face.plain), m.object);
  g.scale.setScalar(size);
  g.position.set(at[0] - FACE[0] * size, at[1] - FACE[1] * size, at[2] - FACE[2] * size);
  return {
    group: g,
    /** @param {number} hours such as 11.9 for a few minutes before twelve */
    time(hours) {
      m.minute.rotation.z = -(hours % 1) * Math.PI * 2;
      m.hour.rotation.z = -(hours / 12) * Math.PI * 2;
    },
  };
}
