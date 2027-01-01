/**
 * @file Inside the robbers' house, once it is the musicians': the hearth, the table with all its food, the
 * straw, the door, the window they came through, and a beam for the cock.
 */

import { Group } from 'three';
import { createRoom } from '../../../render/room/room.js';
import { ball, flat, placed, plank as block, rod, rope, solid } from '../../../render/figures/shapes.js';
import { reseed, rnd } from '../../../render/scenery.js';
import { spread } from './yard.js';

const BACK = -2.6;
const WOOD = '#8a5a32';
/** Where each finds a place: the fire for the cat, the door for the dog, the straw for the donkey. */
export const FIRE = Object.freeze({ x: -2.9, z: -1.7 });
export const MAT = Object.freeze([2.45, -0.9]);
export const DOOR_X = 3.2;
export const STRAW = Object.freeze([-1.25, -1.35]);
export const BOARD = Object.freeze({ x: 1, z: -0.55, top: 0.72 });
export const BEAM = Object.freeze([0.1, 2.95, -2.2]);

function hearth() {
  const g = new Group();
  const stones = ['#9a928c', '#aaa29a', '#8a827e'];
  const inked = [
    block([0, 1.52, 0], [1.9, 0.18, 0.62], '#6e4a30', 0.05),
    // The chimney goes up through the ceiling, and holds the end of the beam.
    block([0, 3.3, -0.16], [1.1, 3.5, 0.34], '#a39c96', 0.08),
  ];
  for (const s of [-1, 1]) for (let i = 0; i < 6; i += 1) inked.push(block([s * 0.72 + rnd(-0.02, 0.02), 0.12 + i * 0.24, 0], [0.36, 0.22, 0.52], stones[(i + (s > 0 ? 1 : 0)) % 3], 0.07));
  const hollow = [block([0, 0.75, -0.22], [1.1, 1.4, 0.06], '#3a2622', 0.01), block([0, 0.04, 0.16], [1.5, 0.08, 0.7], '#6f6a66', 0.02)];
  const logs = [
    rod([-0.12, 0.17, 0.02], 0.085, 0.75, '#6b4326', { axis: 'x', sides: 9 }),
    rod([0.16, 0.16, 0.16], 0.07, 0.6, '#7d5130', { rot: [0, 0.6, Math.PI / 2], sides: 9 }),
  ];
  g.add(solid([...inked, ...logs], hollow));
  const flames = [[-0.22, 0.4, 0.75], [0.06, 0.52, 1.05], [0.28, 0.36, 0.65]].map(([x, h, s]) => {
    const flame = placed(solid([], [
      ball([0, h * 0.5, 0], [0.13 * s, h * 0.6, 0.08], '#ff8a2a', (v, u) => { v.x *= 1 - Math.max(0, u.y) * 0.85; }),
      ball([0, h * 0.3, 0.05], [0.07 * s, h * 0.36, 0.05], '#ffd24d', (v, u) => { v.x *= 1 - Math.max(0, u.y) * 0.85; }),
    ]), x, 0.18, 0.08);
    g.add(flame);
    return flame;
  });
  g.position.set(FIRE.x, 0, BACK + 0.42);
  g.rotation.y = 0.16;
  return { object: g, flames };
}

function table() {
  const { x, z, top } = BOARD;
  return placed(solid([
    block([0, top - 0.045, 0], [1.9, 0.09, 0.85], '#a8703f', 0.035),
    ...[-0.8, 0.8].flatMap((dx) => [-0.3, 0.3].map((dz) => block([dx, (top - 0.09) / 2, dz], [0.11, top - 0.09, 0.11], WOOD, 0.03))),
    ...spread(top),
  ]), x, 0, z);
}

/** Loose straw in a heap, deep enough for a donkey. */
function straw() {
  const list = [ball([0, 0.02, 0], [0.9, 0.13, 0.55], '#d9ac4a', (v, u) => { v.multiplyScalar(1 + 0.09 * Math.sin(u.x * 13) * Math.sin(u.z * 11)); })];
  for (let i = 0; i < 46; i += 1) {
    const [a, d] = [rnd(0, Math.PI * 2), Math.sqrt(rnd(0, 1))];
    const [x, z] = [Math.cos(a) * d * 1.05, Math.sin(a) * d * 0.66];
    list.push(rope([[x, 0.07 + (1 - d) * 0.08, z], [x + rnd(-0.14, 0.14), 0.1 + (1 - d) * 0.09, z + rnd(-0.14, 0.14)]], 0.012, i % 2 ? '#f0cc6a' : '#c99a38', 2));
  }
  return placed(solid([], list), STRAW[0], 0, STRAW[1]);
}

