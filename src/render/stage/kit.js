/**
 * @file What the games of the tales share: where a thing is on the picture, where a finger is on the ground,
 * a clock of their own (the story stands still while somebody plays), and how Pip shows what to do.
 */

import { Vector3 } from 'three';

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** A stroke shorter than this, in CSS pixels, is only a touch. */
export const TAP = 14;

/** Where a thing is on the picture, with a hand as large as it is. @returns {{ x: number, y: number, r: number, unit: number }} */
export function spot(theatre, at, radius = 0.5) {
  const on = theatre.onScreen(at[0], at[1], at[2]);
  return { x: on.x, y: on.y, r: Math.max(34, on.unit * radius), unit: on.unit };
}

/** The point of the ground, or of a flat at height `y`, under a finger. */
export function atGround(theatre, px, py, y = 0) {
  const { camera, canvas } = theatre.engine;
  const { width, height } = canvas.getBoundingClientRect();
  camera.updateMatrixWorld();
  const way = new Vector3((px / width) * 2 - 1, 1 - (py / height) * 2, 0.5).unproject(camera).sub(camera.position);
  const far = way.y < -0.001 ? (y - camera.position.y) / way.y : 30;
  return [camera.position.x + way.x * far, y, camera.position.z + way.z * far];
}

/** Things that happen a moment later, by the game's own clock. */
export function timers() {
  let soon = [];
  return {
    /** @param {number} wait @param {() => void} run */
    later(wait, run) {
      soon.push({ wait, run });
    },
    /** @param {number} dt */
    update(dt) {
      const due = [];
      soon = soon.filter((one) => {
        one.wait -= dt;
        if (one.wait > 0) return true;
        due.push(one);
        return false;
      });
      for (const one of due) one.run();
    },
    get waiting() {
      return soon.length > 0;
    },
    clear() {
      soon = [];
    },
  };
}

/** Pip shows with his paw what to do. */
export function shows(pip, at, sound) {
  pip.look(at);
  pip.setPose('point');
  pip.poke(1);
  sound('soft');
}
