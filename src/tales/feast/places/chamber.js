/**
 * @file The sisters' room: a great oval mirror in a gold frame, the table with their combs and bottles, a
 * hat stand, and the door they have to fit through.
 */

import { Group } from 'three';
import { bake } from '../../../render/figures/bake.js';
import { ball, flat, plank as block, rod, rope, solid } from '../../../render/figures/shapes.js';
import { createRoom } from '../../../render/room/room.js';
import { reseed, rnd } from '../../../render/scenery.js';

const BACK = -2.4;
export const MIRROR = Object.freeze({ x: 0, y: 1.55, z: BACK + 0.14 });
/** The door in the back wall: its middle and its width, which is narrow for a wide sister. */
export const DOORWAY = Object.freeze({ x: 3.1, z: BACK + 0.14, wide: 0.9 });
const GOLD = '#e8b23c';

function mirror() {
  const { x, y, z } = MIRROR;
  const inked = [];
  // The frame: a ring of gold beads round an oval of glass.
  for (let i = 0; i < 40; i += 1) {
    const a = (i / 40) * Math.PI * 2;
    inked.push(ball([x + Math.sin(a) * 1.02, y + Math.cos(a) * 1.3, z + 0.04], [0.09, 0.09, 0.07], i % 2 ? GOLD : '#f6cd5a'));
  }
  inked.push(ball([x, y + 1.42, z + 0.04], [0.2, 0.17, 0.08], GOLD), ball([x - 0.2, y + 1.36, z + 0.04], [0.12, 0.09, 0.06], GOLD), ball([x + 0.2, y + 1.36, z + 0.04], [0.12, 0.09, 0.06], GOLD));
  const glass = [
    ball([x, y, z - 0.02], [0.98, 1.26, 0.03], '#b9d8e6'),
    ...[[-0.3, 0.38, 0.045, 0.34], [-0.18, 0.46, 0.022, 0.16], [0.34, -0.42, 0.03, 0.2]].map(([a, b, w, h]) => flat([x + a, y + b, z + 0.015], [w, h, 0.008], '#eef8ff', [0, 0, -0.55])),
  ];
  // It stands on two feet on the floor.
  inked.push(block([x - 0.8, 0.12, z], [0.14, 0.24, 0.3], '#8a5a32', 0.04), block([x + 0.8, 0.12, z], [0.14, 0.24, 0.3], '#8a5a32', 0.04), block([x, 0.28, z], [1.8, 0.09, 0.2], '#8a5a32', 0.03));
  return { inked, plain: glass };
}

/** A low table with a cloth: combs, a candlestick, scent bottles and ribbons. */
function vanity() {
  const [x, z, top] = [-2.35, -1.5, 0.82];
  const inked = [block([x, top, z], [1.4, 0.09, 0.7], '#a8703f', 0.03)];
  for (const dx of [-0.6, 0.6]) for (const dz of [-0.26, 0.26]) inked.push(rod([x + dx, top / 2, z + dz], 0.045, top - 0.06, '#8a5a32', { sides: 8 }));
  inked.push(block([x, top - 0.17, z + 0.34], [1.34, 0.3, 0.03], '#d98aa2', 0.01));
  const plain = [];
  for (const [dx, c, h] of [[-0.5, '#c9e6f2', 0.22], [-0.34, '#f4b6c6', 0.15], [0.46, '#c9f0d2', 0.18]]) {
    inked.push(ball([x + dx, top + 0.04 + h / 2, z], [0.08, h / 2, 0.08], c), rod([x + dx, top + 0.06 + h, z], 0.025, 0.07, GOLD, { sides: 8 }));
  }
  inked.push(rod([x + 0.2, top + 0.06, z - 0.1], 0.08, 0.05, GOLD, { sides: 12 }), rod([x + 0.2, top + 0.2, z - 0.1], 0.028, 0.28, GOLD, { sides: 8 }), rod([x + 0.2, top + 0.42, z - 0.1], 0.03, 0.16, '#fdf6e3', { sides: 8 }));
  plain.push(ball([x + 0.2, top + 0.55, z - 0.1], [0.035, 0.065, 0.03], '#ffc23d'));
  // The ribbon and the beads lie at the far end, where they are behind Pip and never at the tip of his nose.
  plain.push(rope([[x - 0.68, top + 0.05, z + 0.2], [x - 0.54, top + 0.07, z + 0.34], [x - 0.47, top - 0.06, z + 0.37], [x - 0.5, top - 0.26, z + 0.4]], 0.022, '#7fd0c4', 12));
  for (let i = 0; i < 12; i += 1) plain.push(ball([x - 0.5 + rnd(-0.16, 0.16), top + 0.07, z + rnd(-0.1, 0.2)], 0.028, i % 2 ? '#fdf8ee' : '#f3ecf6', null, null, [8, 6]));
  return { inked, plain };
}

/** The frame of the door, and the leaf that swings. */
function doorway() {
  const { x, z, wide } = DOORWAY;
  const high = 2.4;
  const inked = [
    ...[-1, 1].map((s) => block([x + (s * (wide + 0.14)) / 2, high / 2, z], [0.16, high + 0.1, 0.16], '#fdf0d8', 0.04)),
    block([x, high + 0.1, z], [wide + 0.46, 0.18, 0.2], '#fdf0d8', 0.05),
    ball([x, high + 0.34, z], [0.16, 0.13, 0.07], GOLD),
  ];
  const dark = [block([x, high / 2, z - 0.07], [wide, high, 0.02], '#5a4566', 0.01)];
  const door = new Group();
  door.position.set(x - wide / 2, 0, z + 0.02);
  door.add(solid([
    block([wide / 2, high / 2, 0], [wide - 0.04, high - 0.04, 0.08], '#c9607a', 0.04),
    ...[high * 0.72, high * 0.3].map((y) => block([wide / 2, y, 0.05], [wide * 0.66, high * 0.3, 0.02], '#da748c', 0.015)),
    ball([wide - 0.14, high * 0.48, 0.07], 0.055, GOLD),
  ]));
  return { frame: { inked, plain: dark }, door };
}

/** @param {import('three').PointLight} lamp */
export function chamber(lamp) {
  reseed(77);
  const g = new Group();
  const painted = createRoom({
    back: BACK,
    paper: 'wall',
    lamp: [-1.8, 2.4, -1],
    hung: [['posy', -3.9, 2.7, 1], ['clock', 2, 3.1, 0.8]],
    laid: [['rug', 0, 0.4, 4.6, 2]],
  });
  g.add(painted.group);
  const m = mirror();
  const v = vanity();
  const d = doorway();
  const skirting = [block([-2.5, 0.08, BACK + 0.06], [9, 0.16, 0.08], '#c9607a', 0.02), block([7, 0.08, BACK + 0.06], [6.2, 0.16, 0.08], '#c9607a', 0.02)];
  g.add(solid([...m.inked, ...v.inked, ...d.frame.inked, ...skirting], [...m.plain, ...v.plain, ...d.frame.plain]));
  const holder = new Group();
  holder.add(d.door);
  const furniture = bake(holder);
  const leaf = furniture.bone(d.door);
  g.add(furniture.object);
  return {
    group: g,
    painted,
    load: painted.load,
    door: leaf,
    reset() {
      painted.light(0.05, 0.4);
      lamp.position.set(-1.8, 2.4, 0.3);
      leaf.rotation.y = 0;
    },
    update() {},
  };
}
