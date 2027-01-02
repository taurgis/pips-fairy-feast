/**
 * @file What somebody has hold of: it goes along with a part of him, a hand, a head or his chest, at every
 * step, and gets there from where it lay without a jump. Who lets go, leaves it where it is.
 */

import { Euler, Quaternion, Vector3 } from 'three';
import { ease } from '../../render/figures/shapes.js';

export function holder() {
  const held = new Map();
  const at = new Vector3();
  const turn = new Quaternion();
  return {
    /**
     * @param {any} thing an object in the scene
     * @param {any} on the part it goes along with
     * @param {number[]} offset where, in the part's own measure
     * @param {number[]} angles how it is turned to the part, `[x, y, z]`
     * @param {number} [long] seconds to get there from where it is
     */
    take(thing, on, offset, angles, long = 0.35) {
      held.set(thing, { on, offset: new Vector3(...offset), angles: new Quaternion().setFromEuler(new Euler(...angles)), from: thing.position.clone(), was: thing.quaternion.clone(), long, t: 0 });
    },
    drop(thing) {
      held.delete(thing);
    },
    has: (thing) => held.has(thing),
    clear() {
      held.clear();
    },
    /** After everybody has moved. @param {number} dt */
    update(dt) {
      for (const [thing, one] of held) {
        one.t += dt;
        one.on.updateWorldMatrix(true, false);
        one.on.localToWorld(at.copy(one.offset));
        one.on.getWorldQuaternion(turn).multiply(one.angles);
        const k = one.long > 0 ? ease(Math.min(1, one.t / one.long)) : 1;
        thing.position.lerpVectors(one.from, at, k);
        thing.quaternion.slerpQuaternions(one.was, turn, k);
      }
    },
  };
}
