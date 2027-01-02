/**
 * @file The great hall of the castle: a wall of pale stone with tall windows on the stars, red hangings, a
 * chandelier, a tiled floor, and the long table with its cloth. The same hall holds the ball and the wedding.
 */

import { Group } from 'three';
import { ball, flat, loop, plank as block, rod, rope, solid } from '../../../render/figures/shapes.js';
import { reseed, rnd } from '../../../render/scenery.js';
import { wallClock } from './clock.js';

const BACK = -3.4;
const STONE = '#efe6f4';
const GOLD = '#e8b23c';
const RED = '#b8404a';
export const TABLE = Object.freeze({ y: 0.74, z: -1.05, wide: 5.9 });
/** Where the chairs behind the table stand, from left to right; few enough for a phone held upright. */
export const SEATS = Object.freeze([-2.88, -1.9, -1.04, 0, 1.04, 1.9, 2.88].map((x) => Object.freeze([x, -1.77])));
/** The door in the back wall, at the right: where the wolf knocks. */
export const DOOR = Object.freeze({ x: 4.7, z: BACK, wide: 1.1 });
/** How far behind the wall the night outside the door is. */
const BEYOND = BACK - 1.6;
/** One more seat at the right end of the table: there is always room. */
export const END_SEAT = Object.freeze([3.75, -0.6]);

/** The night over the windows and the door, and the evening of the wedding, when the stars have yet to come. */
const NIGHT = '#353c72';
const EVENING = '#8f7fb8';
const GLOW = '#f0b3a0';

/** The evening sky in front of a night sky: as wide, with the last light low down. */
const evening = (x, low, high, wide, z) => [
  block([x, (low + high) / 2, z], [wide, high - low, 0.012], EVENING, 0.004),
  ball([x, high, z], [wide / 2, wide * 0.45, 0.008], EVENING),
  block([x, low + (high - low) * 0.22, z + 0.003], [wide, (high - low) * 0.44, 0.012], GLOW, 0.004),
];

/** A tall window with a round top: night sky and stars in a frame of stone, on a wall at `z`. */
export function windows(x, wall = BACK) {
  const inked = [block([x, 2.3, wall + 0.06], [1.2, 2.4, 0.14], '#d5c6e6', 0.06), ball([x, 3.5, wall + 0.06], [0.6, 0.55, 0.09], '#d5c6e6'), block([x, 1.05, wall + 0.16], [1.4, 0.12, 0.3], '#cbb9e0', 0.03)];
  const plain = [
    block([x, 2.3, wall + 0.14], [0.94, 2.2, 0.02], NIGHT, 0.01),
    ball([x, 3.4, wall + 0.14], [0.47, 0.42, 0.012], NIGHT),
    block([x, 2.4, wall + 0.185], [0.05, 2.5, 0.01], '#d5c6e6', 0.005),
    ...[1.75, 2.7].map((y) => block([x, y, wall + 0.185], [0.94, 0.05, 0.01], '#d5c6e6', 0.005)),
    ...Array.from({ length: 9 }, () => flat([x + rnd(-0.38, 0.38), rnd(1.35, 3.6), wall + 0.165], [0.022, 0.022, 0.006], '#fff2b8')),
  ];
  return { inked, plain };
}

/** A red hanging with a gold rod, a fringe and a leaf on it, on a wall at `z`. */
export function hanging(x, wall = BACK) {
  const inked = [rod([x, 3.95, wall + 0.16], 0.035, 0.9, GOLD, { axis: 'x' }), ball([x - 0.47, 3.95, wall + 0.16], 0.065, GOLD), ball([x + 0.47, 3.95, wall + 0.16], 0.065, GOLD), block([x, 2.9, wall + 0.12], [0.72, 2, 0.05], RED, 0.02)];
  const plain = [
    ...Array.from({ length: 7 }, (_, i) => rod([x - 0.3 + i * 0.1, 1.82, wall + 0.13], 0.035, 0.17, '#f2c14e', { top: 0.015, sides: 6 })),
    flat([x, 3.1, wall + 0.155], [0.12, 0.23, 0.008], '#f2c14e', [0, 0, 0.5]),
    rope([[x - 0.1, 2.9, wall + 0.165], [x + 0.08, 3.26, wall + 0.165]], 0.012, RED, 2),
  ];
  return { inked, plain };
}

/** A column of stone with a base and a crown. */
const column = (x, z = BACK + 0.35) => [
  rod([x, 2.5, z], 0.26, 4.8, STONE, { sides: 16 }),
  rod([x, 0.14, z], 0.38, 0.28, '#d9cbe8', { sides: 16 }),
  rod([x, 0.34, z], 0.32, 0.12, STONE, { sides: 16 }),
  loop([x, 4.25, z], 0.28, 0.07, GOLD, { rot: [Math.PI / 2, 0, 0] }),
  rod([x, 4.62, z], 0.27, 0.34, '#d9cbe8', { top: 0.44, sides: 16 }),
];

