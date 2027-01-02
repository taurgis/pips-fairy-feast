/**
 * @file The house of stone: brick walls with real openings for two windows, the door and a window in the
 * gable, so that the pigs look out from inside; a tiled roof, a chimney, and three places where the last
 * bricks still have to go.
 */

import { Group } from 'three';
import { bake, show } from '../../../render/figures/bake.js';
import { still } from '../places/parts.js';
import { ball, block, board_, ease, flat, rod, solid } from './boards.js';

const MORTAR = '#ead0b8';
export const BRICKS = ['#c4604a', '#b9553f', '#cc6a52', '#b45a46'];
const DARK = '#3b2620';
const WOOD = '#8d5a35';

/** Half the width, half the depth, and how high the walls and the ridge are. */
export const BRICK = Object.freeze({ w: 1.45, d: 0.62, wall: 1.55, ridge: 2.75 });
/** The openings in the front: `[x, y, width, height]`, the middle of each. */
export const OPENINGS = Object.freeze({
  left: [-0.9, 0.82, 0.6, 0.6],
  right: [0.9, 0.82, 0.6, 0.6],
  door: [0, 0.6, 0.68, 1.2],
  gable: [0, 1.93, 0.66, 0.54],
});
/** Where the three last bricks go, in front of the wall. */
export const GAPS = Object.freeze([[0.62, 1.42], [0.93, 1.42], [1.24, 1.42]]);
const BRICK_SIZE = [0.28, 0.12];
/** The wet cement beside the door, at the height of a paw, and where prints can be pressed into it. */
export const CEMENT = Object.freeze([0.75, 0.25]);
export const PAWS = Object.freeze([[0.57, 0.25], [0.93, 0.27], [0.75, 0.17]]);

/** The print of a fox: one pad and three toes. */
function paw([x, y]) {
  const z = BRICK.d + 0.099;
  const colour = '#857a6c';
  return solid([], [
    flat([x, y - 0.03, z], [0.07, 0.052, 0.006], colour),
    ...[-1, 0, 1].map((i) => flat([x + i * 0.063, y + 0.043 + (i ? 0 : 0.022), z], [0.028, 0.036, 0.006], colour)),
  ]);
}

/** How wide the front is at a height: under the eaves the whole wall, above that the gable. */
const half = (y) => (y <= BRICK.wall ? BRICK.w : BRICK.w * ((BRICK.ridge - y) / (BRICK.ridge - BRICK.wall)));

/** The front wall in strips, leaving the openings out; all of it, or the courses from `from` to `to`. */
function front(from = 0, to = BRICK.ridge) {
  const list = [];
  const open = Object.values(OPENINGS);
  const step = 0.1;
  for (let y = 0; y < BRICK.ridge - 0.12; y += step) {
    if (y + step / 2 < from || y + step / 2 >= to) continue;
    const reach = half(y + step / 2);
    /** The stretches of this strip that are wall. */
    let spans = [[-reach, reach]];
    for (const [x, cy, w, h] of open) {
      if (y + step / 2 <= cy - h / 2 || y + step / 2 >= cy + h / 2) continue;
      spans = spans.flatMap(([a, b]) => [[a, Math.min(b, x - w / 2)], [Math.max(a, x + w / 2), b]]).filter(([a, b]) => b - a > 0.02);
    }
    for (const [a, b] of spans) list.push(board_([(a + b) / 2, y + step / 2, BRICK.d], [b - a, step + 0.004, 0.1], MORTAR));
  }
  return list;
}

/** Whether a brick at `x`, `y` would hang over an opening or out of the wall. */
function blocked(x, y, w) {
  if (Math.abs(x) + w / 2 > half(y + 0.06) + 0.02) return true;
  if (GAPS.some(([gx, gy]) => Math.abs(x - gx) < (w + BRICK_SIZE[0]) / 2 && Math.abs(y - gy) < 0.1)) return true;
  return Object.values(OPENINGS).some(([ox, oy, ow, oh]) => Math.abs(x - ox) < (w + ow) / 2 + 0.03 && Math.abs(y - oy) < (BRICK_SIZE[1] + oh) / 2 + 0.03);
}

function bricks(from = 0, to = BRICK.ridge) {
  const list = [];
  let row = 0;
  for (let y = 0.08; y < BRICK.ridge - 0.25; y += 0.142) {
    for (let x = -BRICK.w - 0.1 + (row % 2) * 0.155; x < BRICK.w + 0.1; x += 0.31) {
      if (y < from || y >= to) break;
      // Cut short at the edges and the openings, rather than left out.
      for (const [cx, w] of [[x, BRICK_SIZE[0]], [x - 0.07, 0.13], [x + 0.07, 0.13]]) {
        if (blocked(cx, y, w)) continue;
        list.push(board_([cx, y, BRICK.d + 0.06], [w, BRICK_SIZE[1], 0.035], BRICKS[(row * 3 + Math.round(x * 10) + 20) % 4]));
        break;
      }
    }
    row += 1;
  }
  return list;
}

