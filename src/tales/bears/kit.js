/** @file What the games of this tale share: rings for the coach, points on a head, and a little arithmetic. */

import { Vector3 } from 'three';

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/**
 * A ring for the coach round a point of the world.
 * @param {ReturnType<typeof import('../../render/stage/theatre.js').createTheatre>} theatre
 * @param {number[]} at @param {number} [r] how wide, in units
 */
export function ring(theatre, at, r = 0.5) {
  const on = theatre.onScreen(at[0], at[1], at[2]);
  return { x: on.x, y: on.y, r: Math.max(34, on.unit * r) };
}

/**
 * How far a finger is from a point of the world, in CSS pixels.
 * @param {ReturnType<typeof import('../../render/stage/theatre.js').createTheatre>} theatre
 * @param {number[]} at @param {number} px @param {number} py
 */
export function far(theatre, at, px, py) {
  const on = theatre.onScreen(at[0], at[1], at[2]);
  return Math.hypot(on.x - px, on.y - py);
}

/** A point given in the measures of a head, as a point of the world. @param {any} actor @param {number[]} at */
export function onHead(actor, at) {
  actor.group.updateWorldMatrix(true, true);
  const p = actor.head.localToWorld(new Vector3(...at));
  return [p.x, p.y, p.z];
}
