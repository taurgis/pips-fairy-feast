/**
 * @file Things that sit on a bone of somebody and go wherever it goes, and tilt with it: what is stuck in a
 * sister's hair. They keep their own size.
 */

import { Vector3 } from 'three';

/** Whether a thing and all that holds it is shown. */
const shown = (one) => {
  for (let on = one; on; on = on.parent) if (!on.visible) return false;
  return true;
};

export function sticking() {
  const all = new Map();
  return {
    /**
     * @param {import('three').Object3D} thing on the stage @param {import('three').Object3D} bone
     * @param {number[]} at where, as the bone measures it
     * @returns {Vector3} the place on the bone, which may be moved
     */
    on(thing, bone, at) {
      const place = new Vector3(at[0], at[1], at[2]);
      all.set(thing, { bone, at: place });
      return place;
    },
    off(thing) {
      all.delete(thing);
    },
    clear() {
      all.clear();
    },
    update() {
      for (const [thing, { bone, at }] of all) {
        bone.updateWorldMatrix(true, false);
        bone.localToWorld(thing.position.copy(at));
        bone.getWorldQuaternion(thing.quaternion);
        thing.visible = shown(bone);
      }
    },
  };
}