/** The side walls and the back wall, as high as `top`. */
function sides(top) {
  const { w, d } = BRICK;
  const list = [];
  for (const s of [-1, 1]) {
    list.push(block([s * w, top / 2, 0], [0.12, top, d * 2], '#b9553f', 0.03));
    for (let y = 0.15; y < top - 0.1; y += 0.28) {
      for (let z = -d + 0.2; z < d - 0.15; z += 0.36) list.push(board_([s * (w + 0.065), y, z + ((y * 10) % 2 > 1 ? 0.1 : 0)], [0.012, 0.11, 0.26], BRICKS[2]));
    }
  }
  list.push(block([0, top / 2, -d], [w * 2, top, 0.1], '#a94f3d', 0.02));
  return list;
}

/** Dark inside, behind whoever looks out of a window below; and above, in the gable. */
const darkBelow = () => [board_([0, 0.85, -0.2], [BRICK.w * 2 - 0.2, 1.5, 0.04], DARK)];
const darkAbove = () => [board_([0, 1.95, -0.05], [1, 0.7, 0.04], DARK), board_([0, 1.56, 0.1], [BRICK.w * 2 - 0.2, 0.06, 0.9], DARK)];

/** The roof, the ridge and the gable's own roof. */
function roof() {
  const { w, d, wall, ridge } = BRICK;
  const list = [];
  // Overhanging, with rows of tiles.
  const eave = { y: wall - 0.04, z: d + 0.26 };
  const long = Math.hypot(ridge - eave.y, eave.z);
  const tilt = Math.atan2(ridge - eave.y, eave.z);
  // The slopes are cut away over the gable in front, so that its window shows: two strips beside it.
  for (const s of [1, -1]) {
    const slope = (x, width) => {
      list.push(block([x, (ridge + eave.y) / 2 + 0.08, (s * eave.z) / 2], [width, 0.12, long + 0.1], s > 0 ? '#7b3f55' : '#6d3649', 0.05, [s * tilt, 0, 0]));
      for (let k = 0.12; k < 0.95; k += 0.2) {
        list.push(rod([x, ridge - (ridge - eave.y) * k + 0.15, s * eave.z * k], 0.035, width, '#8c4a61', { axis: 'x', sides: 7 }));
      }
    };
    if (s < 0) slope(0, w * 2 + 0.36);
    else {
      slope(-w * 0.74, w * 0.52 + 0.36);
      slope(w * 0.74, w * 0.52 + 0.36);
      // Over the gable only the top of the slope, down to where its own roof takes over.
      list.push(block([0, ridge - (ridge - eave.y) * 0.17 + 0.07, eave.z * 0.17], [w * 0.8, 0.1, long * 0.36], '#7b3f55', 0.04, [tilt, 0, 0]));
    }
  }
  list.push(rod([0, ridge + 0.14, 0], 0.09, w * 2 + 0.4, '#5f2f40', { axis: 'x' }));
  // The edges of the gable, a board along each.
  const edge = Math.hypot(w, ridge - wall);
  const lean = Math.atan2(ridge - wall, w);
  for (const s of [-1, 1]) {
    list.push(block([s * (w / 2 + 0.03), (wall + ridge) / 2 + 0.03, d + 0.09], [edge + 0.2, 0.13, 0.14], '#7b3f55', 0.04, [0, 0, -s * lean]));
    // The gable has a roof of its own, back to the large one: else one sees into the dark beside it.
    const reach = w * 0.62;
    const low = ridge - ((ridge - wall) * reach) / w;
    list.push(block([(s * reach) / 2, (ridge + low) / 2 + 0.07, d / 2 + 0.03], [Math.hypot(reach, ridge - low) + 0.06, 0.08, d + 0.1], s > 0 ? '#7b3f55' : '#8c4a61', 0.03, [0, 0, -s * lean]));
  }
  return list;
}

