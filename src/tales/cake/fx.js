/**
 * @file What flies and falls in this tale: leaves off the big tree, sparks where a pebble rings or a bird
 * sings, crumbs off the house of cake and drops of water.
 */

import { OctahedronGeometry } from 'three';
import { leafShape, noteShape, pool } from '../../render/stage/particles.js';

/** @param {import('three').Object3D} scene */
export function createFx(scene) {
  const leaves = pool(scene, leafShape(), { colours: ['#d9822f', '#c4512f', '#e3ae3c', '#8fae3e', '#b86a2a'], n: 90, spin: true, floor: true });
  const sparks = pool(scene, new OctahedronGeometry(0.07), { colours: ['#fff3b0', '#ffffff', '#ffd24d'], n: 40, spin: true });
  const crumbs = pool(scene, new OctahedronGeometry(0.06), { colours: ['#c78a52', '#a8703f', '#fff6f2'], n: 40, spin: true, floor: true });
  const drops = pool(scene, new OctahedronGeometry(0.06), { colours: ['#d6f2ff', '#9fd8f2', '#ffffff'], n: 50 });
  const notes = pool(scene, noteShape(), { colours: ['#ffffff'], n: 24, upright: true });
  const all = [leaves, sparks, crumbs, drops, notes];
  const rand = (a, b) => a + Math.random() * (b - a);
  return {
    /** One leaf from about `at`, blown to `side`. @param {number[]} at @param {number} [side] */
    leaf(at, side = 0) {
      leaves.emit({ at: [at[0] + rand(-0.4, 0.4), at[1] + rand(-0.3, 0.3), at[2] + rand(-0.2, 0.3)], speed: [side * rand(0.6, 1.8), rand(-0.2, 0.6), rand(-0.1, 0.3)], size: rand(0.8, 1.3), long: rand(3, 4.4), gravity: 1.5, sway: 0.5 });
    },
    /** A ring of small lights. @param {number[]} at @param {number} [n] */
    spark(at, n = 6) {
      for (let i = 0; i < n; i += 1) {
        const a = (i / n) * Math.PI * 2;
        sparks.emit({ at, speed: [Math.cos(a) * 0.7, Math.sin(a) * 0.7, 0.1], size: rand(0.7, 1.2), long: 0.7 });
      }
    },
    /** Crumbs off a piece that breaks. @param {number[]} at @param {number} [n] */
    crumbs(at, n = 8) {
      for (let i = 0; i < n; i += 1) crumbs.emit({ at, speed: [rand(-0.9, 0.9), rand(0.2, 1.4), rand(0, 0.7)], size: rand(0.6, 1.3), long: rand(1.6, 2.6), gravity: 4.5 });
    },
    /** A note rises, out of a flower or out of a beak. @param {number[]} at @param {string} [colour] */
    note(at, colour = '#fff6cf') {
      notes.emit({ at, speed: [rand(-0.15, 0.15), rand(0.55, 0.75), 0.05], size: 1.5, long: 1.3, colour });
    },
    /** Drops of water thrown up. @param {number[]} at @param {number} [n] */
    splash(at, n = 6) {
      for (let i = 0; i < n; i += 1) drops.emit({ at, speed: [rand(-0.8, 0.8), rand(0.8, 1.9), rand(-0.4, 0.4)], size: rand(0.6, 1.2), long: rand(0.5, 0.9), gravity: 5 });
    },
    clear() {
      for (const one of all) one.clear();
    },
    /** @param {number} dt */
    update(dt) {
      for (const one of all) one.update(dt);
    },
  };
}
