/**
 * @file The legs of a bear. On all four it walks as a bear does: the whole sole on the ground, one foot after
 * another, the front one of a side hard on the heels of the hind one, so that both legs of a side move nearly
 * together and the body rolls from side to side (docs/research.md). Upright it takes short waddling steps.
 * Knees and elbows follow from where the paw has to be, so that a paw on the ground stays where it is.
 */

import { gallop, two } from './pig-legs.js';
import { clamp, ease } from './shapes.js';

/** Lengths of the limbs and where they hang, in the figure's own numbers (scale 1). */
export const BEAR = Object.freeze({
  hip: 0.405,
  hipX: 0.175,
  thigh: 0.19,
  shin: 0.18,
  upper: 0.22,
  fore: 0.21,
  shoulder: Object.freeze([0.27, 0.43, 0.03]),
  head: Object.freeze([0, 0.55, 0.05]),
});

const { sin, cos, max, min } = Math;
/** The joint of a hind foot and of a wrist stand this far over the ground. */
const SOLE = 0.05;
const WRIST = 0.088;
/** How far one stride takes it, and the part of it that a paw is on the ground. */
export const STRIDE = 0.6;
const DOWN = 0.66;
const REACH = (STRIDE * DOWN) / 2;
/** When each paw comes down in a stride: left hind, left fore, right hind, right fore. */
const HIND = [0, 0.5];
const FRONT = [0.15, 0.65];
const walk = (land, lift) => ({ land, down: DOWN, from: REACH, to: -REACH, lift });
const HINDS = HIND.map((land) => walk(land, 0.075));
const FRONTS = FRONT.map((land) => walk(land, 0.085));

/** Goes over from one set of angles into another. */
const mix = (from, to, k) => (k <= 0 ? from : from.map((v, i) => v + (to[i] - v) * k));

/**
 * The hind legs: stepping upright, on all four, sitting or lying.
 * @param {any} b the bones
 * @param {{ four: number, lie: number, sit: number, floor: number, phase: number, came: number, walking: number,
 *   hipY: number, hop: number, stamp: number, live: number, t: number, feet: { x: number, z: number, y: number }[] }} now
 */
export function hindLegs(b, { four, lie, sit, floor, phase, came, walking, hipY, hop, stamp, live, feet, t }) {
  const air = hop > 0 ? min(1, hop * 14) : 0;
  const stands = (down, ahead, aside, toe) => {
    const [x, z, knee] = two(BEAR.thigh, BEAR.shin, down, ahead, -1, aside);
    return [x, z, knee, -x - knee + toe];
  };
  // The hips turn and shift as it walks; a paw on the ground stays where it is all the same.
  const yaw = b.body.rotation.y;
  const shift = b.body.position.x;
  const [c, s] = [cos(yaw), sin(yaw)];
  /** A place from under the hip at rest, as seen from the turned hip. */
  const from = (side, x, z) => {
    const dx = x + side * BEAR.hipX * (1 - c);
    const dz = z + side * BEAR.hipX * s;
    return [dx * c - dz * s, dx * s + dz * c];
  };
  b.legs.forEach((l, i) => {
    const foot = feet[i] ?? { x: 0, z: 0, y: 0 };
    const stamped = i === 0 ? stamp * 0.08 : 0;
    const down = max(0.05, hipY - SOLE - foot.y - stamped - air * 0.04);
    const [aside, ahead] = from(l.s, foot.x * (1 - air), foot.z - air * 0.04);
    let pose = stands(down, ahead, aside, air * 0.3 + foot.y * 3);
    if (four > 0) {
      const run = walking * live * ease((four - 0.5) * 2);
      const k = gallop(phase, HINDS[i], run, (b.contacts[i] ??= {}), came);
      // A hind foot lands a little behind where the hip is, under the rump.
      const [out, on] = from(l.s, -shift, k.z - 0.01);
      pose = mix(pose, stands(max(0.05, hipY - SOLE - k.y - air * 0.05), on, out, k.toe * 0.6), ease(four * 1.3));
    }
    // Asleep it lies curled, its knees drawn up to its belly.
    if (lie > 0) pose = mix(pose, [-1.95 - i * 0.2, 0, 1.7 + i * 0.15, 0.1], ease(lie));
    if (sit > 0) {
      // On a chair the shins hang; on the floor the legs stick out before it, soles to us.
      const hang = [-1.42, l.s * 0.22, 1.35 + sin(t * 1.7 + i * 1.9) * 0.12 * live, 0.1];
      const out = [-1.55, l.s * 0.34, 0.12, -0.2];
      pose = mix(pose, mix(hang, out, floor), ease(sit));
    }
    l.thigh.rotation.set(pose[0], 0, pose[1]);
    l.shin.rotation.x = pose[2];
    l.foot.rotation.x = pose[3];
  });
}

/**
 * On all four the arms are the front legs, the paws flat on the ground and turned a little in.
 * @param {any} b the bones
 * @param {{ four: number, phase: number, came: number, walking: number, hipY: number, hop: number, pitch: number, live: number }} now
 */
export function frontLegs(b, { four, phase, came, walking, hipY, hop, pitch, live }) {
  const [, sy, sz] = BEAR.shoulder;
  // First down through the knees, then over onto the paws.
  const over = ease((four - 0.15) / 0.7);
  b.arms.forEach(({ upper, fore, paw, s }, i) => {
    if (over <= 0) {
      paw.rotation.set(0, 0, 0);
      return;
    }
    const run = walking * live * ease((four - 0.5) * 2);
    const k = gallop(phase, FRONTS[i], run, (b.contacts[2 + i] ??= {}), came);
    // Where the wrist has to be, in the room, from the hips.
    const y = WRIST + k.y + (hop > 0 ? min(1, hop * 12) * 0.06 : 0) - hipY;
    const z = sy * sin(pitch) + sz * cos(pitch) + 0.02 + k.z;
    // And the same seen from the leaning back.
    const up = y * cos(pitch) + z * sin(pitch);
    const out = -y * sin(pitch) + z * cos(pitch);
    const [x, , elbow] = two(BEAR.upper, BEAR.fore, sy - up, out - sz, 1);
    const at = mix([upper.rotation.x, upper.rotation.z, fore.rotation.x], [x, 0.02 * s, elbow], over);
    upper.rotation.set(at[0], 0, at[1]);
    fore.rotation.x = at[2];
    // Flat on the ground, and curled back a moment as it is lifted.
    const curl = k.y > 0 ? clamp(k.y / 0.085) * 0.7 : 0;
    paw.rotation.set((-at[0] - at[2] - pitch + curl) * over, -s * 0.36 * over, 0, 'XYZ');
  });
}