/** Frames, sills and the open shutters. */
function frames(openings) {
  const { d } = BRICK;
  const list = [];
  for (const [x, y, ow, oh] of openings) {
    for (const s of [-1, 1]) {
      list.push(block([x + (s * (ow + 0.05)) / 2, y, d + 0.08], [0.06, oh + 0.1, 0.06], '#fff3df', 0.02));
      list.push(block([x, y + (s * (oh + 0.05)) / 2, d + 0.08], [ow + 0.1, 0.06, 0.06], '#fff3df', 0.02));
    }
    list.push(block([x, y - oh / 2 - 0.08, d + 0.13], [ow + 0.2, 0.07, 0.16], WOOD, 0.02));
    for (const s of [-1, 1]) {
      const sx = x + s * (ow / 2 + 0.14);
      if (y > 1.5) continue;
      list.push(block([sx, y, d + 0.1], [0.17, oh + 0.04, 0.05], '#2f8f8a', 0.02));
      for (const i of [-1, 0, 1]) list.push(board_([sx, y + i * oh * 0.28, d + 0.135], [0.12, 0.035, 0.02], '#1f6a66'));
    }
  }
  return list;
}

function doorFrame() {
  const [dx, , dw, dh] = OPENINGS.door;
  const { d } = BRICK;
  const list = [-1, 1].map((s) => block([dx + (s * (dw + 0.08)) / 2, dh / 2, d + 0.08], [0.08, dh, 0.08], WOOD, 0.02));
  list.push(block([dx, dh + 0.04, d + 0.08], [dw + 0.24, 0.1, 0.1], WOOD, 0.02));
  return list;
}

const step = () => block([OPENINGS.door[0], 0.02, BRICK.d + 0.2], [OPENINGS.door[2] + 0.3, 0.07, 0.3], '#b9b2a8', 0.03);

const walls = () => [...front(), ...sides(BRICK.wall), ...darkBelow(), ...darkAbove(), ...roof(), ...frames([OPENINGS.left, OPENINGS.right, OPENINGS.gable]), ...doorFrame(), step()];

/** While it is being built: how high the walls are at first, up to the window sills. */
const SILL = 0.5;

/** The bricks that stick up unevenly where the next course has begun. */
function ragged() {
  return [[-1.3, 0.57], [-0.99, 0.57], [-1.3, 0.71], [0.55, 0.57], [1.02, 0.57], [1.33, 0.57], [1.18, 0.71]].map(([x, y], i) => block([x, y, BRICK.d], [BRICK_SIZE[0], BRICK_SIZE[1], 0.14], BRICKS[i % 4], 0.012));
}

/** Where a brick is still to go: a light shape with a dark edge, large enough for a child to see. */
const holes = () => GAPS.flatMap(([x, y]) => [
  board_([x, y, BRICK.d + 0.052], [BRICK_SIZE[0] + 0.07, BRICK_SIZE[1] + 0.08, 0.004], '#6b3f33'),
  board_([x, y, BRICK.d + 0.056], [BRICK_SIZE[0] + 0.02, BRICK_SIZE[1] + 0.03, 0.004], '#fff3df'),
]);

/** The house in the parts that come one after the other. */
function courses(chimney) {
  const { wall } = BRICK;
  const base = still([...front(0, SILL), step()], bricks(0, SILL));
  const stub = still([...sides(SILL), ...ragged()]);
  const upper = still([...front(SILL, wall), ...sides(wall), ...darkBelow(), ...frames([OPENINGS.left, OPENINGS.right]), ...doorFrame()], [...bricks(SILL, wall), ...holes()]);
  const top = still([...front(wall), ...darkAbove(), ...roof(), ...frames([OPENINGS.gable]), ...chimney], bricks(wall));
  return { base, stub, upper, top };
}

/** The chimney, on the side of the hearth inside, its mouth well above the ridge. */
export const CHIMNEY = Object.freeze({ x: -0.85, y: 3.16, z: -0.15 });

