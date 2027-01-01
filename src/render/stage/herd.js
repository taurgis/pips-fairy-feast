/**
 * @file Many of one small thing in one drawing: the stones, the pearls, the crumbs. Each stays a thing of its
 * own that can be held, thrown, grown and hidden; only its picture is made here, for all of them at once.
 */

import { InstancedMesh, Matrix4 } from 'three';

const NONE = new Matrix4().makeScale(0, 0, 0);

/** Is it there to be seen: itself and everything it hangs on. @param {import('three').Object3D|null} one */
function seen(one) {
  for (let at = one; at; at = at.parent) if (!at.visible) return false;
  return true;
}

/**
 * @param {import('three').Object3D} scene
 * @param {import('three').Object3D[]} things all made alike by `solid()`; their meshes move into the drawing
 */
export function herd(scene, things) {
  const back = new Matrix4();
  const at = new Matrix4();
  const drawn = things[0].children.map((child) => {
    const { geometry, material, userData } = /** @type {import('three').Mesh} */ (child);
    const many = new InstancedMesh(geometry, material, things.length);
    many.userData = userData;
    // They lie and fly all over the stage.
    many.frustumCulled = false;
    return many;
  });
  for (const thing of things) thing.clear();
  // Placed when the stage is placed, just before it is drawn, so that no picture lags behind.
  const first = drawn[0];
  const place = first.updateMatrixWorld.bind(first);
  first.updateMatrixWorld = (force) => {
    place(force);
    back.copy(first.matrixWorld).invert();
    let any = false;
    things.forEach((thing, i) => {
      thing.updateWorldMatrix(true, false);
      const on = seen(thing);
      any ||= on;
      if (on) at.multiplyMatrices(back, thing.matrixWorld);
      for (const many of drawn) many.setMatrixAt(i, on ? at : NONE);
    });
    for (const many of drawn) {
      // The count and not `visible`, which is the stage's to set: the ink lines are hidden on the lightest quality.
      many.count = any ? things.length : 0;
      many.instanceMatrix.needsUpdate = true;
    }
  };
  scene.add(...drawn);
}
