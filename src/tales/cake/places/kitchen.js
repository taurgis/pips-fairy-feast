/**
 * @file The old woman's kitchen: her brick oven, cold and dark, with its iron door; the roomy cage with straw
 * and a cushion; the stove where Gretel bakes, the table, and the chest of pearls. No fire burns anywhere.
 */

import { Group } from 'three';
import { bake } from '../../../render/figures/bake.js';
import { ball, flat, placed, plank as block, rod, rope, solid } from '../../../render/figures/shapes.js';
import { createRoom } from '../../../render/room/room.js';
import { reseed, rnd } from '../../../render/scenery.js';
import { lock } from './lock.js';

const BACK = -2.6;
/** Where things stand: `[x, z]`. */
export const OVEN = Object.freeze({ x: 2.9, z: -1.55, mouth: 0.66 });
export const CAGE = Object.freeze({ x: -2.9, z: -0.9, wide: 2.3, deep: 1.3, high: 2.45 });
const STOVE = Object.freeze({ x: 0.8, z: -1.95, top: 1.02 });
export const TABLE = Object.freeze({ x: 0, z: -0.3, top: 0.86 });
/** The chest of pearls stands on a shelf in the cupboard: `y` is the shelf. */
export const CHEST = Object.freeze({ x: -0.7, y: 0.86, z: -2.27 });

const BRICKS = ['#c2664a', '#b4573f', '#cf7a58', '#a84e3a'];
const IRON = '#3a4147';
const WOOD = '#8a5a32';

/** Courses of bricks on a front at `z`, from `x0` to `x1`, up to `high`, leaving out what `hole` says. */
function bricks(x0, x1, high, z, hole = () => false) {
  const list = [];
  for (let row = 0; row * 0.19 < high - 0.05; row += 1) {
    const y = row * 0.19 + 0.09;
    for (let x = x0 - (row % 2) * 0.18; x < x1; x += 0.36) {
      const a = Math.max(x, x0);
      const b = Math.min(x + 0.34, x1);
      if (b - a < 0.08 || hole((a + b) / 2, y)) continue;
      list.push(block([(a + b) / 2, y, z], [b - a, 0.165, 0.08], BRICKS[Math.floor(rnd(0, 3.99))], 0.025));
    }
  }
  return list;
}

/** The oven, about its own middle, with its mouth forward. */
function oven() {
  const g = new Group();
  const front = 0.62;
  const [w, low] = [2.3, OVEN.mouth];
  const hole = (x, y) => Math.abs(x) < 0.68 && y > low - 0.05 && y < low + 0.8 + Math.sqrt(Math.max(0, 1 - (x / 0.68) ** 2)) * 0.34;
  const inked = [
    block([0, 1.2, -0.12], [w, 2.4, 1.34], '#b8604a', 0.14),
    block([0, 2.46, 0], [w + 0.3, 0.18, 1.56], '#d9c3a0', 0.06),
    block([0.5, 4.2, -0.3], [0.62, 3.4, 0.5], '#b8604a', 0.05),
    block([0, low - 0.06, front + 0.16], [1.6, 0.16, 0.34], '#d9c3a0', 0.05),
    ...bricks(-w / 2 + 0.06, w / 2 - 0.06, 2.34, front - 0.02, hole),
  ];
  // The arch of stones round the mouth.
  for (let i = 0; i <= 8; i += 1) {
    const a = (i / 8) * Math.PI;
    inked.push(block([-Math.cos(a) * 0.72, low + 0.78 + Math.sin(a) * 0.4, front + 0.04], [0.2, 0.22, 0.14], i % 2 ? '#e3cfae' : '#d2bb94', 0.05, [0, 0, Math.PI / 2 - a]));
  }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i += 1) inked.push(block([s * 0.72, low + 0.08 + i * 0.2, front + 0.04], [0.2, 0.18, 0.14], i % 2 ? '#e3cfae' : '#d2bb94', 0.04));
  // Dark and cold inside: a few old ashes, and nothing that glows.
  const inside = [
    block([0, low + 0.4, front - 0.015], [1.26, 0.82, 0.04], '#2a2224', 0.02),
    ball([0, low + 0.8, front - 0.015], [0.63, 0.36, 0.022], '#2a2224'),
    block([0, low + 0.45, front + 0.004], [0.9, 0.62, 0.012], '#191416', 0.3),
    ...[-0.3, -0.05, 0.22, 0.35].map((x, i) => ball([x, low + 0.04, front + 0.01], [0.13, 0.04, 0.03], i % 2 ? '#8d8584' : '#a59d9a')),
  ];
  g.add(solid(inked, inside));
  // The door swings on its left side.
  const door = new Group();
  door.position.set(-0.68, low, front + 0.14);
  const leaf = [block([0.68, 0.52, 0], [1.36, 1.04, 0.08], IRON, 0.06), ball([0.68, 1.02, 0], [0.66, 0.24, 0.042], IRON)];
  for (const y of [0.2, 0.82]) {
    leaf.push(block([0.6, y, 0.05], [1.1, 0.09, 0.02], '#59636b', 0.008));
    for (let i = 0; i < 5; i += 1) leaf.push(ball([0.14 + i * 0.27, y, 0.065], 0.032, '#8b98a2'));
  }
  leaf.push(rod([1.14, 0.55, 0.14], 0.035, 0.26, '#c9a15a'), rod([1.14, 0.67, 0.09], 0.025, 0.1, '#c9a15a', { axis: 'z' }), rod([1.14, 0.43, 0.09], 0.025, 0.1, '#c9a15a', { axis: 'z' }));
  door.add(solid(leaf));
  g.add(door);
  g.position.set(OVEN.x, 0, OVEN.z);
  return { object: g, door };
}

