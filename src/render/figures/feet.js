/**
 * @file Where a person's feet stand. A foot on the ground keeps its own place in the world until it is
 * lifted, also in a start, a stop and a turn: the body goes on over it. Who has turned on the spot, or
 * has been left half a pace from where he stands, takes a little step.
 */

import { ease } from './shapes.js';

const { sin, cos, abs, hypot, min, max, floor, PI } = Math;
/** A step: this much of it a foot stands on the ground. */
export const DOWN = 0.6;
/** How far a standing foot may be left from its place before it steps there, and how long that step takes. */
const LEFT = 0.085;
const STEP = 0.18;
/** The shortest a foot is in the air in a walk. */
const SWING = 0.17;
/** This far through the air a foot is over where it comes down. */
const OVER = 0.86;
/** A body that moved this far in one picture was put somewhere else, and takes its feet along. */
const PUT = 0.35;

/**
 * `u` is how far the foot is through the air in a walk, or -1 while it stands; `went` whether it was lifted
 * in this stride, and `lead` how far ahead of the body it will come down. `step` is the same for a step on the spot.
 * @typedef {{ x: number, z: number, y: number, toe: number, step: number, u: number, went: boolean, lead: number, fromX: number, fromZ: number, side: number }} Foot
 */

/** @param {number[]} sides where each leg hangs, left and right, in the figure's own measure @returns {Foot[]} */
export const makeFeet = (sides) => sides.map((side) => ({ x: NaN, z: NaN, y: 0, toe: 0, step: 1, u: -1, went: false, lead: NaN, fromX: 0, fromZ: 0, side }));

/**
 * Moves the feet on by `dt`. Each comes out in the world: `x`, `z`, how far off the ground `y`, and `toe`.
 * @param {Foot[]} feet
 * @param {Object} now
 * @param {{ x: number, z: number }} now.at where the figure stands
 * @param {number} now.turn and which way
 * @param {number} now.size how large it is
 * @param {number} now.far the way walked
 * @param {number} now.gait how much of a walk it is, 0 to 1
 * @param {number} now.stride
 * @param {boolean} now.loose off the ground, sitting or lying: the feet go with the body
 * @param {{ x: number, z: number }} now.was where it stood a picture ago
 * @param {number} dt
 */
export function step(feet, { at, turn, size, far, gait, stride, loose, was }, dt) {
  const s = sin(turn);
  const c = cos(turn);
  /** A place beside and ahead of the figure, in the world. */
  const place = (side, ahead) => [at.x + (c * side + s * ahead) * size, at.z + (-s * side + c * ahead) * size];
  const moved = hypot(at.x - was.x, at.z - was.z);
  const put = loose || moved > PUT;
  const walking = gait > 0.05 && moved > 0.0001 * size;
  const f = far / (stride * size);
  const reach = (stride * DOWN) / 2;
  let lifted = feet.some((foot) => foot.step < 1);
  let aloft = feet.some((foot) => foot.u >= 0);
  feet.forEach((foot, i) => {
    const [homeX, homeZ] = place(foot.side, 0);
    if (put || Number.isNaN(foot.x)) {
      Object.assign(foot, { x: homeX, z: homeZ, y: 0, toe: 0, step: 1, u: -1, went: false });
      return;
    }
    const v = f + i / 2 + DOWN / 2;
    const ph = v - floor(v);
    if (ph < DOWN) foot.went = false;
    // It lifts when its turn comes, or sooner when it is left far behind, as at the start of a walk.
    const behind = hypot(foot.x - homeX, foot.z - homeZ) > reach * size * 1.25;
    if (walking && foot.u < 0 && !aloft && ((ph >= DOWN && !foot.went) || behind)) {
      Object.assign(foot, { u: 0, went: true, step: 1, fromX: foot.x, fromZ: foot.z, lead: NaN });
      aloft = true;
    }
    if (foot.u >= 0) {
      // Its own time in the air: as long as the stride gives it, and never a flick.
      const speed = moved / max(dt, 1e-4);
      const long = max(SWING, min(0.32, ((1 - DOWN) * stride * size) / max(speed, 1e-3)));
      const before = foot.u;
      foot.u = min(1, foot.u + dt / long);
      // Over its spot at the end of a walk it comes straight down: a landing point that still moved would drag it.
      if (walking || before < OVER) {
        // Where it will come down: ahead of where the body will be by then. That goes over gently when the walk
        // stops under a foot in the air, or the foot would leap back.
        const lead = walking ? (speed * (1 - foot.u) * long) / size + reach * min(1, gait * 1.2) : 0;
        foot.lead = Number.isNaN(foot.lead) ? lead : foot.lead + max(-dt * 1.6, min(dt * 6, lead - foot.lead));
        const [landX, landZ] = place(foot.side, foot.lead);
        // Up first and then along: it leaves the ground and comes down on it without brushing over it.
        const along = ease(max(0, min(1, (foot.u - 0.14) / (OVER - 0.14))));
        foot.x = foot.fromX + (landX - foot.fromX) * along;
        foot.z = foot.fromZ + (landZ - foot.fromZ) * along;
      }
      // Never faster than a knee bends.
      const high = sin(PI * foot.u) ** 0.5 * 0.09;
      foot.y += max(-dt, min(dt, high - foot.y));
      foot.toe += (0.5 * (1 - foot.u) - 0.6 * foot.u * (1 - foot.u) - foot.toe) * min(1, dt * 20);
      if (foot.u >= 1) foot.u = -1;
      return;
    }
    if (walking) {
      // On the ground: it stays. The heel comes up at the end of the stance.
      const heel = ph < DOWN ? max(0, ph / DOWN - 0.75) : 0;
      foot.y += (heel * 0.1 - foot.y) * min(1, dt * 20);
      foot.toe += (heel * 1.5 - foot.toe) * min(1, dt * 20);
      return;
    }
    if (foot.step >= 1) {
      foot.y += (0 - foot.y) * min(1, dt * 16);
      foot.toe += (0 - foot.toe) * min(1, dt * 16);
      // Left behind, or turned from under him: one foot at a time goes back under the body.
      if (lifted || hypot(foot.x - homeX, foot.z - homeZ) < LEFT * size) return;
      Object.assign(foot, { step: 0, fromX: foot.x, fromZ: foot.z });
      lifted = true;
    }
    foot.step = min(1, foot.step + dt / STEP);
    const k = ease(foot.step);
    foot.x = foot.fromX + (homeX - foot.fromX) * k;
    foot.z = foot.fromZ + (homeZ - foot.fromZ) * k;
    foot.y = sin(PI * foot.step) * min(0.075, 0.03 + abs(homeX - foot.fromX) + abs(homeZ - foot.fromZ));
  });
}