/** The door turns on its right side; behind it is the night. */
function door() {
  const z = BACK + 0.06;
  const g = new Group();
  const leaf = new Group();
  leaf.add(solid([
    block([-0.52, 1.05, 0], [1.05, 2.1, 0.08], '#6e4a30', 0.1),
    ball([-0.84, 1.02, 0.08], 0.05, '#e8b84a'),
    ...[0.5, 1.6].map((y) => block([-0.5, y, 0.06], [0.9, 0.1, 0.03], '#3a4147', 0.01)),
  ]));
  leaf.position.set(DOOR_X + 0.52, 0, z + 0.03);
  g.add(solid([block([DOOR_X, 2.16, z + 0.04], [1.3, 0.13, 0.14], '#4a3020', 0.04)], [block([DOOR_X, 1.05, z - 0.03], [1.02, 2.08, 0.01], '#1c2550', 0.003)]), leaf);
  return { object: g, leaf };
}

function window_() {
  const z = BACK + 0.06;
  const inked = [
    // The window they came through: the cross is gone.
    block([1.35, 2.52, z], [1.5, 0.1, 0.1], '#4a3020', 0.03),
    block([1.35, 1.38, z + 0.04], [1.6, 0.12, 0.22], '#4a3020', 0.03),
    ...[-1, 1].map((s) => block([1.35 + s * 0.72, 1.95, z], [0.1, 1.2, 0.1], '#4a3020', 0.03)),
    rod([1.1, 1.5, z + 0.04], 0.025, 0.25, '#4a3020', { rot: [0, 0, 0.9] }),
  ];
  const night = [
    block([1.35, 1.95, z - 0.01], [1.36, 1.06, 0.01], '#26386a', 0.003),
    flat([1.75, 2.22, z], [0.13, 0.13, 0.008], '#fff1b8'),
    ...[[0.95, 2.25], [1.2, 1.75], [1.85, 1.68], [0.85, 1.85]].map(([x, y]) => flat([x, y, z], [0.018, 0.018, 0.006], '#fff6cf')),
  ];
  return solid(inked, night);
}

/** The walls are of logs, as outside, with what the robbers left on their nails. */
function walls() {
  const logs = [];
  for (let i = 0; i < 17; i += 1) {
    const y = 0.16 + i * 0.31;
    // Each row is two logs, joined somewhere else than the row below.
    const joint = rnd(-3.5, 3.5);
    for (const [a, b] of [[-8, joint - 0.01], [joint + 0.01, 8]]) logs.push(rod([(a + b) / 2, y, BACK - 0.13], 0.165, b - a, ['#76503a', '#6c4833', '#80573d'][(i + (a < joint - 1 ? 0 : 1)) % 3], { axis: 'x', sides: 9 }));
  }
  const nail = (x, y) => ball([x, y, BACK + 0.11], 0.03, '#3a3236');
  const hat = (x, y, turn, colour, band) => [
    ball([x, y - 0.05, BACK + 0.1], [0.25, 0.055, 0.07], colour, null, [0, 0, turn]),
    ball([x - Math.sin(turn) * 0.11, y + 0.06, BACK + 0.09], [0.15, 0.15, 0.07], colour, null, [0, 0, turn]),
    ball([x - Math.sin(turn) * 0.04, y + 0.01, BACK + 0.14], [0.16, 0.032, 0.035], band, null, [0, 0, turn]),
  ];
  const things = [
    ...hat(-4.4, 2.15, 0.28, '#5d6470', '#a8403a'), nail(-4.4, 2.34),
    ...hat(-4.2, 1.45, -0.4, '#6d7c3c', '#d9a05a'), nail(-4.2, 1.64),
    ...hat(4.35, 1.9, 0.5, '#b8453c', '#f3e3c2'), nail(4.35, 2.09),
    // A plank that was put up in a hurry: it hangs by one nail.
    block([4.6, 1.15, BACK + 0.09], [1.1, 0.14, 0.08], '#a8703f', 0.02, [0, 0, -0.34]), nail(4.15, 1.31),
  ];
  return solid(logs, things);
}