/** Wheels of candles that hang on chains. */
function chandelier(x, y, z) {
  const inked = [loop([x, y, z], 0.68, 0.045, GOLD, { rot: [Math.PI / 2, 0, 0], seg: [5, 24] }), loop([x, y - 0.18, z], 0.3, 0.03, GOLD, { rot: [Math.PI / 2, 0, 0], seg: [4, 16] })];
  const plain = [];
  for (let i = 0; i < 3; i += 1) {
    const a = (i / 3) * Math.PI * 2;
    plain.push(rope([[x + Math.sin(a) * 0.66, y, z + Math.cos(a) * 0.66], [x, y + 1.4, z]], 0.012, '#c29730', 2));
  }
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const [cx, cz] = [x + Math.sin(a) * 0.68, z + Math.cos(a) * 0.68];
    inked.push(rod([cx, y + 0.13, cz], 0.035, 0.18, '#fdf6e3', { sides: 7 }));
    plain.push(ball([cx, y + 0.29, cz], [0.032, 0.062, 0.032], '#ffc23d', null, null, [6, 5]), ball([cx, y - 0.08, cz], 0.028, '#bfe6ff', null, null, [6, 5]));
  }
  return { inked, plain };
}

/** Tiles of two stones, and the red carpet down the middle. */
function floor() {
  const plain = [];
  for (let ix = -11; ix <= 11; ix += 1) {
    for (let iz = -4; iz <= 5; iz += 1) {
      plain.push(block([ix * 0.9, -0.03, iz * 0.9 + 0.1], [0.895, 0.06, 0.895], (ix + iz) % 2 ? '#e9dcc8' : '#d6c3ae', 0.005));
    }
  }
  plain.push(block([0, 0.005, 1.6], [2.4, 0.012, 5.6], RED, 0.004), ...[-1.13, 1.13].map((x) => block([x, 0.014, 1.6], [0.07, 0.008, 5.6], '#f2c14e', 0.002)));
  return plain;
}

/** The long table with its cloth that hangs to near the floor, and the chairs behind it. */
function longTable(wide = TABLE.wide, z = TABLE.z) {
  const { y } = TABLE;
  const inked = [block([0, y - 0.03, z], [wide, 0.07, 0.92], '#fdf8ee', 0.025), block([0, y - 0.24, z + 0.45], [wide, 0.4, 0.04], '#fdf8ee', 0.015)];
  const plain = [];
  for (let i = 0; i < Math.round(wide / 0.42); i += 1) {
    const x = -wide / 2 + 0.21 + i * 0.42;
    plain.push(ball([x, y - 0.43, z + 0.47], [0.2, 0.09, 0.025], '#fdf8ee', null, null, [10, 6]), ball([x, y - 0.46, z + 0.49], [0.035, 0.035, 0.012], GOLD, null, null, [6, 5]));
  }
  plain.push(block([0, y - 0.07, z + 0.477], [wide, 0.035, 0.008], GOLD, 0.002));
  for (const x of [-wide / 2 + 0.2, wide / 2 - 0.2]) inked.push(rod([x, (y - 0.06) / 2, z - 0.25], 0.06, y - 0.06, '#8a5a32', { sides: 8 }));
  return { inked, plain };
}

/** A chair with a high back, its seat at the height a person sits. */
export const chair = (x, z, colour = '#8a5a32') => [
  block([x, 0.32, z], [0.5, 0.08, 0.46], colour, 0.03),
  block([x, 0.9, z - 0.22], [0.48, 1.08, 0.07], colour, 0.04),
  block([x, 0.98, z - 0.18], [0.34, 0.68, 0.04], RED, 0.05),
  ball([x - 0.24, 1.48, z - 0.22], 0.055, GOLD),
  ball([x + 0.24, 1.48, z - 0.22], 0.055, GOLD),
  ...[-0.2, 0.2].flatMap((dx) => [-0.18, 0.18].map((dz) => rod([x + dx, 0.15, z + dz], 0.032, 0.3, colour, { sides: 6 }))),
];

/** A low, broad bench with a red cushion and no back: room for a wolf and his tail. */
const bench = (x, z) => [
  block([x, 0.13, z], [1.15, 0.08, 0.72], '#8a5a32', 0.03),
  block([x, 0.19, z], [1.05, 0.08, 0.64], RED, 0.04),
  ...[-1, 1].flatMap((a) => [-1, 1].map((b) => rod([x + a * 0.46, 0.06, z + b * 0.27], 0.05, 0.12, '#8a5a32', { sides: 6 }))),
];