/** The cage, about its own middle: bars wide enough for a hand, and a door in front. */
function cage() {
  const { wide, deep, high } = CAGE;
  const g = new Group();
  const inked = [
    block([0, 0.07, 0], [wide + 0.12, 0.14, deep + 0.12], '#6b4326', 0.04),
    block([0, high, 0], [wide + 0.18, 0.14, deep + 0.18], '#6b4326', 0.05),
    ...[-1, 1].flatMap((x) => [-1, 1].map((z) => block([(x * wide) / 2, high / 2, (z * deep) / 2], [0.14, high, 0.14], WOOD, 0.04))),
  ];
  for (let i = 1; i < 9; i += 1) inked.push(rod([-wide / 2 + (i * wide) / 9, high / 2, -deep / 2], 0.035, high - 0.1, WOOD, { sides: 8 }));
  for (const s of [-1, 1]) for (let i = 1; i < 5; i += 1) inked.push(rod([(s * wide) / 2, high / 2, -deep / 2 + (i * deep) / 5], 0.035, high - 0.1, WOOD, { sides: 8 }));
  // Left of the door a window to look through, so no bar crosses a face; close bars under its sill.
  inked.push(rod([-wide / 2 + 0.14, high / 2, deep / 2], 0.038, high - 0.1, WOOD, { sides: 8 }));
  for (const x of [0.38, 0.64, 0.9]) inked.push(rod([-wide / 2 + x, 0.46, deep / 2], 0.038, 0.72, WOOD, { sides: 8 }));
  inked.push(block([-0.57, 0.82, deep / 2], [1.16, 0.09, 0.08], '#6b4326', 0.03));
  // Straw and a cushion: nobody lies hard.
  const straw = [];
  for (let i = 0; i < 90; i += 1) {
    straw.push(rod([rnd(-wide / 2 + 0.2, wide / 2 - 0.2), 0.16 + rnd(0, 0.06), rnd(-deep / 2 + 0.16, deep / 2 - 0.16)], 0.014, rnd(0.2, 0.36), ['#f0c14e', '#e3ae3c', '#f7d06a'][i % 3], { rot: [rnd(-0.15, 0.15), rnd(-3, 3), Math.PI / 2], sides: 4 }));
  }
  inked.push(ball([-0.6, 0.27, -0.25], [0.42, 0.14, 0.3], '#d9605a'), ball([-0.6, 0.4, -0.25], [0.05, 0.02, 0.05], '#fff1d8'));
  g.add(solid(inked, straw));
  const door = new Group();
  door.position.set(wide / 2 - 0.05, 0, deep / 2);
  const w = wide / 2 - 0.02;
  const bars = [
    ...[0.2, 0.82, high - 0.14].map((y) => block([-w / 2, y, 0.02], [w, 0.09, 0.09], '#6b4326', 0.03)),
    ...[0, 1].map((i) => rod([-0.07 - i * (w - 0.14), high / 2 + 0.02, 0.02], 0.04, high - 0.3, WOOD, { sides: 8 })),
  ];
  door.add(solid(bars));
  g.add(door);
  g.position.set(CAGE.x, 0, CAGE.z);
  return { object: g, door, w };
}

