/** @file A finger on the picture: where it came down, how far it has moved, and what it did last. */

import { TAP } from '../../../render/stage/kit.js';

export function finger() {
  /** @type {any} */
  let held = null;
  return {
    /** @param {number} x @param {number} y @param {any} [more] what the game wants to keep with it */
    down(x, y, more) {
      held = { x, y, lx: x, ly: y, moved: 0, ...more };
      return held;
    },
    /** How far it went since the last time, or null when no finger is on the picture. */
    move(x, y) {
      if (!held) return null;
      const step = { dx: x - held.lx, dy: y - held.ly, far: Math.hypot(x - held.lx, y - held.ly), x, y };
      held.lx = x;
      held.ly = y;
      held.moved += step.far;
      return step;
    },
    /** Lifts it. Says what it was, with `tap` when it hardly moved. */
    up() {
      const was = held;
      held = null;
      return was && { ...was, tap: was.moved < TAP };
    },
    get held() {
      return held;
    },
  };
}