/** The beam that runs under the ceiling, where a cock can sit. */
function beam() {
  const [, y, z] = BEAM;
  const wood = '#6e4a30';
  const [left, right] = [-2.75, 3.95];
  const inked = [
    rod([(left + right) / 2, y - 0.11, z], 0.11, right - left, wood, { axis: 'x', sides: 10 }),
    // Its right end rests on a post, its left one in the chimney.
    block([right - 0.1, (y - 0.2) / 2, z - 0.05], [0.2, y - 0.2, 0.2], wood, 0.04),
    rod([right - 0.42, y - 0.48, z - 0.02], 0.055, 0.66, wood, { rot: [0, 0, 0.72] }),
  ];
  // The robbers' provisions hang from it: sausages on a string, and a ham.
  const plain = [];
  for (const x of [-1.75, -1.5]) {
    plain.push(rope([[x, y - 0.2, z], [x + 0.02, y - 0.44, z + 0.03]], 0.01, '#c9b48a', 3));
    for (let i = 0; i < 3; i += 1) inked.push(ball([x + 0.02 + (i % 2) * 0.05, y - 0.52 - i * 0.15, z + 0.03], [0.065, 0.095, 0.065], '#b4503c', null, [0, 0, (i % 2 ? -1 : 1) * 0.35]));
  }
  inked.push(ball([2.15, y - 0.55, z + 0.05], [0.17, 0.25, 0.15], '#c9734a', (v, u) => { const k = 1 - Math.max(0, u.y) * 0.5; v.x *= k; v.z *= k; }));
  plain.push(rope([[2.15, y - 0.2, z], [2.15, y - 0.32, z + 0.05]], 0.012, '#c9b48a', 3), rod([2.15, y - 0.31, z + 0.05], 0.045, 0.07, '#f3e3c2'));
  const food = solid(inked.splice(3), plain);
  const g = new Group();
  g.add(solid(inked), food);
  return { object: g, food };
}

/** The wooden spoons on their rack: Pip gets them all in the end. */
function spoons() {
  const inked = [block([0, 0.3, 0], [1.05, 0.1, 0.07], WOOD, 0.02)];
  const plain = [];
  for (let i = 0; i < 5; i += 1) {
    const x = -0.4 + i * 0.2;
    inked.push(ball([x, -0.17, 0.03], [0.065, 0.095, 0.03], i % 2 ? '#d9a56f' : '#c78a52'));
    inked.push(rod([x, 0.08, 0.03], 0.018, 0.36, i % 2 ? '#d9a56f' : '#c78a52', { sides: 7 }));
    plain.push(ball([x, 0.3, 0.05], 0.022, '#4a3020'));
  }
  return placed(solid(inked, plain), -1.3, 1.62, BACK + 0.08);
}

/** @param {import('three').PointLight} lamp */
export function inside(lamp) {
  reseed(733);
  const g = new Group();
  const painted = createRoom({
    back: BACK,
    paper: 'lime',
    lamp: [FIRE.x, 0.9, BACK + 0.9],
    hung: [
      ['shelf', 2.25, 1.75, 1.25, BACK + 0.07],
      ['herbs', 4.9, 2.4, 1.6, BACK + 0.07],
      ['clock', -0.35, 2.05, 0.5, BACK + 0.07],
    ],
    laid: [['rug', 1.5, 0.75, 3.6, 1.8]],
  });
  const fire = hearth();
  const board = table();
  const way = door();
  const pane = window_();
  const rafter = beam();
  const rack = spoons();
  /** What hangs on the wall or stands before it, and would mix with the shadows. */
  const hanging = [board, way.object, pane, rafter.food, rack];
  g.add(painted.group, walls(), fire.object, board, straw(), way.object, pane, rafter.object, rack, placed(solid([ball([0, 0.015, 0], [0.55, 0.035, 0.34], '#b4573f')], [ball([0, 0.035, 0], [0.38, 0.02, 0.22], '#d9a05a')]), MAT[0], 0, MAT[1]));
  /** How far the door is open, and how far it should be. */
  let open = 0;
  let wide = 0;
  /** How dark the room is, and how high the fire burns. */
  let night = 0;
  let burning = 1;
  return {
    group: g,
    room: painted,
    /** @param {number} n from 0, lamp and fire, to 1, dark @param {number} f how high the fire burns, 0 to 1 */
    light(n, f) {
      night = n;
      burning = f;
    },
    reset() {
      night = 0;
      burning = 1;
      open = 0;
      wide = 0;
      way.leaf.rotation.y = 0;
      for (const thing of hanging) thing.visible = true;
      painted.walls(true);
    },
    /** The wall is emptied, where only shadows should be seen on it. */
    bare() {
      for (const thing of hanging) thing.visible = false;
      painted.walls(false);
    },
    /** The door flies open. */
    door() {
      wide = 1.8;
    },
    update(t, calm, dt = 0.016) {
      open += (wide - open) * Math.min(1, dt * 9);
      way.leaf.rotation.y = open;
      const flicker = calm ? 0 : Math.sin(t * 9) * 0.08 + Math.sin(t * 23) * 0.05;
      fire.flames.forEach((flame, i) => {
        const s = burning * (1 + (calm ? 0 : Math.sin(t * 11 + i * 2.1) * 0.16));
        flame.scale.set(1, Math.max(0.05, s), 1);
        flame.visible = burning > 0.06;
      });
      painted.light(night, burning * (1 + flicker));
      if (!g.visible) return;
      lamp.position.set(FIRE.x + 0.3, 0.9, FIRE.z + 0.6);
      lamp.intensity = burning * (3.2 + flicker * 5) * (0.35 + night * 0.65);
    },
  };
}
