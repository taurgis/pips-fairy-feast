/**
 * @file The legs of a pig. The knee and elbow follow from where the trotter has to be, so that a foot
 * stands still on the ground until it steps. Upright it walks on two; on all four it gallops: stretched
 * out, then all four drawn in under the belly and off the ground.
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
/** Of a step upright, this much the foot is on the ground. */
const DOWN = 0.6;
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
 * Turns two pieces so that their end comes `down` below and `ahead` of where they hang. `bend`: -1 the
 * joint goes forward (a knee), 1 backward (an elbow).
 */
function two(upper, lower, a, c, down, ahead, bend, z = 0) {
  const d = clamp(hypot(down, ahead), 0.04, a + c - 0.002);
  const to = -atan2(ahead, down);
  const open = acos(clamp((a * a + d * d - c * c) / (2 * a * d), -1, 1));
  const fold = PI - acos(clamp((a * a + c * c - d * d) / (2 * a * c), -1, 1));
  upper.rotation.set(to + bend * open, 0, z);
  lower.rotation.x = -bend * fold;
}

/** Where a foot is in its step: how far ahead, and how high. */
function footfall(phase, down, reach, lift) {
  const ph = frac(phase);
  if (ph < down) return { z: reach - (2 * reach * ph) / down, y: 0, toe: max(0, ph / down - 0.75) * 1.5 };
  const u = (ph - down) / (1 - down);
  return { z: -reach + 2 * reach * ease(u), y: sin(PI * u) * lift, toe: 0.5 * (1 - u) };
}

/** Where a foot is in the gallop. */
function gallop(phase, { land, down, from, to, lift }) {
  const ph = frac(phase - land);
  if (ph < down) return { z: from + ((to - from) * ph) / down, y: 0, toe: max(0, ph / down - 0.7) };
  const u = (ph - down) / (1 - down);
  return { z: to + (from - to) * ease(u), y: sin(PI * u) * lift, toe: 0.6 * (1 - u) };
}

/** The hind legs: walking upright, lying, sitting, or the back pair of the gallop. */
export function legs(b, { four, lie, sit, phase, walking, hipY, hop, stamp, live }) {
  const long = 1 + LONGER.hind * clamp(four, 0, 1);
  b.legs.forEach((l, i) => {
    l.shin.position.y = -PIG.thigh * long;
    l.foot.position.y = -PIG.shin * long;
    if (sit > 0.5) {
      l.thigh.rotation.set(-1.45, 0, 0);
      l.shin.rotation.x = 1.4;
      l.foot.rotation.x = 0.05;
      return;
    }
    if (lie > 0.5) {
      l.thigh.rotation.set(-1.15 - i * 0.2, 0, 0);
      l.shin.rotation.x = 0.3 + i * 0.2;
      l.foot.rotation.x = 0.25;
      return;
    }
    const upright = footfall(phase + i / 2, DOWN, 0.1, 0.07);
    const k = four > 0.5 ? gallop(phase - i * APART, HIND) : upright;
    const stamped = i === 0 ? stamp * 0.09 : 0;
    const air = hop > 0 ? min(1, hop * 14) : 0;
    const down = max(0.05, hipY - SOLE - k.y * walking * live - stamped - air * 0.05);
    const ahead = k.z * walking - air * 0.04;
    two(l.thigh, l.shin, PIG.thigh * long, PIG.shin * long, down, ahead, -1, 0);
    l.foot.rotation.x = -l.thigh.rotation.x - l.shin.rotation.x + k.toe * walking + air * 0.4;
  });
}

/** On all four the arms reach the ground: the front pair of the gallop. */
export function legsFour(b, { four, phase, walking, hipY, hop, pitch }) {
  const [, sy, sz] = PIG.shoulder;
  const long = 1 + LONGER.front * clamp(four, 0, 1);
  b.arms.forEach(({ upper, fore, paw }, i) => {
    fore.position.y = -PIG.upper * long;
    paw.position.y = -(PIG.fore + 0.012) * long;
    if (four <= 0.5) return;
    const k = gallop(phase - i * APART, FRONT);
    // Where the trotter has to be, in the room, from the hips.
    const y = SOLE + k.y * walking + (hop > 0 ? min(1, hop * 12) * 0.06 : 0) - hipY;
    const z = sy * sin(pitch) + 0.02 + k.z * walking;
    // And the same seen from the leaning back.
    const up = y * cos(pitch) + z * sin(pitch);
    const out = -y * sin(pitch) + z * cos(pitch);
    // The back leans so far that a trotter reached forward lies above the shoulder as the back sees it.
    two(upper, fore, PIG.upper * long, (PIG.fore + 0.03) * long, sy - up, out - sz, 1, 0);
  });
}
