/**
 * @file The legs of a pig. The knee and elbow follow from where the trotter has to be, so that a foot
 * stands still on the ground until it steps (pig-steps.js). It walks on two and it runs on two: leaning
 * forward, long quick strides with a moment in the air between them. From one way of going to another is not
 * a switch: both are worked out and the legs go over from one into the other.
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

const { sin, max, min, atan2, hypot, acos, floor, PI } = Math;
const frac = (v) => v - floor(v);
/** The joint of a foot stands this far over the ground. */
const SOLE = 0.05;
/**
 * The run, one stride from 0 to 1, the other trotter half a stride later. `land` is when a foot comes down,
 * `down` how long it stays, `from` and `to` how far ahead of its hip it lands and leaves. Less than half a
 * stride on the ground each: between two steps both are in the air.
 */
const RUN = { land: 0, down: 0.3, from: 0.15, to: -0.15, lift: 0.15 };
/** One stride of the run takes it this far, in its own numbers. */
export const RUN_STRIDE = (RUN.from - RUN.to) / RUN.down;
/** How much longer the legs are when stretched out to run. */
const LONGER = 0.22;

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
 * Where a foot is in a run or a gallop, `run` being how much of one it is. While it is on the ground it goes back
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
 * The legs: walking, running, sitting or lying.
 * @param {any} b the bones
 * @param {{ kick: number, t: number, rush: number, lie: number, sit: number, phase: number, came: number, walking: number, hipY: number, hop: number,
 *   stamp: number, live: number, feet: { x: number, z: number, y: number }[] }} now
 * @returns {number[]} how far ahead each trotter of a running pig is: the arms swing against them
 */
export function legs(b, { rush, lie, sit, phase, came, walking, hipY, hop, stamp, live, feet, kick, trail = 0, t }) {
  // Stretched to run, and let out a little on a seat, or nothing of them is seen under its tummy.
  const long = 1 + LONGER * rush + 0.5 * sit;
  const [a, c] = [PIG.thigh * long, PIG.shin * long];
  const air = hop > 0 ? min(1, hop * 14) : 0;
  const reached = [0, 0];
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
    if (rush > 0) {
      const k = gallop(phase - i * 0.5, RUN, walking, (b.contacts[i] ??= {}), came);
      reached[i] = k.z * rush;
      pose = mix(pose, stands(max(0.05, hipY - SOLE - k.y - air * 0.05), k.z - air * 0.04, 0, k.toe + air * 0.4), ease(rush * 1.3));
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
  return reached;
}
