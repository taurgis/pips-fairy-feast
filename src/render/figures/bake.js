/**
 * @file One picture for a thing of many moving parts: a tree of groups becomes one skinned mesh with its
 * ink line (`creatures/rig.js` of pips-engine), and every group becomes a bone that moves as the group did.
 */

import { Group } from 'three';
import { createRigged, shaping } from 'pips-engine/creatures/rig.js';
import { actorInk } from 'pips-engine/look/materials.js';

/** A bone that is left out has no size; nothing of it is seen. */
const GONE = 0.00001;

/** Shows or hides a bone. @param {import('three').Object3D} bone @param {boolean} on */
export function show(bone, on) {
  bone.scale.setScalar(on ? 1 : GONE);
}

/**
 * @param {import('three').Object3D} root a tree of groups, whose meshes are made by `solid()`
 * @returns {{ object: import('three').Group, bone(part: import('three').Object3D): any }} the picture, and
 *   for every group of the tree the bone that stands in for it
 */
export function bake(root) {
  const parts = [];
  const names = new Map();
  const nodes = [];

  /** @param {import('three').Object3D} node @param {number[]} pivot @param {string|undefined} parent */
  function walk(node, pivot, parent) {
    const name = `part${parts.length}`;
    names.set(node, name);
    nodes.push(node);
    const inked = new Set(node.children.filter((c) => c.material === actorInk).map((c) => c.geometry));
    const shapes = [];
    const details = [];
    for (const child of node.children) {
      if (!child.isMesh || child.material === actorInk) continue;
      const shape = child.geometry.clone().translate(pivot[0], pivot[1], pivot[2]);
      (inked.has(child.geometry) ? shapes : details).push(shape);
    }
    parts.push({ name, in: parent, pivot, shapes, details });
    for (const child of node.children) {
      if (child.isMesh) continue;
      const at = child.position;
      walk(child, [pivot[0] + at.x, pivot[1] + at.y, pivot[2] + at.z], name);
    }
  }
  walk(root, [0, 0, 0], undefined);

  let shape;
  let bones;
  const kind = {
    long: 1,
    sounds: [],
    arrive: { long: 1, from: [0, 0, 0], sounds: [] },
    build: () => [() => parts],
    moves: (rig) => {
      bones = rig.bone;
      return () => {};
    },
  };
  for (const step of shaping(kind, null, null, (made) => {
    shape = made;
  })) step();
  const object = new Group();
  object.add(createRigged(kind, shape).object);

  for (const node of nodes) {
    const bone = bones[names.get(node)];
    bone.rotation.copy(node.rotation);
    bone.scale.copy(node.scale);
    bone.userData = node.userData;
  }
  object.position.copy(root.position);
  return { object, bone: (part) => bones[names.get(part)] };
}
