/**
 * @file The sisters' room: a great oval mirror in a gold frame, the table with their combs and bottles, a
 * hat stand, and the door they have to fit through.
 */

import { Color, Group } from 'three';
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

/**
 * What the glass shows: a soft back view of the three, in their own colours, paler for being in a mirror and
 * higher than they stand, so that it is seen over their heads. The tall one's hair and the small one's bow grow
 * along in it.
 */
function reflection() {
  const { y, z } = MIRROR;
  const pale = (hex) => `#${new Color(hex).lerp(new Color('#b9d8e6'), 0.3).getHexString()}`;
  /** A flat shape in the glass; a later `layer` lies on an earlier one. */
  const round = (x, up, w, h, colour, layer = 0, turn = 0) => flat([x, up, layer * 0.004], [w, h, 0.003], pale(colour), [0, 0, turn]);
  /** Shoulders with a collar, and the back of a head with its ears, about the middle of the head. */
  const back = (dress, hair) => [
    round(0, -0.3, 0.24, 0.17, dress),
    round(0, -0.17, 0.12, 0.035, '#fdf6e3', 1),
    ...[-1, 1].map((s) => round(s * 0.18, -0.03, 0.045, 0.055, '#f4c3a4', 1)),
    round(0, 0, 0.18, 0.17, hair, 2),
  ];
  const one = (x, up, shapes) => {
    const g = new Group();
    g.add(solid([], shapes));
    g.position.set(x, up, z + 0.025);
    return g;
  };
  const part = (of, up, shapes) => {
    const g = new Group();
    g.add(solid([], shapes));
    g.position.y = up;
    of.add(g);
    return g;
  };
  const tall = one(-0.47, y + 0.4, back('#e8616b', '#c8612c'));
  const tower = part(tall, 0.1, [[0.09, 0.13], [0.22, 0.095], [0.32, 0.065]].flatMap(([up, r]) => [round(0, up, r, r * 0.7, '#c8612c', 3), round(0, up - r * 0.45, r * 0.75, 0.012, '#9c4a22', 4)]));
  const small = one(0.5, y + 0.33, [...back('#3e9a63', '#4a2a1e'), ...[-1, 1].flatMap((s) => [0, 1, 2].map((i) => round(s * 0.17, -0.1 - i * 0.075, 0.045, 0.05, '#4a2a1e', 3)))]);
  const bow = part(small, 0.17, [...[-1, 1].map((s) => round(s * 0.12, 0, 0.12, 0.07, '#f2b52e', 3, s * 0.25)), round(0, 0, 0.045, 0.045, '#d99c2e', 4)]);
  const cinders = one(0.02, y + 0.55, [...back('#a58a72', '#b9664a'), round(0, -0.13, 0.05, 0.045, '#9a4f38', 3), ...[-1, 1].map((s) => round(s * 0.05, -0.21, 0.025, 0.065, '#b9664a', 3, s * 0.35))]);
  const all = new Group();
  all.add(tall, small, cinders);
  const them = { tall, small, cinders };
  return {
    group: all,
    /** How large her hair and her bow are, 1 as they begin. */
    grow(hair, ribbon) {
      tower.scale.set(1 + (hair - 1) * 0.1, 1 + (hair - 1) * 0.7, 1);
      bow.scale.set(1 + (ribbon - 1) * 0.55, 1 + (ribbon - 1) * 0.35, 1);
    },
    /** Who has gone from the room is gone from the glass. @param {'tall'|'small'|'cinders'} [who] */
    leave(who) {
      if (who) them[who].visible = false;
      else for (const each of Object.values(them)) each.visible = true;
    },
  };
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
  const inGlass = reflection();
  g.add(inGlass.group);
  return {
    group: g,
    painted,
    load: painted.load,
    door: leaf,
    reflect: inGlass.grow,
    leave: inGlass.leave,
    reset() {
      inGlass.leave();
      inGlass.grow(1, 1);
      painted.light(0.05, 0.4);
      lamp.position.set(-1.8, 2.4, 0.3);
      leaf.rotation.y = 0;
    },
    update() {},
  };
}