/** A small iron stove with a flat top for the pan. */
function stove() {
  const inked = [
    block([0, 0.55, 0], [1.1, 0.8, 0.7], IRON, 0.1),
    block([0, STOVE.top - 0.04, 0.02], [1.24, 0.09, 0.8], '#59636b', 0.03),
    ...[-0.45, 0.45].map((x) => rod([x, 0.08, 0.22], 0.05, 0.18, IRON)),
    rod([-0.32, 3.6, -0.22], 0.1, 5.2, IRON, { sides: 10 }),
    rod([-0.32, 4.4, -0.22], 0.14, 0.1, IRON, { sides: 10 }),
    block([0, 0.5, 0.37], [0.55, 0.42, 0.04], '#59636b', 0.03),
    rod([0.2, 0.5, 0.41], 0.025, 0.14, '#c9a15a'),
    rod([0.22, STOVE.top + 0.02, 0.05], 0.22, 0.02, '#2f353a', { sides: 16 }),
  ];
  return placed(solid(inked), STOVE.x, 0, STOVE.z);
}

/** A table with a checked cloth. */
function table() {
  const { top } = TABLE;
  const inked = [block([0, top - 0.05, 0], [1.9, 0.1, 1], '#a8703f', 0.04)];
  for (const x of [-0.8, 0.8]) for (const z of [-0.36, 0.36]) inked.push(block([x, (top - 0.1) / 2, z], [0.12, top - 0.1, 0.12], WOOD, 0.03));
  const cloth = [block([0, top + 0.008, 0], [1.3, 0.016, 1.02], '#fff1d8', 0.005), block([0, top - 0.1, 0.512], [1.3, 0.2, 0.016], '#fff1d8', 0.005)];
  for (let i = -2; i <= 2; i += 1) cloth.push(block([i * 0.26, top + 0.019, 0], [0.09, 0.008, 1.02], '#e2685c', 0.002), block([i * 0.26, top - 0.1, 0.524], [0.09, 0.2, 0.008], '#e2685c', 0.002));
  return placed(solid(inked, cloth), TABLE.x, 0, TABLE.z);
}

/** A cupboard against the back wall with two doors that swing open on what is kept in it. */
function cupboard() {
  const g = new Group();
  const [w, high, front] = [1.16, 2.1, 0.27];
  const shelf = CHEST.y - 0.03;
  g.add(
    solid(
      [
        ...[-1, 1].map((s) => block([(s * w) / 2, high / 2, 0], [0.09, high, 0.56], '#7a4a28', 0.02)),
        block([0, high + 0.05, 0.01], [w + 0.22, 0.13, 0.64], '#6b4326', 0.04),
        block([0, shelf, 0], [w, 0.07, 0.54], '#a8703f', 0.02),
        block([0, shelf / 2, 0], [w - 0.04, shelf, 0.5], '#8a5a32', 0.03),
        rod([-0.12, shelf / 2, 0.27], 0.04, 0.05, '#c9a15a', { axis: 'z' }),
      ],
      [block([0, (shelf + high) / 2, -0.25], [w - 0.06, high - shelf, 0.03], '#5a3a24', 0.005)],
    ),
  );
  const doors = [-1, 1].map((s) => {
    const door = new Group();
    door.position.set((s * w) / 2, shelf + 0.04, front + 0.02);
    const wide = w / 2 - 0.005;
    const tall = high - shelf - 0.06;
    door.add(
      solid([
        block([(-s * wide) / 2, tall / 2, 0], [wide, tall, 0.06], '#9a6236', 0.03),
        block([(-s * wide) / 2, tall / 2, 0.035], [wide - 0.16, tall - 0.18, 0.02], '#b57a46', 0.008),
        ball([-s * (wide - 0.08), tall / 2, 0.07], 0.04, '#f2c14e'),
      ]),
    );
    g.add(door);
    return door;
  });
  g.position.set(CHEST.x, 0, CHEST.z);
  return { object: g, doors };
}

