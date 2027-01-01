/**
 * @file Inside the house of stone, cut open like a doll's house: the hearth with its chimney, the roof above
 * on which the wolf climbs, and the same room at night with three beds. Outside, on the right, the tree
 * where the wolf sleeps.
 */

import { Group, Mesh, MeshBasicMaterial } from 'three';
import { ball, block, flat, merge, rod, solid } from '../../../render/figures/shapes.js';
import { createLand } from '../../../render/land/land.js';
import { createRoom } from '../../../render/room/room.js';
import { fire } from './fire.js';
import { reseed, still, rnd } from './parts.js';
import { puddles } from '../water.js';

/** The room: from left to right, how high the ceiling, and where the fire burns. */
export const ROOM = Object.freeze({ left: -2.7, right: 2.5, ceiling: 2.25, back: -1.35, hearth: -1.55 });
/** Where the wolf can stand on the roof, from the eave to the chimney: `[x, y, z]`. */
export const ROOF = Object.freeze({ start: [2.45, 2.6, -0.3], middle: [0.7, 2.6, -0.3], near: [-0.75, 2.6, -0.3], top: [-1.55, 3.3, -0.5] });
/** How far down the chimney somebody is out of sight: any lower and his paws would hang out under the beam. */
export const DOWN = 0.88;
const BLANKETS = ['#e2a43b', '#3f8f8a', '#c9455a'];
/** Where the three beds stand, and the tree of the wolf. */
export const BEDS = Object.freeze([-1.75, -0.25, 1.25]);
export const TREE = Object.freeze([4.35, -0.5]);

/** The floor boards, the walls of brick and plaster, the hearth and the chimney, and the roof. */
function shell() {
  const { left, right, ceiling, back, hearth } = ROOM;
  const mid = (left + right) / 2;
  const width = right - left;
  const list = [];
  // Under the painted boards, and behind the painted wall.
  list.push(block([mid, -0.056, -0.1], [width, 0.1, 2.7], '#8d5a35', 0.015), block([mid, ceiling / 2, back - 0.085], [width, ceiling, 0.1], '#c4604a', 0.02));
  for (const [x, h] of [[left, ceiling + 0.2], [right, ceiling + 0.2]]) {
    list.push(block([x, h / 2, -0.45], [0.18, h, 1.9], '#c4604a', 0.03));
    for (let y = 0.2; y < h - 0.1; y += 0.3) list.push(block([x, y, 0.52], [0.19, 0.04, 0.02], '#ead0b8', 0.005));
  }
  // The beam of the ceiling and, above it, the tiled roof seen from the front: the wolf walks on its back edge.
  list.push(block([mid, ceiling + 0.08, -0.45], [width + 0.3, 0.16, 1.9], '#8d5a35', 0.04));
  const roofRow = (y, z, half, colour) => list.push(block([mid, y, z], [half * 2, 0.17, 0.42], colour, 0.07, [0.45, 0, 0]));
  roofRow(ceiling + 0.19, 0.25, width / 2 + 0.3, '#7b3f55');
  roofRow(ceiling + 0.3, -0.12, width / 2 + 0.05, '#8c4a61');
  list.push(rod([mid, ceiling + 0.33, -0.34], 0.06, width, '#5f2f40', { axis: 'x' }));
  // The chimney: from the hearth up through the roof, its mouth open to the front of the room below.
  list.push(
    block([hearth, 1.55, back + 0.18], [1.05, 1.4, 0.3], '#b9553f', 0.04),
    // Wide and deep enough to take a wolf, who is hidden by its front as he goes down.
    block([hearth, 2.8, -0.45], [0.86, 0.84, 0.8], '#b9553f', 0.04),
    block([hearth, 3.23, -0.45], [1.0, 0.12, 0.94], '#8c4a61', 0.03),
    flat([hearth, 3.3, -0.45], [0.34, 0.012, 0.3], '#2b1c17'),
  );
  for (let y = 1.0; y < 2.2; y += 0.24) for (let i = -1; i <= 1; i += 1) list.push(block([hearth + i * 0.34 + ((y * 100) % 48 > 20 ? 0.1 : 0), y, back + 0.34], [0.28, 0.14, 0.03], '#c4604a', 0.01));
  for (let y = 2.55; y < 3.15; y += 0.24) list.push(block([hearth, y, -0.04], [0.74, 0.035, 0.02], '#ead0b8', 0.005));
  // The hearth: two cheeks, a mantel, a stone slab and the dark inside.
  list.push(block([hearth, 0.42, back + 0.02], [0.92, 0.84, 0.05], '#2b1c17', 0.02));
  for (const s of [-1, 1]) list.push(block([hearth + s * 0.56, 0.46, back + 0.25], [0.24, 0.92, 0.5], '#a9a39a', 0.05));
  list.push(block([hearth, 0.98, back + 0.3], [1.5, 0.14, 0.6], '#8d5a35', 0.04), block([hearth, 0.02, back + 0.45], [1.4, 0.08, 0.75], '#b9b2a8', 0.03));
  for (const [dx, tilt] of [[-0.14, 0.25], [0.14, -0.25]]) list.push(rod([hearth + dx, 0.11, back + 0.34], 0.055, 0.5, '#6b4428', { rot: [0, 0, Math.PI / 2 + tilt], sides: 8 }));
  return list;
}

