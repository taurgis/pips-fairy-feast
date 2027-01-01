/** @file What Pip has in his mouth: between his jaws, behind his nose, wherever his head goes. */

/** Where his jaws close, seen from where his head turns. */
const JAWS = { y: -0.055, z: 0.37 };

/**
 * The place in the world of something that is `down` under his jaws and `ahead` of them.
 * @param {any} pip @param {import('three').Vector3} out
 */
export function jawsAt(pip, out, down = 0, ahead = 0) {
  pip.group.updateMatrixWorld(true);
  return pip.bones.head.localToWorld(out.set(0, JAWS.y - down, JAWS.z + ahead));
}

/**
 * Hangs a small thing on his head, there. It goes along until it is taken off him again.
 * @param {any} pip @param {import('three').Object3D} thing
 */
export function bite(pip, thing, down = 0, ahead = 0) {
  pip.bones.head.add(thing);
  thing.position.set(0, JAWS.y - down, JAWS.z + ahead);
  thing.rotation.set(0, 0, 0);
}
