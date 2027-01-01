/**
 * @file Before the houses by day: a red curtain on a rail between two posts, and room under it for six feet.
 * The curtain shakes when somebody giggles, and in the end it falls.
 */

import { Group } from 'three';
import { createLand } from '../../../render/land/land.js';
import { ball, block, rod, solid } from '../../../render/figures/shapes.js';
import { HOUSES } from '../../../render/wood/houses/index.js';
import { reseed } from '../../../render/scenery.js';
import { herd } from '../../../render/stage/herd.js';

/** Where the curtain hangs, how high its rail is, and where its hem is. */
export const CURTAIN = Object.freeze({ z: 0, top: 2.15, hem: 0.34, wide: 5.2 });
/** Where the six feet come out, from left to right. */
export const FEET_AT = Object.freeze([-2.35, -1.5, -0.65, 0.35, 1.45, 2.35]);
const RED = '#c2444e';
const FOLDS = 20;

/** One fold of cloth from the rail to the hem, hung from the rail so that it can sway. */
function fold(i) {
  const { top, hem, wide } = CURTAIN;
  const step = wide / FOLDS;
  const long = top - hem;
  const tone = i % 2 ? RED : '#d0535c';
  const g = solid([rod([0, -long / 2, i % 2 ? 0.05 : -0.03], step * 0.62, long, tone, { sides: 8 })], [
    ball([0, -long, i % 2 ? 0.05 : -0.03], [step * 0.62, 0.07, step * 0.62], '#f2c14e'),
    ball([0, -0.02, 0.06], 0.05, '#f2c14e'),
  ]);
  g.position.set(-wide / 2 + step * (i + 0.5), top, CURTAIN.z);
  return g;
}

/** What lies there when it is down: soft folds over one another, with the gold hem showing between. */
function heap() {
  const { wide, z } = CURTAIN;
  const soft = Array.from({ length: 13 }, (_, i) => ball(
    [-wide / 2 + (wide * (i + 0.5)) / 13, 0.06 + (i % 3) * 0.015, z + Math.sin(i * 2.3) * 0.12],
    [0.34, 0.09 + ((i * 2) % 3) * 0.025, 0.17], i % 2 ? RED : '#d0535c', null, [0, Math.sin(i * 1.9) * 0.7, Math.sin(i * 3.1) * 0.2],
  ));
  const hem = Array.from({ length: 7 }, (_, i) => ball(
    [-wide / 2 + (wide * (i + 0.5)) / 7, 0.05, z + 0.2 + Math.sin(i * 1.7) * 0.05], [0.2, 0.025, 0.035], '#f2c14e', null, [0, Math.sin(i * 2.9) * 0.6, 0],
  ));
  const g = solid(soft, hem);
  g.visible = false;
  return g;
}

/** @param {import('three').PointLight} lamp */
export function curtain(lamp) {
  reseed(93);
  const land = createLand({
    far: 'hills', path: [[-7, -1.6], [0, -1.9], [7, -1.5]], wide: 0.7, grass: 100,
    trees: [[-6.4, -4, 1], [6.2, -4.4, 1.1], [0.2, -6, 0.9], [-9, -5, 0.9], [9, -5, 1]], bushes: [[-4.4, -2.6, 0.9], [4.6, -2.8, 1]],
    free: [[0, 0.2, 3.2, 0.9]], mown: [[0, 0.3, 3, 0.7]],
  });
  const g = new Group();
  g.add(land.group);
  const inked = [];
  const plain = [];
  for (const [id, x] of [['red', -3.3], ['pigs', 3.4]]) {
    const house = HOUSES[id]('after');
    for (const shape of [...house.inked, ...house.plain]) shape.translate(x, 0, -3.6);
    inked.push(...house.inked);
    plain.push(...house.plain);
  }
  const { top, wide, z } = CURTAIN;
  inked.push(rod([0, top + 0.06, z], 0.055, wide + 0.4, '#e8b23c', { axis: 'x', sides: 10 }));
  for (const s of [-1, 1]) {
    const x = s * (wide / 2 + 0.2);
    inked.push(rod([x, top / 2 + 0.05, z], 0.07, top + 0.1, '#8a5a32', { sides: 10 }), ball([x, top + 0.16, z], 0.13, '#e8b23c'), block([x, 0.05, z], [0.36, 0.1, 0.36], '#8a5a32', 0.04));
  }
  g.add(solid(inked, plain));
  const cloth = new Group();
  const folds = Array.from({ length: FOLDS }, (_, i) => fold(i));
  cloth.add(...folds);
  // The two kinds of fold are each drawn at once.
  herd(cloth, folds.filter((_, i) => i % 2 === 0));
  herd(cloth, folds.filter((_, i) => i % 2 === 1));
  g.add(cloth);
  const down = heap();
  g.add(down);
  let t = 0;
  let shake = 0;
  let where = 0;
  let fallen = -1;
  return {
    group: g,
    still: land.still,
    load: land.load,
    /** Somebody behind it giggles at `x`. */
    giggle(x) {
      shake = 1;
      where = x;
    },
    /** The curtain drops to the ground. */
    fall() {
      fallen = 0;
    },
    get down() {
      return fallen >= 1;
    },
    reset() {
      land.light('day');
      shake = 0;
      fallen = -1;
      cloth.visible = true;
      down.visible = false;
      for (const f of folds) {
        f.scale.set(1, 1, 1);
        f.rotation.set(0, 0, 0);
        f.position.set(f.position.x, CURTAIN.top, CURTAIN.z);
      }
      lamp.position.set(0, 2.4, 2);
    },
    update(dt, calm) {
      t += dt;
      land.update(t, calm);
      shake = Math.max(0, shake - dt * 1.3);
      if (fallen >= 0 && fallen < 1) fallen = Math.min(1, fallen + dt * (calm ? 4 : 1.6));
      folds.forEach((f, i) => {
        const near = Math.max(0, 1 - Math.abs(f.position.x - where) / 0.9);
        const move = calm ? 0.3 : 1;
        f.rotation.x = (Math.sin(t * 1.3 + i) * 0.006 + Math.sin(t * 22 + i * 1.7) * 0.07 * shake * near) * move;
        if (fallen < 0) return;
        // It comes off the rail one fold after the other, and heaps up on the ground.
        const k = Math.min(1, Math.max(0, fallen * 1.5 - (i / FOLDS) * 0.5));
        f.position.y = top - k * k * (top - 0.12);
        f.scale.y = 1 - k * 0.93;
      });
      // The folds give way to the heap as the last of it comes down.
      down.visible = fallen > 0.6;
      down.scale.y = Math.min(1, Math.max(0, (fallen - 0.6) / 0.4));
      cloth.visible = fallen < 1;
    },
  };
}