/** @param {{ staged?: boolean }} [how] staged: it can also stand half built, and be finished before the child's eyes */
export function brickHouse({ staged = false } = {}) {
  const { d } = BRICK;
  const { x: at, y: top, z } = CHIMNEY;
  const chimney = [
    block([at, (top + 2.1) / 2 - 0.05, z], [0.4, top - 2.2, 0.4], '#b9553f', 0.03),
    block([at, top - 0.08, z], [0.52, 0.12, 0.52], '#8c4a61', 0.02),
    flat([at, top - 0.015, z], [0.15, 0.01, 0.15], DARK),
  ];
  for (let y = 2.4; y < top - 0.18; y += 0.18) chimney.push(board_([at, y, z + 0.21], [0.33, 0.03, 0.012], MORTAR));
  const group = new Group();
  const parts = staged ? courses(chimney) : null;
  if (parts) group.add(...Object.values(parts));
  else group.add(still([...walls(), ...chimney], bricks()));

  // What moves: the door on its hinge, and the three bricks.
  const root = new Group();
  const [dx, , dw, dh] = OPENINGS.door;
  const door = new Group();
  door.position.set(dx - dw / 2, 0, d + 0.05);
  door.add(solid([
    block([dw / 2, dh / 2, 0], [dw, dh - 0.02, 0.07], '#2f8f8a', 0.03),
    board_([dw * 0.33, dh / 2, 0.04], [0.03, dh - 0.2, 0.012], '#1f6a66'),
    board_([dw * 0.66, dh / 2, 0.04], [0.03, dh - 0.2, 0.012], '#1f6a66'),
    ball([dw - 0.13, 0.62, 0.07], 0.045, '#ffd24d'),
    ball([dw / 2, 0.95, 0.05], [0.09, 0.09, 0.03], DARK),
    rod([dw / 2, 0.95, 0.07], 0.01, 0.2, '#5c5f66', { axis: 'x' }),
  ]));
  root.add(door);
  const last = GAPS.map(([x, y]) => {
    const g = new Group();
    g.position.set(x, y, d + 0.06);
    g.add(solid([block([0, 0, 0], [BRICK_SIZE[0], BRICK_SIZE[1], 0.05], '#c4604a', 0.012)]));
    root.add(g);
    return g;
  });
  const cement = new Group();
  // Proud of the bricks, or they hide it.
  cement.add(solid([block([CEMENT[0], CEMENT[1], d + 0.08], [0.66, 0.36, 0.03], '#d6cfc0', 0.014)], [flat([CEMENT[0] - 0.24, CEMENT[1] + 0.13, d + 0.097], [0.06, 0.016, 0.004], '#f7f4ec')]));
  root.add(cement);
  const prints = PAWS.map((at) => {
    const g = paw(at);
    root.add(g);
    return g;
  });
  const tree = bake(root);
  group.add(tree.object);
  const wet = tree.bone(cement);
  const pressed = prints.map(tree.bone);
  const hinge = tree.bone(door);
  const gaps = last.map(tree.bone);
  let open = 0;
  let want = 0;
  /** The cement is there or not yet, with so many prints in it. */
  const paws = (n, there = true) => {
    show(wet, there);
    pressed.forEach((g, i) => show(g, there && i < n));
  };
  // As every later page knows the house: with the three prints the child pressed beside the door.
  paws(3);

  /** How far the walls have gone up since they were asked for, and the roof has come down: 0 to 1. */
  let rise = 1;
  let fall = 1;
  /** How high above the walls the roof starts. */
  let from = 0;
  let stage = 'done';
  function build() {
    if (!parts) return;
    const up = stage === 'low' ? 0 : ease(rise);
    parts.stub.visible = stage === 'low';
    parts.upper.visible = up > 0;
    parts.upper.scale.y = Math.max(0.01, up);
    parts.upper.position.y = SILL * (1 - up);
    show(hinge, up >= 1);
    parts.top.visible = stage === 'done';
    // Faster and faster, then one bounce.
    const drop = fall < 0.75 ? 1 - (fall / 0.75) ** 2 : 0;
    const bounce = fall >= 0.75 ? Math.sin(((fall - 0.75) / 0.25) * Math.PI) * 0.07 : 0;
    parts.top.position.y = drop * from + bounce;
  }

  return {
    object: group,
    paws,
    /**
     * How far it is built: walls up to the sills, walls with the last course open, or with its roof. The
     * walls go up and the roof comes down in sight, unless it is set at once.
     * @param {'low'|'walls'|'done'} to @param {boolean} [atOnce] @param {number} [high] where the roof drops from
     */
    stage(to, atOnce = false, high = 2.8) {
      if (to === stage && !atOnce) return;
      if (to === 'walls') rise = atOnce ? 1 : 0;
      if (to === 'done') fall = atOnce ? 1 : 0;
      from = high;
      stage = to;
      build();
    },
    /** How many of the last bricks are in the wall. @param {number} n @param {boolean} [last] the third is, too */
    laid(n, end = false) {
      gaps.forEach((g, i) => show(g, i < n || (end && i === 2)));
    },
    /** Open or shut the door; it opens inwards. @param {boolean} on @param {boolean} [atOnce] */
    door(on, atOnce = false) {
      want = on ? 1 : 0;
      if (atOnce) open = want;
      hinge.rotation.y = open * 1.7;
    },
    update(dt) {
      open += (want - open) * Math.min(1, dt * 7);
      hinge.rotation.y = open * 1.7;
      if (rise < 1 || fall < 1) {
        rise = Math.min(1, rise + dt / 0.6);
        fall = Math.min(1, fall + dt / 0.6);
        build();
      }
    },
  };
}
