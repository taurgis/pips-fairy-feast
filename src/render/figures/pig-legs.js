/**
 * @file The legs of a pig. The knee and elbow follow from where the trotter has to be, so that a foot
 * stands still on the ground until it steps (pig-steps.js). Upright it walks on two; on all four it gallops:
 * stretched out, then all four drawn in under the belly and off the ground. From one way of standing to
 * another is not a switch: both are worked out and the legs go over from one into the other.
 */

import { clamp, ease } from './shapes.js';

/** Lengths of the limbs and where they hang, in the figure's own numbers (scale 1). */
export const PIG = Object.freeze({
  hip: 0.285,
  hipX: 0.13,
  thigh: 0.13,
  shin: 0.12,
  upper: 0.14,
  fore: 0.13,
  shoulder: [0.235, 0.34, 0.04],
  head: [0, 0.44, 0.02],
});

const { sin, cos, max, min, atan2, hypot, acos, floor, PI } = Math;
const frac = (v) => v - floor(v);
/** The joint of a foot stands this far over the ground. */
const SOLE = 0.05;
/**
 * The gallop, one stride from 0 to 1: the hind pair lands and pushes off, then the front pair, and then all
 * four are off the ground, drawn in under the belly. `land` is when a foot comes down, `down` how long it
 * stays, `from` and `to` how far ahead of its joint it lands and leaves.
 */
const HIND = { land: 0.15, down: 0.33, from: 0.17, to: -0.24, lift: 0.17 };
const FRONT = { land: 0.52, down: 0.31, from: 0.24, to: -0.15, lift: 0.17 };
/** The second foot of a pair follows the first by this much of a stride. */
const APART = 0.07;
/** How much longer the legs are when stretched out to run. */
const LONGER = Object.freeze({ hind: 0.6, front: 0.55 });

/**
 * How two pieces turn so that their end comes `down` below and `ahead` of where they hang, and `aside`.
 * `bend`: -1 the joint goes forward (a knee), 1 backward (an elbow).
 * @returns {number[]} the upper piece about x and z, and the lower about x
 */
export function two(a, c, down, ahead, bend, aside = 0) {
  const d = clamp(hypot(down, ahead, aside), 0.04, a + c - 0.002);
  const to = -atan2(ahead, hypot(down, aside));
  const open = acos(clamp((a * a + d * d - c * c) / (2 * a * d), -1, 1));
  const fold = PI - acos(clamp((a * a + c * c - d * d) / (2 * a * c), -1, 1));
  return [to + bend * open, atan2(aside, down), -bend * fold];
}

/**
 * Where a foot is in the gallop, `run` being how much of one it is. While it is on the ground it goes back
 * exactly as far as the pig came on, so that it stays where it landed.
 * @param {{ on?: boolean, far?: number, z?: number, left?: number }} memory of this foot
 * @param {number} came how far the pig has come, in its own numbers
 */
export function gallop(phase, { land, down, from, to, lift }, run, memory, came) {
  const ph = frac(phase - land);
  if (ph < down) {
    if (!memory.on || came < memory.far) Object.assign(memory, { on: true, far: came, z: (from + ((to - from) * ph) / down) * run });
    memory.left = clamp(memory.z - (came - memory.far), to * 1.25, from * 1.25);
    return { z: memory.left, y: 0, toe: max(0, ph / down - 0.7) * run };
  }
  memory.on = false;
  const u = (ph - down) / (1 - down);
  const start = memory.left ?? to * run;
  // Through the air it swings on backward a moment, forward, and is already coming back as it lands: so it
  // leaves the ground and meets it without sliding over it.
  const pace = ((to - from) / down) * (1 - down) * run;
  const swung = start + (from * run - start) * u * u * (3 - 2 * u) + pace * u * (1 - u) * (1 - 2 * u);
  return { z: swung, y: max(0, sin(PI * u)) ** 0.6 * lift * run, toe: 0.6 * (1 - u) * run };
}

/** Goes over from one set of angles into another. */
const mix = (from, to, k) => (k <= 0 ? from : from.map((v, i) => v + (to[i] - v) * k));

/**
 * The hind legs: walking upright, sitting, lying, or the back pair of the gallop.
 * @param {any} b the bones
 * @param {{ kick: number, t: number, four: number, lie: number, sit: number, phase: number, came: number, walking: number, hipY: number, hop: number,
 *   stamp: number, live: number, feet: { x: number, z: number, y: number }[] }} now
 */