/** The chest of pearls, with a lid that opens. */
function chest() {
  const g = new Group();
  g.add(
    solid([
      block([0, 0.28, 0], [0.9, 0.5, 0.56], '#8a4a2a', 0.08),
      ...[-0.3, 0.3].map((x) => block([x, 0.28, 0.29], [0.08, 0.5, 0.02], '#c9a15a', 0.008)),
    ]),
  );
  const lid = new Group();
  lid.position.set(0, 0.53, -0.28);
  lid.add(solid([rod([0, 0.02, 0.28], 0.29, 0.9, '#9a5530', { axis: 'x', sides: 16 }), block([0, 0.2, 0.55], [0.12, 0.16, 0.05], '#c9a15a', 0.02)]));
  g.add(lid);
  const pearls = [];
  for (let i = 0; i < 34; i += 1) pearls.push(ball([rnd(-0.36, 0.36), 0.52 + rnd(0, 0.07), rnd(-0.2, 0.2)], 0.066, ['#fdf8ee', '#f3ecf6', '#fdeee8'][i % 3], null, null, [10, 8]));
  g.add(solid(pearls, [flat([0.1, 0.62, 0.16], [0.02, 0.02, 0.01], '#ffffff')]));
  g.position.set(CHEST.x, CHEST.y, CHEST.z + 0.02);
  g.scale.setScalar(0.88);
  return { object: g, lid };
}

/** What hangs on her wall is hers alone: a shelf of sweet jars, and a lollipop as large as a clock. */
function sweetWall() {
  const [x, y, z] = [-0.95, 2.62, BACK + 0.22];
  const inked = [block([x, y, z], [1.9, 0.09, 0.4], '#a8703f', 0.02)];
  for (const side of [-0.7, 0.7]) inked.push(block([x + side, y - 0.17, BACK + 0.1], [0.09, 0.28, 0.14], '#8a5a32', 0.02));
  const sweets = [];
  [['#ff7d92', 0.4], ['#ffb020', 0.52], ['#3fb3a4', 0.34]].forEach(([colour, tall], i) => {
    const at = x + (i - 1) * 0.58;
    inked.push(rod([at, y + 0.05 + tall / 2, z], 0.2, tall, '#d9eef0', { sides: 12 }), rod([at, y + 0.1 + tall, z], 0.14, 0.09, '#c9573f', { sides: 12 }));
    for (let n = 0; n < Math.round(tall * 16); n += 1) sweets.push(ball([at + ((n % 3) - 1) * 0.11 + (n % 2) * 0.02, y + 0.12 + Math.floor(n / 3) * 0.12, z + 0.2], 0.06, colour, null, null, [8, 6]));
  });
  inked.push(rod([5.3, 2, BACK + 0.08], 0.045, 0.9, '#fff6f2', { sides: 8 }));
  [0.46, 0.34, 0.22, 0.1].forEach((r, i) => inked.push(rod([5.3, 2.75, BACK + 0.08 + i * 0.02], r, 0.07, i % 2 ? '#ffffff' : '#e2455a', { sides: 18, axis: 'z' })));
  return { inked, sweets };
}

/** A round rug in the colours of a peppermint, just off the boards and under the shadows. */
const mint = () => [2.2, 1.65, 1.1, 0.55].map((r, i) => ball([0, 0.002 + i * 0.002, 0.9], [r, 0.006, r * 0.45], i % 2 ? '#f6e4e2' : '#c9617a', null, null, [28, 6]));

