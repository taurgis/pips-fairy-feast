/**
 * @file A gesture, as somebody makes it who may have a thing on their arm: then only the free hand does it,
 * and the arm that carries stays low.
 */

import { GESTURES } from './gestures.js';

/** What moves the left arm, the one that carries. */
const ARM = ['upLx', 'upLz', 'elL', 'twL'];
/** How much of the gesture the carrying arm still follows. */
const FOLLOW = 0.15;

/**
 * Lays the gesture over what the springs are asked for.
 * @param {{ name: string, more?: Record<string, any> }} act
 * @param {Record<string, number>} W what is wanted @param {number} since how long ago it began, in seconds
 * @param {any} self the figure
 * @returns {boolean} whether it is over
 */
export function perform(act, W, since, self) {
  const gesture = GESTURES[act.name];
  const before = self.held && !gesture.handsOver ? ARM.map((n) => W[n]) : null;
  gesture.move(W, since, self, act.more ?? {});
  if (before) {
    ARM.forEach((n, i) => (W[n] = before[i] + (W[n] - before[i]) * FOLLOW));
    gesture.carry?.(W, since);
  }
  return since >= gesture.long;
}
