/**
 * @file The four questions: one clear picture for each, every one bigger than the last. His ears shoot up
 * and swell, his eyes grow to saucers, two great paws come over the blanket, and his mouth opens wide.
 */

import { Group } from 'three';
import { bake } from '../../render/figures/bake.js';
import { ball, flat, placed, rod, solid } from '../../render/figures/shapes.js';

const GREY = '#7f8c9d';
const DARK = '#4b5768';
const PALE = '#eef0ee';
const BEAN = '#d9a1a8';

/** Where the two paws rise, and how high they stand when they are out. */
const AT = [[-3.2, -0.85], [-2.05, -0.75]];
const HIGH = 1.78;
const DEEP = 0.7;

/** One great paw, its palm to the front: four round toes spread over a soft pad. */
const paw = () => {
  const toes = [[-0.23, 0.17], [-0.09, 0.29], [0.09, 0.29], [0.23, 0.17]];
  return solid(
    [
      rod([0, -0.52, -0.04], 0.13, 0.75, GREY),
      ball([0, 0, 0], [0.25, 0.23, 0.13], GREY),
      ...toes.map(([x, y]) => ball([x, y, 0.01], [0.095, 0.12, 0.09], GREY)),
    ],
    [
      flat([0, -0.04, 0.12], [0.13, 0.11, 0.025], BEAN),
      ...toes.map(([x, y]) => flat([x * 1.02, y + 0.015, 0.095], [0.048, 0.06, 0.02], BEAN)),
      flat([0, 0.1, -0.02], [0.2, 0.08, 0.1], PALE),
      flat([0, -0.52, 0.09], [0.07, 0.24, 0.015], DARK),
    ],
  );
};

/** A value that gets where it is going with a little swing past it. */
function spring() {
  const one = { at: 0, speed: 0, to: 0 };
  return {
    one,
    update(dt, calm) {
      if (calm) {
        one.at += (one.to - one.at) * Math.min(1, dt * 6);
        one.speed = 0;
        return;
      }
      for (let left = Math.min(dt, 0.1); left > 0; left -= 0.008) {
        const d = Math.min(left, 0.008);
        one.speed += (170 * (one.to - one.at) - 13 * one.speed) * d;
        one.at += one.speed * d;
      }
    },
  };
}

/**
 * @param {import('three').Scene} scene
 * @param {ReturnType<typeof import('../../render/figures/wolf.js').createWolf>} wolf
 */
export function fourQuestions(scene, wolf) {
  // Both in one picture: they come and go together, and the draw calls stay few.
  const root = new Group();
  const shapes = AT.map(([x, z], i) => {
    const shape = placed(paw(), x, DEEP, z);
    // Spread: each leans away from the other, and both a little to her.
    shape.rotation.set(0, 0.25, i ? -0.32 : 0.32);
    root.add(shape);
    return shape;
  });
  const tree = bake(root);
  const paws = shapes.map((shape) => tree.bone(shape));
  tree.object.visible = false;
  scene.add(tree.object);
  const ears = spring();
  const eyes = spring();
  const hands = spring();
  const mouth = spring();
  const springs = [ears, eyes, hands, mouth];
  let on = false;

  return {
    /** @param {'ears'|'eyes'|'hands'|'mouth'} part the one thing that is big now */
    show(part) {
      on = true;
      ears.one.to = part === 'ears' ? 1 : 0;
      eyes.one.to = part === 'eyes' ? 1 : 0;
      hands.one.to = part === 'hands' ? 1 : 0;
      mouth.one.to = part === 'mouth' ? 1 : 0;
    },
    reset() {
      on = false;
      for (const { one } of springs) Object.assign(one, { at: 0, speed: 0, to: 0 });
      tree.object.visible = false;
    },
    /** After the wolf has moved. @param {number} dt @param {boolean} calm */
    update(dt, calm) {
      if (!on) return;
      for (const s of springs) s.update(dt, calm);
      const e = ears.one.at;
      wolf.bones.earL.scale.multiplyScalar(1 + 0.65 * e);
      wolf.bones.earR.scale.multiplyScalar(1 + 0.65 * e);
      const k = eyes.one.at;
      for (const bone of [wolf.bones.gaze, wolf.bones.lids]) {
        bone.scale.x *= 1 + 0.6 * k;
        bone.scale.y *= 1 + 0.9 * k;
        bone.scale.z *= 1 + 0.6 * k;
      }
      // The jaw drops further than for talking, and the throat behind it is deeper.
      const m = mouth.one.at;
      const { jaw, maw } = wolf.bones;
      jaw.scale.multiplyScalar(1 + 0.45 * m);
      jaw.rotation.x += 0.1 * m * Math.min(1, jaw.scale.x);
      maw.scale.y *= 1 + 0.5 * m;
      const h = hands.one.at;
      tree.object.visible = h > 0.04;
      for (const bone of paws) {
        bone.position.y = DEEP + (HIGH - DEEP) * h;
        bone.scale.setScalar(0.85 + 0.45 * Math.min(1.1, h));
      }
    },
  };
}
