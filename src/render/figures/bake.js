/**
 * @file One picture for a thing of many moving parts: a tree of groups becomes one skinned mesh with its
 * ink line (`creatures/rig.js` of pips-engine), and every group becomes a bone that moves as the group did.
 */

import { BufferAttribute, Group } from 'three';
import { createRigged, shaping } from 'pips-engine/creatures/rig.js';
import { actorInk } from 'pips-engine/look/materials.js';

/** A bone that is left out has no size; nothing of it is seen. */
const GONE = 0.00001;

/** Shows or hides a bone. @param {import('three').Object3D} bone @param {boolean} on */
export function show(bone, on) {
  bone.scale.setScalar(on ? 1 : GONE);
}

/**
 * Gives every corner of a shape the bones it goes with. `follow(x, y, z)`, in the measure of the group it hangs
 * on, gives pairs of a group and how much, up to four; so a sleeve, and all that is sewn to it, bends as one.
 * @param {{ shape: any, pivot: number[], follow(x: number, y: number, z: number): [object, number][] }} one
 * @param {object[]} nodes
 */
function weigh({ shape, pivot, follow }, nodes) {
  const at = shape.attributes.position;
  const index = new Uint16Array(at.count * 4);
  const weight = new Float32Array(at.count * 4);
  for (let i = 0; i < at.count; i += 1) {
    const pairs = follow(at.getX(i) - pivot[0], at.getY(i) - pivot[1], at.getZ(i) - pivot[2]).filter(([, w]) => w > 0.001);
    pairs.sort((a, b) => b[1] - a[1]).length = Math.min(4, pairs.length);
    const all = pairs.reduce((most, [, w]) => most + w, 0);
    pairs.forEach(([node, w], k) => {
      index[i * 4 + k] = nodes.indexOf(node);
      weight[i * 4 + k] = w / all;
    });
  }
  shape.setAttribute('skinIndex', new BufferAttribute(index, 4));
  shape.setAttribute('skinWeight', new BufferAttribute(weight, 4));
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
  /** Shapes that bend with more than one bone, by the `follow` of the group they hang on. */
  const bending = [];

  /**
   * @param {import('three').Object3D} node @param {number[]} pivot @param {string|undefined} parent
   * @param {((x: number, y: number, z: number) => [object, number][])|undefined} over how what it hangs on bends
   */
  function walk(node, pivot, parent, over) {
    // What was made by solid() and laid on a part without moving it is a piece of that part, and bends with it.
    const sewn = node.position.lengthSq() === 0 && node.children.every((c) => c.isMesh);
    const follow = node.userData.follow ?? (sewn ? over : undefined);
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
      if (follow) bending.push({ shape, pivot, follow });
    }
    parts.push({ name, in: parent, pivot, shapes, details });
    for (const child of node.children) {
      if (child.isMesh) continue;
      const at = child.position;
      walk(child, [pivot[0] + at.x, pivot[1] + at.y, pivot[2] + at.z], name, follow);
    }
  }
  walk(root, [0, 0, 0], undefined, undefined);
  for (const one of bending) weigh(one, nodes);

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
