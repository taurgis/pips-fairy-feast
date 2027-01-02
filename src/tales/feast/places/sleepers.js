/**
 * @file The donkey, the dog and the cat of the musicians' house, who lie down and shut their eyes when their
 * light goes out. Their shapes are the ones of the painted house, taken apart into legs, body, head and eyes.
 */

import { Box3, Group, Vector3 } from 'three';
import { bake } from '../../../render/figures/bake.js';
import { solid } from '../../../render/figures/shapes.js';
import { HOUSES } from '../../../render/wood/houses/index.js';

const centre = (shape) => {
  shape.computeBoundingBox();
  return shape.boundingBox.getCenter(new Vector3());
};
const key = (shape) => centre(shape).toArray().map((v) => v.toFixed(3)).join();

const eye = (shape) => shape.boundingBox.max.x - shape.boundingBox.min.x < 0.05;

/**
 * Which part of which animal a shape of the house is, by where it sits there.
 * @param {any} shape @param {number} roof how high the cat sits
 */
function part(shape, roof) {
  const c = centre(shape);
  const { y } = c;
  if (y > roof) {
    if (y < roof + 0.27) return 'catBody';
    return eye(shape) ? 'catEyes' : 'catHead';
  }
  if (c.x < -0.8 && c.z > 0.8) {
    if (y < 0.25) return 'donkeyLegs';
    if (y > 0.6) return eye(shape) && y < 0.9 ? 'donkeyEyes' : 'donkeyHead';
    return 'donkeyBody';
  }
  if (c.x > 0.35 && c.x < 0.9 && c.z > 0.9 && y < 0.7) {
    if (y < 0.15) return 'dogLegs';
    if (y > 0.5 && eye(shape)) return 'dogEyes';
    return y > 0.38 ? 'dogHead' : 'dogBody';
  }
  return null;
}

/** Where each part turns and shrinks, in the house: legs and bodies from the ground, heads and eyes where they are.
 * The cat's is taken from her shapes, as she sits on a slope. */
const PIVOT = {
  donkeyLegs: [-1.35, 0, 1.02], donkeyBody: [-1.35, 0.48, 1.02], donkeyHead: [-1.08, 0.72, 1.08], donkeyEyes: [-0.955, 0.83, 1.22],
  dogLegs: [0.62, 0, 1.12], dogBody: [0.62, 0, 1.12], dogHead: [0.62, 0.45, 1.17], dogEyes: [0.62, 0.52, 1.29],
};
/** How far each part has gone when the animal lies: where to, and how much smaller. */
const LIE = {
  donkeyLegs: { to: [0, 0, 0.07], size: [1, 0.3, 1] },
  donkeyBody: { to: [0, -0.24, 0], size: [1, 1, 1] },
  donkeyHead: { to: [0.02, -0.42, 0.02], size: [1, 1, 1] },
  donkeyEyes: { to: [0.02, -0.42, 0.02], size: [1, 0.2, 1] },
  dogLegs: { to: [0, 0, 0.07], size: [1, 0.45, 1] },
  dogBody: { to: [0, 0, 0], size: [1.1, 0.78, 1] },
  dogHead: { to: [-0.02, -0.25, 0.06], size: [1, 1, 1] },
  dogEyes: { to: [-0.02, -0.25, 0.06], size: [1, 0.2, 1] },
  catBody: { to: [0, 0, 0], size: [1.2, 0.72, 1] },
  catHead: { to: [0, -0.15, 0.04], size: [1, 1, 1] },
  catEyes: { to: [0, -0.15, 0.04], size: [1, 0.2, 1] },
};

/** The middle of some shapes, or the middle of their underside. */
function middle(list, under) {
  const box = new Box3();
  for (const shape of list) {
    shape.computeBoundingBox();
    box.union(shape.boundingBox);
  }
  const c = box.getCenter(new Vector3());
  return [c.x, under ? box.min.y : c.y, c.z];
}

/**
 * The band's house without these animals, and the three of them as figures of their own.
 * @param {number} x @param {number} z @param {number} s where the house stands, and how large
 */
export function sleepers(x, z, s) {
  const house = HOUSES.band('after');
  const before = new Set(HOUSES.band('before').inked.map(key));
  const shapes = {};
  const extra = house.inked.filter((shape) => !before.has(key(shape)));
  // The cat is the only one of them who is not on the ground.
  const roof = Math.min(...extra.filter((shape) => centre(shape).y > 1).map((shape) => shape.boundingBox.min.y)) - 0.01;
  const inked = house.inked.filter((shape) => {
    const name = extra.includes(shape) ? part(shape, roof) : null;
    if (name) (shapes[name] ??= []).push(shape);
    return !name;
  });
  const root = new Group();
  const parts = {};
  for (const [name, list] of Object.entries(shapes)) {
    const [px, py, pz] = PIVOT[name] ?? middle(list, name === 'catBody');
    for (const shape of list) {
      shape.translate(-px, -py, -pz);
      shape.scale(s, s, s);
    }
    parts[name] = solid(list, []);
    parts[name].position.set(x + px * s, py * s, z + pz * s);
    root.add(parts[name]);
  }
  const drawn = bake(root);
  const bones = Object.keys(parts).map((name) => {
    const bone = drawn.bone(parts[name]);
    return { bone, at: bone.position.clone(), ...LIE[name] };
  });
  return {
    house: { ...house, inked },
    group: drawn.object,
    /** @param {number} k 0 as by day, 1 asleep */
    lie(k) {
      const u = k * k * (3 - 2 * k);
      for (const { bone, at, to, size } of bones) {
        bone.position.set(at.x + to[0] * s * u, at.y + to[1] * s * u, at.z + to[2] * s * u);
        bone.scale.set(1 + (size[0] - 1) * u, 1 + (size[1] - 1) * u, 1 + (size[2] - 1) * u);
      }
    },
  };
}