/** Cake and porridge along the front of the table. */
function food() {
  const { y } = TABLE;
  const z = TABLE.z + 0.26;
  const cake = (x) => [
    rod([x, y + 0.02, z], 0.2, 0.025, GOLD, { sides: 14 }),
    rod([x, y + 0.1, z], 0.15, 0.14, '#e8b96a', { sides: 14 }),
    rod([x, y + 0.18, z], 0.16, 0.035, '#fff6ee', { sides: 14 }),
    ...[0, 1, 2, 3, 4].map((i) => ball([x + Math.sin(i * 1.26) * 0.11, y + 0.21, z + Math.cos(i * 1.26) * 0.11], 0.028, '#d8434f', null, null, [6, 5])),
  ];
  const pap = (x) => [
    ball([x, y + 0.07, z], [0.17, 0.11, 0.17], '#5f7fb8', (v, u) => {
      if (u.y > 0) v.y *= 0.2;
    }, null, [12, 8]),
    ball([x, y + 0.085, z], [0.145, 0.035, 0.145], '#fbf0cf', null, null, [12, 6]),
    flat([x - 0.03, y + 0.122, z], [0.05, 0.008, 0.04], '#c98a3a'),
  ];
  return [...pap(-2.4), ...cake(-0.52), ...pap(0.52), ...cake(1.47), ...pap(2.4)];
}

/** Flowers and leaves in garlands, for the wedding. */
function garlands() {
  const plain = [];
  for (let s = 0; s < 4; s += 1) {
    const x0 = -6 + s * 3;
    for (let i = 0; i <= 14; i += 1) {
      const u = i / 14;
      const [x, y] = [x0 + u * 3, 4.15 - Math.sin(u * Math.PI) * 0.55];
      plain.push(ball([x, y, BACK + 0.5], [0.13, 0.09, 0.09], i % 2 ? '#5fa050' : '#78b456', null, null, [8, 6]));
      if (i % 3 === 1) plain.push(ball([x, y - 0.04, BACK + 0.6], [0.075, 0.075, 0.05], ['#ff8ea3', '#ffffff', '#ffd24d'][i % 3], null, null, [8, 6]), flat([x, y - 0.04, BACK + 0.66], [0.025, 0.025, 0.01], '#f2a32c'));
    }
  }
  return plain;
}

/** The stone round the door, and the night far enough behind it that a wolf can stand in the opening. */
function doorway() {
  const { x, wide } = DOOR;
  const inked = [
    ...[-1, 1].map((s) => block([x + s * (wide / 2 + 0.08), 1.1, BACK + 0.1], [0.16, 2.2, 0.22], '#d5c6e6', 0.04)),
    loop([x, 2.15, BACK + 0.12], wide / 2 + 0.08, 0.09, '#d5c6e6', { arc: Math.PI, seg: [5, 12] }),
  ];
  const plain = [
    block([x, 1.5, BEYOND], [wide * 2.6, 3, 0.02], '#2f2a5c', 0.01),
    block([x, -0.03, (BACK + BEYOND) / 2], [wide * 2.6, 0.06, BACK - BEYOND], '#6f6880', 0.005),
    ball([x, 2.15, BACK + 0.04], [wide / 2, wide / 2, 0.02], '#2f2a5c', null, null, [12, 8]),
    ...[[-0.25, 2.2], [0.2, 2.3], [0.05, 2.45]].map(([a, y]) => flat([x + a, y, BACK + 0.085], [0.025, 0.025, 0.008], '#fff2b8')),
  ];
  return { inked, plain };
}

/** The leaf of the door, hung at its right side, so that it swings into the hall. */
function leaf() {
  const { wide } = DOOR;
  const plain = [
    block([-wide / 2, 1.08, 0], [wide, 2.16, 0.07], '#9a6536', 0.02),
    ball([-wide / 2, 2.15, 0], [wide / 2, wide / 2, 0.03], '#9a6536', null, null, [12, 8]),
    ...[-0.25, 0.25].map((a) => block([-wide / 2 + a, 1.2, 0.04], [0.03, 2.1, 0.01], '#7a4c28', 0.003)),
    ...[0.5, 1.75].map((y) => block([-wide / 2, y, 0.045], [wide * 0.92, 0.08, 0.012], '#4d4a55', 0.004)),
    ball([-wide * 0.84, 1.05, 0.07], 0.05, GOLD, null, null, [8, 6]),
  ];
  const g = solid([], plain);
  g.position.set(DOOR.x + wide / 2, 0, BACK + 0.2);
  return g;
}