/** A small bed, its head to the left. */
export function bed(x, blanket) {
  return [
    block([x, 0.17, 0.05], [1.38, 0.14, 0.82], '#a86f45', 0.05),
    block([x - 0.7, 0.42, 0.05], [0.12, 0.66, 0.86], '#8d5a35', 0.05),
    block([x + 0.7, 0.28, 0.05], [0.1, 0.4, 0.86], '#8d5a35', 0.04),
    block([x, 0.28, 0.05], [1.24, 0.1, 0.74], '#fff8ea', 0.05),
    block([x + 0.27, 0.31, 0.055], [0.74, 0.1, 0.78], blanket, 0.05),
    ball([x - 0.42, 0.37, -0.12], [0.24, 0.09, 0.2], '#fffdf4'),
  ];
}

export function house() {
  reseed(97);
  const g = new Group();
  // The stars and the moon are one picture.
  const round = (c, r, colour) => flat(c, [r, r, r], colour);
  const lights = Array.from({ length: 26 }, () => round([rnd(-10, 10), rnd(3.4, 8), -14], rnd(0.03, 0.07), '#fff6cf'));
  const night = new Mesh(merge([...lights, round([5.2, 4.6, -8], 0.45, '#fff1b8')]), new MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
  const [tx, tz] = TREE;
  const land = createLand({
    trees: [[tx + 0.5, tz - 0.9, 1, 'apple'], [-5.4, -3, 1.05, 'oak'], [7.2, -3, 1, 'lime'], [-3, -5.6, 1, 'beech'], [2, -6.4, 1, 'fir'], [-8, -4.6, 1.1], [9.6, -5, 1.1], [5, -7.4, 1, 'birch']],
    bushes: [[tx + 1.3, tz - 0.3, 0.8], [-4.2, -1.9, 0.9], [6.6, -1.3, 0.9]],
    more: [[6.4, 0.9, 1, 'rocks'], [-4, 0.6, 1, 'bells'], [6.2, -0.4, 1, 'daisy'], [5.4, 3.4, 1, 'verge'], [-5.4, 3.4, 1, 'verge']],
    free: [[0, 0, 3.3, 2.2], [3.2, 0.8, 2.8, 1.9]],
    // The floor of the room.
    mown: [[(ROOM.left + ROOM.right) / 2, (ROOM.back + 1.25) / 2, (ROOM.right - ROOM.left) / 2 + 0.08, (1.25 - ROOM.back) / 2 + 0.08]],
  });
  const inside = createRoom({
    paper: 'lime', open: true, scale: 0.62, back: ROOM.back - 0.03, left: ROOM.left, right: ROOM.right, front: 1.25, tall: ROOM.ceiling, lamp: [2.2, 0.8, -0.8],
    hung: [['shelf', -0.05, 1.5, 1.05], ['mill', 1.05, 1.52, 0.52], ['herbs', 1.85, 1.75, 0.9]],
    laid: [['rug', 0.75, 0.15, 1.9, 1.1]],
  });
  g.add(land.group, night, inside.group, still(shell()));
  const [fx, fz] = [ROOM.hearth, ROOM.back + 0.36];
  const flame = fire(fx, fz);
  g.add(...flame.meshes);
  // The beds, only at night.
  const beds = still(BEDS.flatMap((x, i) => bed(x, BLANKETS[i])));
  // The blanket over who lies in the bed: a hump with the head out on the pillow.
  const tucks = BEDS.map((x, i) => solid([
    ball([x + 0.24, 0.37, 0.07], [0.45, 0.34, 0.46], BLANKETS[i], (v, u) => {
      if (u.y < 0) v.y *= 0.15;
    }),
  ]));
  g.add(...tucks);
  const lamp = solid([rod([2.2, 0.35, -0.9], 0.05, 0.7, '#6b4a32'), ball([2.2, 0.78, -0.9], [0.14, 0.13, 0.14], '#ffdf7e')]);
  g.add(beds, lamp);
  // Water on the floor before the hearth, once somebody has fallen in the pot.
  // One large one before the hearth and a few splashes, none on top of another.
  const wet = puddles([[0.15, -0.3, 0.68], [-0.75, 0.4, 0.15], [1.2, 0.3, 0.17], [0.35, 0.55, 0.11]].map(
    ([dx, z, r]) => [ROOM.hearth + dx, z, r, dx * 7 + 2],
  ));
  wet.visible = false;
  g.add(wet);

  return {
    group: g,
    isNight: false,
    /** @param {boolean} on whether it is night, with the beds out */
    night(on) {
      this.isNight = on;
      land.light(on ? 'night' : 'day');
      inside.light(on ? 1 : 0, on ? 0.8 : 0);
      night.visible = on;
      beds.visible = on;
      lamp.visible = on;
      flame.bank(on);
      for (const tuck of tucks) tuck.visible = false;
      wet.visible = false;
    },
    splashed() {
      wet.visible = true;
    },
    /** Pulls the blanket over who lies in bed `i`. @param {number} i */
    tuck(i) {
      tucks[i].visible = true;
    },
    update(t, calm) {
      land.update(t, calm);
      flame.update(t, calm);
    },
  };
}