/** @param {import('three').PointLight} lamp */
export function kitchen(lamp) {
  reseed(907);
  const g = new Group();
  const painted = createRoom({
    back: BACK,
    paper: 'lime',
    lamp: [-0.5, 2.2, -1],
    hung: [['herbs', -5.4, 3.2, 2.4]],
  });
  g.add(painted.group);
  const beams = [block([0, 4.4, BACK + 0.12], [20, 0.28, 0.24], '#8a5a32', 0.05), block([0, 0.08, BACK + 0.06], [20, 0.16, 0.08], '#8d5630', 0.02)];
  // Candy canes for posts: this kitchen is inside a house of cake.
  for (const x of [-4.8, 4.9]) for (let i = 0; i < 16; i += 1) beams.push(rod([x, 0.14 + i * 0.27, BACK + 0.2], 0.15, 0.275, i % 2 ? '#ffffff' : '#e2455a', { sides: 10 }));
  for (let i = 0; i < 44; i += 1) beams.push(ball([-6.2 + i * 0.29, 4.26 - [0, 0.09, 0.03, 0.13][i % 4], BACK + 0.24], [0.16, 0.08 + [0, 0.07, 0.02, 0.1][i % 4], 0.05], '#fff6f2', null, null, [8, 6]));
  // A jar of sweets on the oven's shelf.
  const jar = [OVEN.x + 0.95, 2.55, OVEN.z + 0.45];
  beams.push(rod([jar[0], jar[1] + 0.22, jar[2]], 0.23, 0.44, '#d9eef0', { sides: 14 }), rod([jar[0], jar[1] + 0.49, jar[2]], 0.17, 0.1, '#c9573f', { sides: 14 }));
  // A broom in the corner, and a string of onions.
  beams.push(rod([-4.45, 1.15, -2.3], 0.035, 2.2, '#c9925a', { rot: [0, 0, 0.12] }), rod([-4.3, 0.22, -2.3], 0.2, 0.45, '#d9a441', { top: 0.07, rot: [0, 0, 0.12] }));
  const string = [rope([[1.72, 4.3, -2.45], [1.7, 3.2, -2.4]], 0.015, '#8a6a3f', 6)];
  for (let i = 0; i < 4; i += 1) string.push(ball([1.7 + (i % 2) * 0.14 - 0.07, 3.75 - i * 0.2, -2.38], [0.11, 0.12, 0.1], i % 2 ? '#d8893a' : '#c46f2e'));
  const sweets = Array.from({ length: 9 }, (_, i) => ball([jar[0] + ((i % 3) - 1) * 0.11, jar[1] + 0.09 + Math.floor(i / 3) * 0.12, jar[2] + 0.23], 0.06, ['#ff7d92', '#ffd24d', '#7fd0c4', '#b58be8'][i % 4], null, null, [8, 6]));
  const wall = sweetWall();
  g.add(solid([...beams, ...wall.inked], [...string, ...sweets, ...wall.sweets, ...mint()]));
  const o = oven();
  const c = cage();
  const ch = chest();
  const cup = cupboard();
  // The cupboard and the chest are one picture, with their doors and lid as bones of it.
  const treasure = new Group();
  treasure.add(cup.object, ch.object);
  const furniture = bake(treasure);
  const lid = furniture.bone(ch.lid);
  const doors = cup.doors.map(furniture.bone);
  // On the door, and before it: it stays behind when the door swings.
  const locks = lock([CAGE.x + 0.7, 1.12, CAGE.z + CAGE.deep / 2 + 0.14]);
  g.add(o.object, c.object, locks.object, stove(), table(), furniture.object);
  return {
    group: g,
    oven: o,
    cage: c,
    lock: locks,
    chest: { lid },
    cupboard: { doors },
    painted,
    reset() {
      o.door.rotation.y = -2.1;
      c.door.rotation.y = 0;
      locks.reset();
      lid.rotation.x = 0;
      for (const door of doors) door.rotation.y = 0;
      painted.light(0.12, 0.5);
      lamp.position.set(-0.5, 2.4, 0.4);
    },
    load: painted.load,
    update() {},
  };
}