export function legs(b, { four, lie, sit, phase, came, walking, hipY, hop, stamp, live, feet, kick, trail = 0, t }) {
  // Stretched to run, and let out a little on a seat, or nothing of them is seen under its tummy.
  const long = 1 + LONGER.hind * four + 0.5 * sit;
  const [a, c] = [PIG.thigh * long, PIG.shin * long];
  const air = hop > 0 ? min(1, hop * 14) : 0;
  // Each of the four ways: thigh about x and z, shin about x, and the foot about x.
  const stands = (down, ahead, aside, toe) => {
    const [x, z, knee] = two(a, c, down, ahead, -1, aside);
    return [x, z, knee, -x - knee + toe];
  };
  b.legs.forEach((l, i) => {
    l.shin.position.y = -a;
    l.foot.position.y = -c;
    const foot = feet[i];
    const stamped = i === 0 ? stamp * 0.09 : 0;
    const down = max(0.05, hipY - SOLE - foot.y - stamped - air * 0.05);
    let pose = stands(down, foot.z - air * 0.04, foot.x * (1 - air), air * 0.4 + foot.y * 4);
    if (four > 0) {
      const run = walking * live * ease((four - 0.5) * 2);
      const k = gallop(phase - i * APART, HIND, run, (b.contacts[i] ??= {}), came);
      pose = mix(pose, stands(max(0.05, hipY - SOLE - k.y - air * 0.05), k.z - air * 0.04, 0, k.toe + air * 0.4), ease(four * 1.3));
    }
    if (lie > 0) pose = mix(pose, [-1.15 - i * 0.2, 0, 0.3 + i * 0.2, 0.25], ease(lie));
    // On a seat the knees are apart and the shins hang and swing a little.
    if (sit > 0) pose = mix(pose, [-1.3 + trail * 1.7, l.s * 0.5, 1.3 - trail * 0.7 + sin(t * 2.1 + i * 1.8) * 0.3 * live, 0.25], ease(sit));
    if (kick > 0) {
      const paddle = sin(t * 11 + i * PI) * kick;
      pose = [pose[0] + paddle * 0.55, pose[1], pose[2] + (1 - paddle) * 0.4 * kick, pose[3]];
    }
    l.thigh.rotation.set(pose[0], 0, pose[1]);
    l.shin.rotation.x = pose[2];
    l.foot.rotation.x = pose[3];
  });
}

/**
 * On all four the arms reach the ground: the front pair of the gallop, gone over into from where they hang.
 */
export function legsFour(b, { four, phase, came, walking, hipY, hop, pitch, reach = 0 }) {
  const [, sy, sz] = PIG.shoulder;
  const long = 1 + LONGER.front * four;
  // First down through the knees, then over onto the hands.
  const over = ease((four - 0.15) / 0.7);
  b.arms.forEach(({ upper, fore, paw }, i) => {
    fore.position.y = -PIG.upper * long;
    paw.position.y = -(PIG.fore + 0.012) * long;
    // A stretched arm keeps its trotter the shape it was.
    upper.scale.y = 1 + reach;
    paw.scale.y = 1 / (1 + reach);
    if (over <= 0) return;
    const run = walking * ease((four - 0.5) * 2);
    const k = gallop(phase - i * APART, FRONT, run, (b.contacts[2 + i] ??= {}), came);
    // Where the trotter has to be, in the room, from the hips.
    const y = SOLE + k.y + (hop > 0 ? min(1, hop * 12) * 0.06 : 0) - hipY;
    const z = sy * sin(pitch) + 0.02 + k.z;
    // And the same seen from the leaning back.
    const up = y * cos(pitch) + z * sin(pitch);
    const out = -y * sin(pitch) + z * cos(pitch);
    // The back leans so far that a trotter reached forward lies above the shoulder as the back sees it.
    const [x, , elbow] = two(PIG.upper * long, (PIG.fore + 0.03) * long, sy - up, out - sz, 1);
    const at = mix([upper.rotation.x, upper.rotation.z, fore.rotation.x], [x, 0, elbow], over);
    upper.rotation.set(at[0], 0, at[1]);
    fore.rotation.x = at[2];
  });
}
