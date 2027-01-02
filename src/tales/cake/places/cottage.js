/**
 * @file Inside the woodcutter's cottage, on the evening they are home again: the table with its cloth, two
 * beds under one window, and the lamp.
 */

import { Group } from 'three';
import { createRoom } from '../../../render/room/room.js';
import { ball, flat, placed, plank as block, rod, rope, solid } from '../../../render/figures/shapes.js';

const BACK = -2.6;
const WOOD = '#8a5a32';
export const TABLE = Object.freeze({ x: -1.5, z: -0.5, top: 0.82 });
/** Where each of the two sleeps: the middle of the bed. */
export const BEDS = Object.freeze([Object.freeze([1.25, -1.3]), Object.freeze([2.85, -1.3])]);
export const BED_TOP = 0.56;
const QUILTS = [['#5a8fc0', '#a9cbe8'], ['#c9573f', '#f2b8a0']];

function table() {
  const { top } = TABLE;
  const inked = [block([0, top - 0.05, 0], [1.9, 0.1, 1.05], '#a8703f', 0.04)];
  for (const x of [-0.8, 0.8]) for (const z of [-0.38, 0.38]) inked.push(block([x, (top - 0.1) / 2, z], [0.12, top - 0.1, 0.12], WOOD, 0.03));
  const cloth = [block([0, top + 0.008, 0], [1.3, 0.016, 1.07], '#fff1d8', 0.005), block([0, top - 0.1, 0.536], [1.3, 0.2, 0.016], '#fff1d8', 0.005)];
  for (let i = -2; i <= 2; i += 1) cloth.push(block([i * 0.26, top + 0.019, 0], [0.09, 0.008, 1.07], '#7fa8c9', 0.002), block([i * 0.26, top - 0.1, 0.548], [0.09, 0.2, 0.008], '#7fa8c9', 0.002));
  return placed(solid(inked, cloth), TABLE.x, 0, TABLE.z);
}

/** A small bed with its head to the wall; the quilt lies over whoever is in it. */
function bed([x, z], [dark, light]) {
  const g = new Group();
  const frame = [
    block([0, 0.22, 0], [1.2, 0.2, 2.1], WOOD, 0.05),
    block([0, 0.55, -1.05], [1.3, 1.05, 0.14], WOOD, 0.1),
    block([0, 0.3, 1.05], [1.3, 0.55, 0.12], WOOD, 0.08),
    block([0, 0.4, -0.05], [1.08, 0.2, 1.9], '#fdf6e8', 0.08),
    ball([0, 0.56, -0.68], [0.45, 0.13, 0.26], '#ffffff'),
  ];
  g.add(solid(frame));
  const quilt = new Group();
  quilt.add(solid(
    [block([0, 0.56, 0.3], [1.14, 0.2, 1.3], dark, 0.09), block([0, 0.67, -0.33], [1.16, 0.08, 0.16], '#fdf6e8', 0.035)],
    [-0.3, 0.05, 0.4, 0.75].flatMap((dz, i) => [-0.3, 0.1].map((dx) => flat([dx + (i % 2) * 0.2, 0.665, dz], [0.09, 0.008, 0.09], light))),
  ));
  g.add(quilt);
  g.position.set(x, 0, z);
  return { object: g, quilt };
}

/** A window: the evening sky, and the night with the moon that comes over it. */
function window_() {
  const z = BACK + 0.05;
  const inked = [
    block([2.05, 2.2, z], [1.7, 1.35, 0.08], '#f3e3c2', 0.05),
    block([2.05, 1.46, z + 0.08], [1.9, 0.12, 0.24], WOOD, 0.04),
    ...[-1, 1].map((s) => block([2.05 + s * 1.04, 2.25, z + 0.06], [0.34, 1.45, 0.06], '#7fa8c9', 0.04)),
  ];
  const plain = [
    block([2.05, 2.48, z + 0.045], [1.5, 0.6, 0.015], '#cfc6dc', 0.005),
    block([2.05, 1.91, z + 0.045], [1.5, 0.58, 0.015], '#fbc7a6', 0.005),
    block([2.05, 2.2, z + 0.066], [0.05, 1.15, 0.012], '#f3e3c2', 0.004),
    block([2.05, 2.2, z + 0.066], [1.5, 0.05, 0.012], '#f3e3c2', 0.004),
  ];
  const night = solid([], [
    block([2.05, 2.2, z + 0.05], [1.5, 1.15, 0.015], '#2c4278', 0.005),
    flat([2.45, 2.48, z + 0.06], [0.17, 0.17, 0.01], '#fff1b8'),
    ...[[1.6, 2.6], [1.85, 2.05], [2.7, 1.95], [1.45, 2.0]].map(([x, y]) => flat([x, y, z + 0.06], [0.022, 0.022, 0.008], '#fff6cf')),
  ]);
  return { object: solid(inked, plain), night };
}