/** @param {import('three').PointLight} lamp */
export function hall(lamp) {
  reseed(1201);
  const g = new Group();
  // The wall and its panelling stop on both sides of the door, and go on above it.
  const beside = (y, h, z, deep, colour, round) => [[-10, DOOR.x - DOOR.wide / 2], [DOOR.x + DOOR.wide / 2, 10]].map(([from, to]) => block([(from + to) / 2, y, z], [to - from, h, deep], colour, round));
  const inked = [
    ...beside(3, 6, BACK - 0.2, 0.3, STONE, 0.05), block([DOOR.x, 4.1, BACK - 0.2], [DOOR.wide + 0.1, 3.8, 0.3], STONE, 0.05),
    ...beside(0.5, 1, BACK, 0.1, '#d9cbe8', 0.02), ...beside(1.03, 0.08, BACK + 0.05, 0.1, GOLD, 0.02),
    block([0, 4.75, BACK + 0.08], [20, 0.3, 0.3], '#d9cbe8', 0.05),
  ];
  const plain = floor();
  // Blocks of stone that show in the wall.
  for (let i = 0; i < 40; i += 1) plain.push(block([rnd(-8, 8), rnd(1.4, 4.4), BACK - 0.04], [rnd(0.3, 0.6), 0.22, 0.02], i % 2 ? '#e6dbee' : '#f6f0fa', 0.01));
  for (const x of [-3.3, 0, 3.3]) {
    const w = windows(x);
    inked.push(...w.inked);
    plain.push(...w.plain);
  }
  for (const x of [-1.65, 1.65]) {
    const h = hanging(x);
    inked.push(...h.inked);
    plain.push(...h.plain);
  }
  for (const x of [-5, 6.5]) inked.push(...column(x));
  const way = doorway();
  inked.push(...way.inked);
  plain.push(...way.plain);
  for (const x of [-2.4, 2.4]) {
    const c = chandelier(x, 3.65, -1.6);
    inked.push(...c.inked);
    plain.push(...c.plain);
  }
  g.add(solid(inked, plain));
  const table = longTable();
  const furniture = [...table.inked];
  for (const [x, z] of SEATS) furniture.push(...chair(x, z));
  const set = solid(furniture, table.plain);
  g.add(set);
  // The low bench at the end is the wedding's too: nobody else sits there.
  const wedding = solid(bench(...END_SEAT), [...garlands(), ...food()]);
  wedding.visible = false;
  g.add(wedding);
  // In front of the stars, and behind the bars of the windows.
  const dusk = solid([], [-3.3, 0, 3.3].flatMap((at) => evening(at, 1.2, 3.4, 0.94, BACK + 0.168)).concat(evening(DOOR.x, 0, 2.15, DOOR.wide * 2.4, BEYOND + 0.03), ball([DOOR.x, 2.15, BACK + 0.095], [DOOR.wide / 2, DOOR.wide * 0.45, 0.008], EVENING)));
  dusk.visible = false;
  g.add(dusk);
  const door = leaf();
  g.add(door);
  const clock = wallClock([0, 3.05, BACK + 0.32], 0.5);
  g.add(clock.group);
  /** What the clock shows, and what it is on its way to. */
  let hour = 9;
  let late = 9;
  let open = false;
  let swung = 0;
  let knocked = 99;
  return {
    group: g,
    /** Klop, klop, klop: the door shakes under it. */
    knock() {
      knocked = 0;
    },
    open() {
      open = true;
    },
    /** The evening goes by: the hands run on to five to twelve. */
    late() {
      late = 11.92;
    },
    /** The table and the chairs. */
    table: set,
    /** @param {{ wedding?: boolean, table?: boolean }} [how] */
    reset({ wedding: on = false, table: laid = true } = {}) {
      wedding.visible = on;
      dusk.visible = on;
      set.visible = laid;
      open = false;
      swung = 0;
      knocked = 99;
      door.rotation.y = 0;
      hour = 9;
      late = 9;
      clock.time(hour);
      clock.group.visible = !on;
      lamp.position.set(0, 3, 0.4);
    },
    load: () => Promise.resolve(true),
    update(dt, calm) {
      if (open) swung = Math.min(1, swung + dt * (calm ? 3 : 0.9));
      knocked += dt;
      if (hour < late) {
        hour = Math.min(late, hour + dt * (calm ? 9 : 1.6));
        clock.time(hour);
      }
      const shake = knocked < 1.2 && !calm ? Math.sin(knocked * 38) * 0.035 * Math.max(0, Math.sin(knocked * 8)) : 0;
      door.rotation.y = shake + 1.9 * swung * swung * (3 - 2 * swung);
    },
  };
}