/** A child's drawing on the wall: the two of them, and a duck on the water. */
function drawing(x, y) {
  const z = BACK + 0.07;
  const sheet = [block([x, y, z], [1, 0.8, 0.03], '#fffaf0', 0.01)];
  const marks = [];
  for (const [dx, coat, hair] of [[-0.29, '#5f9c58', '#a8532a'], [-0.04, '#e3a33b', '#5d3a20']]) {
    marks.push(
      flat([x + dx, y + 0.13, z + 0.02], [0.075, 0.075, 0.006], '#f6c9a0'),
      flat([x + dx, y + 0.19, z + 0.024], [0.08, 0.04, 0.006], hair),
      flat([x + dx, y - 0.02, z + 0.02], [0.075, 0.1, 0.006], coat),
      ...[-1, 1].map((side) => rope([[x + dx + side * 0.035, y - 0.1, z + 0.024], [x + dx + side * 0.055, y - 0.22, z + 0.024]], 0.012, '#6b4a34', 4)),
    );
  }
  marks.push(
    flat([x + 0.27, y - 0.12, z + 0.02], [0.14, 0.085, 0.006], '#f6d04a'),
    flat([x + 0.36, y + 0.01, z + 0.024], [0.07, 0.07, 0.006], '#f6d04a'),
    flat([x + 0.445, y, z + 0.028], [0.05, 0.022, 0.006], '#ee8a2d'),
    flat([x + 0.38, y + 0.03, z + 0.032], [0.013, 0.013, 0.004], '#2a2a2a'),
    rope([[x - 0.42, y - 0.25, z + 0.024], [x - 0.15, y - 0.23, z + 0.024], [x + 0.14, y - 0.26, z + 0.024], [x + 0.43, y - 0.23, z + 0.024]], 0.016, '#6fa8d6', 12),
  );
  const g = solid(sheet, marks);
  // Between the clock and the window, where no cap of their father comes before it.
  g.scale.set(0.8, 0.8, 1);
  g.position.set(x * 0.2, y * 0.2, 0);
  return g;
}

/** @param {import('three').PointLight} lamp */
export function cottage(lamp) {
  const g = new Group();
  const painted = createRoom({
    back: BACK,
    lamp: [-0.6, 2.1, -1.2],
    hung: [
      ['clock', -0.45, 2.7, 0.7],
      ['shelf', -3, 2.4, 1.9],
      ['herbs', -5.6, 3.1, 2.3],
    ],
    laid: [['rug', 0.3, 0.9, 4.4, 2.2]],
  });
  g.add(painted.group);
  const trim = [block([0, 1.2, BACK + 0.08], [24, 0.1, 0.16], '#a8703f', 0.03), block([-4.6, 3, BACK + 0.08], [0.24, 6, 0.14], WOOD, 0.04), block([5.6, 3, BACK + 0.08], [0.24, 6, 0.14], WOOD, 0.04)];
  // A lamp that hangs on its chain over the table.
  trim.push(rod([-1.5, 4.2, -0.8], 0.015, 2.4, '#3a4147'), rod([-1.5, 3, -0.8], 0.26, 0.22, '#d9a441', { top: 0.1, sides: 16 }));
  const view = window_();
  g.add(solid(trim, [ball([-1.5, 2.85, -0.8], 0.12, '#fff2b8')]), view.object, view.night, table(), drawing(0.38, 2.35));
  const beds = BEDS.map((at, i) => bed(at, QUILTS[i]));
  g.add(...beds.map((one) => one.object));
  return {
    group: g,
    beds,
    painted,
    reset() {
      painted.light(0.25, 0.8);
      lamp.position.set(-0.8, 2.6, 0.2);
      lamp.intensity = 2.2;
      view.night.visible = false;
      for (const one of beds) one.quilt.scale.set(1, 1, 1);
    },
    /** How late it is, 0 evening to 1: the room goes dim round the lamp. */
    night(k) {
      painted.light(0.25 + k * 0.5, 0.8 + k * 0.2);
      view.night.visible = k > 0;
    },
    update() {},
  };
}
