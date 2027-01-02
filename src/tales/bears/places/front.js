/**
 * @file Before the house of the bears: walls of round logs, a green roof, the door with its keyhole, a window
 * below and one in the gable, a drainpipe, and soft moss under the upper window.
 */

import { Group, InstancedMesh, Mesh, MeshBasicMaterial, Object3D } from 'three';
import { ball, block, flat, loop, plank, rod, rope, solid } from '../../../render/figures/shapes.js';
import { cloudShape } from '../../../render/cloud.js';
import { createLand } from '../../../render/land/land.js';
import { reseed, rnd, still } from '../../../render/scenery.js';
import { cottage } from './cottage.js';
import { flutterers } from './land.js';

/** Where the wall stands, the door with its keyhole, the two windows, the drainpipe and the moss. */
const WALL = -1.2;
export const DOOR = Object.freeze({ x: -0.55, w: 1.05, h: 2.05, keyhole: [-0.22, 0.95, -1.11] });
export const WINDOW = Object.freeze([1.35, 1.3, -1.14]);
/** The round window in the gable, over the door as it is upstairs inside. */
export const UPPER = Object.freeze([0.02, 2.85, -1.14]);
export const PIPE = Object.freeze([2.55, 1.4, -1.05]);
export const ROOFTOP = Object.freeze([-0.75, 3.1, -0.9]);
export const MOSS = Object.freeze([1.75, -0.35]);

const BEAM = '#7a5136';
/** A window without a light behind it. */
const DARK = '#39365c';
const LOGS = ['#b98656', '#ad7a4b', '#c4935f'];
/** The middle of the house, how high its roof comes, and where its two eaves hang. */
const MIDDLE = 0.55;
const APEX = 3.98;
const EAVES = Object.freeze([-2.02, 3.12]);
const EAVE = 2.28;

/** Walls of logs with their ends sticking out at the corners, and the gable above them. */
function walls() {
  const list = [block([0.55, 1.2, WALL - 0.25], [4.3, 2.4, 0.3], '#a87447', 0.04)];
  for (let i = 0; i < 9; i += 1) {
    const y = 0.16 + i * 0.26;
    // Below the lintel the logs stop at the door, so that one sees in when it stands open.
    const open = [DOOR.x - DOOR.w / 2 - 0.02, DOOR.x + DOOR.w / 2 + 0.02];
    for (const [from, to] of y < DOOR.h ? [[-1.65, open[0]], [open[1], 2.75]] : [[-1.65, 2.75]]) {
      list.push(rod([(from + to) / 2, y, WALL - 0.1], 0.135, to - from, LOGS[i % 3], { axis: 'x', sides: 10 }));
    }
    for (const x of [-1.7, 2.8]) list.push(rod([x, y, WALL - 0.1], 0.1, 0.05, '#e3bd87', { axis: 'x', sides: 10 }));
  }
  // The gable: shorter and shorter logs, under the roof, with boards behind them so that no sky shows.
  const slope = (APEX - EAVE) / (MIDDLE - EAVES[0]);
  for (let i = 0; i < 5; i += 1) {
    const y = 2.52 + i * 0.26;
    const half = (APEX - 0.16 - y - 0.13) / slope;
    list.push(block([MIDDLE, y, WALL - 0.3], [half * 2 + 0.5, 0.28, 0.2], '#8d5a35', 0.03));
    list.push(rod([MIDDLE, y, WALL - 0.14], 0.135, half * 2 + 0.1, LOGS[(i + 1) % 3], { axis: 'x', sides: 10 }));
  }
  return list;
}

/** The roof: two thick slopes that meet over the middle, their shingles hanging over the gable. */
function roof() {
  const list = [];
  const slope = (x, tone) => {
    const dx = MIDDLE - x;
    const dy = APEX - EAVE;
    const long = Math.hypot(dx, dy);
    const lean = Math.atan(dy / dx);
    const at = (k, out, z) => [x + dx * k - Math.sin(lean) * out, EAVE + dy * k + Math.cos(lean) * out, z];
    list.push(block(at(0.5, 0, WALL - 0.04), [long + 0.08, 0.26, 0.66], tone, 0.07, [0, 0, lean]));
    // Rows of round shingles, and a light board along the top.
    for (let i = 0; i < 12; i += 1) list.push(ball(at((i + 0.5) / 12, -0.11, WALL + 0.3), [0.13, 0.11, 0.05], i % 2 ? '#4f9b80' : '#458f76', null, [0, 0, lean]));
    list.push(block(at(0.5, 0.13, WALL + 0.3), [long + 0.12, 0.08, 0.08], '#6fb39a', 0.03, [0, 0, lean]));
  };
  slope(EAVES[0], '#3f8a72');
  slope(EAVES[1], '#357863');
  list.push(ball([MIDDLE, APEX + 0.08, WALL], [0.17, 0.15, 0.4], '#2f6d5a'));
  // The chimney on the right slope.
  list.push(block([2.05, 3.3, WALL - 0.2], [0.42, 0.9, 0.4], '#c4604a', 0.05), block([2.05, 3.78, WALL - 0.2], [0.54, 0.1, 0.52], '#8c4a61', 0.02));
  return list;
}

/** A window with shutters and, below, a box of flowers. */
function windowAt([x, y, z], w, h, box) {
  const list = [
    block([x, y, z], [w, h, 0.05], '#ffe9b0', 0.015),
    block([x, y + h / 2 + 0.05, z + 0.02], [w + 0.18, 0.1, 0.1], BEAM, 0.03),
    block([x, y - h / 2 - 0.05, z + 0.02], [w + 0.18, 0.1, 0.12], BEAM, 0.03),
    block([x - w / 2 - 0.04, y, z + 0.02], [0.09, h + 0.1, 0.09], BEAM, 0.03),
    block([x + w / 2 + 0.04, y, z + 0.02], [0.09, h + 0.1, 0.09], BEAM, 0.03),
    block([x, y, z + 0.04], [0.06, h, 0.05], BEAM, 0.015),
    block([x, y, z + 0.04], [w, 0.06, 0.05], BEAM, 0.015),
  ];
  for (const s of [-1, 1]) list.push(block([x + s * (w / 2 + 0.25), y, z + 0.03], [0.3, h + 0.04, 0.06], '#3f8a72', 0.03, [0, s * 0.25, 0]), flat([x + s * (w / 2 + 0.25), y + 0.06, z + 0.08], [0.05, 0.07, 0.01], '#fff0d6'));
  if (box) {
    list.push(block([x, y - h / 2 - 0.18, z + 0.12], [w + 0.1, 0.16, 0.2], '#c4604a', 0.04));
    for (let i = 0; i < 6; i += 1) list.push(ball([x - w / 2 + 0.05 + i * (w / 5.4), y - h / 2 - 0.06 + (i % 2) * 0.04, z + 0.17], 0.065, ['#ffd24d', '#e8637a', '#ffffff'][i % 3]));
  }
  return list;
}

/**
 * The round window in the gable, the same one as in the attic: its frame with a piece of the room upstairs in
 * it stays in the wall, and the lit pane swings out to the left.
 */
function gableWindow() {
  const [x, y, z] = UPPER;
  const frame = [
    // The paper of the room upstairs with its bricks below, and a picture on it.
    flat([x, y, z - 0.03], [0.4, 0.4, 0.02], '#f6e4bf'),
    flat([x, y - 0.24, z - 0.02], [0.3, 0.13, 0.014], '#c47256'),
    ...[[-0.18, 0.1], [0.04, 0.2], [0.2, 0.02]].flatMap(([dx, dy]) => [flat([x + dx, y + dy, z - 0.005], [0.035, 0.035, 0.006], '#e4707f'), flat([x + dx, y + dy - 0.055, z - 0.005], [0.018, 0.035, 0.006], '#7fae62')]),
    loop([x, y, z + 0.02], 0.42, 0.075, BEAM, { seg: [6, 30] }),
  ];
  const pane = solid([
    flat([0.4, 0, 0], [0.36, 0.36, 0.012], '#ffe9b0'),
    loop([0.4, 0, 0.01], 0.35, 0.04, '#a86f45', { seg: [6, 30] }),
    rod([0.4, 0, 0.02], 0.025, 0.7, '#a86f45', { sides: 8 }),
    rod([0.4, 0, 0.02], 0.025, 0.7, '#a86f45', { axis: 'x', sides: 8 }),
  ]);
  pane.position.set(x - 0.4, y, z + 0.08);
  return { frame, pane };
}

/** The door, with a keyhole big enough to look through, and its frame. */
function doorway() {
  const { x, w, h, keyhole } = DOOR;
  const frame = [
    block([x, h / 2, WALL - 0.02], [w, h, 0.03], '#2b1c17', 0.01),
    block([x - w / 2 - 0.09, h / 2, WALL + 0.08], [0.18, h + 0.05, 0.2], BEAM, 0.05),
    block([x + w / 2 + 0.09, h / 2, WALL + 0.08], [0.18, h + 0.05, 0.2], BEAM, 0.05),
    block([x, h + 0.1, WALL + 0.08], [w + 0.5, 0.2, 0.24], BEAM, 0.05),
    block([x, 0.04, WALL + 0.3], [w + 0.4, 0.1, 0.45], '#b9b2a8', 0.03),
  ];
  const leaf = solid([
    plank([w / 2, h / 2, 0], [w, h - 0.02, 0.1], '#6fb7dd', 0.03),
    ...[0.32, h - 0.36].map((y) => plank([w / 2, y, 0.06], [w * 0.86, 0.14, 0.03], '#4a92bb', 0.015)),
    loop([w / 2, h - 0.28, 0.07], 0.09, 0.025, '#4a92bb', { seg: [5, 22] }),
    ball([w - 0.16, 1.1, 0.1], 0.065, '#ffd24d'),
  ], [
    // The keyhole: round above, wider below.
    flat([keyhole[0] - x + w / 2, keyhole[1] + 0.03, 0.062], [0.05, 0.05, 0.01], '#2b1c17'),
    flat([keyhole[0] - x + w / 2, keyhole[1] - 0.04, 0.062], [0.032, 0.065, 0.01], '#2b1c17'),
    loop([keyhole[0] - x + w / 2, keyhole[1], 0.058], 0.11, 0.016, '#ffd24d', { seg: [4, 18] }),
  ]);
  const hinge = new Group();
  hinge.position.set(x - w / 2, 0, WALL + 0.02);
  hinge.add(leaf);
  return { frame, hinge };
}

/** The drainpipe by the corner, and the soft moss under the upper window. */
function outside() {
  const [px, py, pz] = PIPE;
  const list = [
    rod([px, py, pz], 0.09, 2.3, '#8f98a6'),
    ...[0.6, 1.6, 2.4].map((y) => loop([px, y, pz], 0.095, 0.022, '#6b7480', { rot: [Math.PI / 2, 0, 0], seg: [4, 14] })),
    rod([px + 0.1, 0.26, pz + 0.08], 0.09, 0.3, '#8f98a6', { rot: [0, 0, -1] }),
  ];
  const [mx, mz] = MOSS;
  // A soft flat bed of it, with little tufts on top.
  const moss = [
    ball([mx, 0, mz], [0.56, 0.18, 0.44], '#76b552'),
    ball([mx - 0.42, 0, mz + 0.1], [0.34, 0.12, 0.3], '#6fae4e'),
    ball([mx + 0.46, 0, mz - 0.06], [0.3, 0.13, 0.28], '#7fbd59'),
  ];
  for (let i = 0; i < 26; i += 1) {
    const a = rnd(0, Math.PI * 2);
    const r = Math.sqrt(rnd(0, 1)) * 0.9;
    const size = rnd(0.07, 0.12);
    moss.push(ball([mx + Math.cos(a) * r * 0.65, 0.17 * Math.sqrt(1 - r * r * 0.8), mz + Math.sin(a) * r * 0.42], [size, size * 0.45, size], ['#83c05c', '#5f9e4a', '#97cc66'][i % 3]));
  }
  return { list, moss };
}

/**
 * What is seen through the open door: the paper on the wall, the corner of the table with a steaming bowl,
 * and warm light that falls on the step.
 */
function inside() {
  const { x, w, h } = DOOR;
  const left = x - w / 2;
  const paper = [
    block([x, h / 2, 0], [w, h, 0.004], '#f8e7c0', 0.001),
    block([x, 0.36, 0.004], [w, 0.72, 0.004], '#86b8ac', 0.001),
    block([x, 0.74, 0.006], [w, 0.06, 0.004], '#a86f45', 0.001),
    block([x, 0.1, 0.008], [w, 0.2, 0.004], '#bd8250', 0.001),
  ];
  for (let i = 0; i < 12; i += 1) {
    const at = [left + 0.17 + (i % 3) * 0.33 + (Math.floor(i / 3) % 2) * 0.12, 0.98 + Math.floor(i / 3) * 0.28, 0.008];
    paper.push(flat(at, [0.028, 0.028, 0.002], '#e98a92'), flat([at[0], at[1] - 0.05, at[2]], [0.014, 0.03, 0.002], '#8fb572'));
  }
  // One thing to draw, and unlit, as paper in the shade of a room.
  const wall = solid([], paper);
  // The table comes in from the left, with the large bowl on it; all pressed flat against the wall.
  const table = solid([
    plank([left + 0.31, 0.78, 0.1], [0.6, 0.09, 0.4], '#fff3cf', 0.02),
    plank([left + 0.5, 0.42, 0.06], [0.09, 0.66, 0.1], '#a86f45', 0.02),
    ball([left + 0.3, 0.93, 0.18], [0.2, 0.13, 0.15], '#2f7d68'),
    ball([left + 0.3, 1.03, 0.2], [0.17, 0.045, 0.1], '#fff1d2'),
  ], [
    ...[0, 1, 2, 3].map((i) => flat([left + 0.09 + i * 0.15, 0.73, 0.32], [0.05, 0.05, 0.004], '#e98a92')),
  ]);
  table.scale.z = 0.12;
  const puffs = new InstancedMesh(cloudShape(1), new MeshBasicMaterial({ color: '#ffffff', vertexColors: true, toneMapped: false }), 3);
  puffs.frustumCulled = false;
  const one = new Object3D();
  const group = new Group();
  const held = new Group();
  held.position.z = WALL + 0.001;
  held.add(wall, table, puffs);
  const light = new Mesh(block([x + 0.08, 0.098, WALL + 0.34], [w * 0.92, 0.004, 0.42], '#ffd98a', 0.001), new MeshBasicMaterial({ vertexColors: true, toneMapped: false, transparent: true, opacity: 0, depthWrite: false }));
  group.add(held, light);
  return {
    group,
    /** @param {number} t @param {boolean} calm @param {number} open how far the door stands open */
    update(t, calm, open) {
      // Behind a shut door there is nothing to draw.
      group.visible = open > 0.02;
      light.material.opacity = open * 0.5;
      for (let i = 0; i < 3; i += 1) {
        const k = calm ? (i + 1) / 4 : (t * 0.4 + i / 3) % 1;
        one.position.set(left + 0.3 + Math.sin(k * 5) * 0.05, 1.08 + k * 0.4, 0.03);
        const size = 0.025 + Math.sin(Math.PI * k) * 0.055;
        one.scale.set(size, size, size * 0.2);
        one.updateMatrix();
        puffs.setMatrixAt(i, one.matrix);
      }
      puffs.instanceMatrix.needsUpdate = true;
    },
  };
}

/** The lantern on its hook beside the door: dark frame, little roof, and a warm glow on wall and step. */
function lantern() {
  const [x, y, z] = [0.24, 1.55, -0.9];
  const iron = '#3d3a52';
  const group = new Group();
  group.add(solid([
    rod([x, y + 0.36, -1.02], 0.02, 0.26, iron, { axis: 'z' }),
    rod([x, y + 0.31, z], 0.018, 0.1, iron),
    block([x, y + 0.23, z], [0.3, 0.07, 0.26], iron, 0.03),
    ball([x, y + 0.28, z], [0.09, 0.05, 0.08], iron),
    ball([x, y + 0.05, z], [0.1, 0.14, 0.09], '#ffd76a'),
    ...[-0.11, 0.11].map((dx) => block([x + dx, y + 0.06, z + 0.07], [0.03, 0.3, 0.03], iron, 0.012)),
    block([x, y - 0.12, z], [0.28, 0.06, 0.24], iron, 0.025),
  ]));
  // Rings of one pale light, one over the other: brightest by the glass.
  const glow = solid([], [
    flat([x, y + 0.05, -1.0], [0.34, 0.34, 0.004], '#ffd27a'),
    flat([x, y + 0.02, -1.003], [0.48, 0.5, 0.004], '#ffd27a'),
    flat([x, y, -1.005], [0.64, 0.68, 0.004], '#ffd27a'),
    block([x - 0.3, 0.112, -0.62], [0.86, 0.004, 0.46], '#ffd27a', 0.001),
  ]);
  glow.traverse((part) => {
    if (part instanceof Mesh) part.material = new MeshBasicMaterial({ color: '#ffd27a', toneMapped: false, transparent: true, opacity: 0.16, depthWrite: false });
  });
  group.add(glow);
  return group;
}

/** A milk can and a pot of flowers by the door: nothing that could be taken for one of the chairs. */
function byTheDoor() {
  const list = [
    rod([-1.62, 0.22, -0.78], 0.15, 0.44, '#c9d1d9', { sides: 14 }),
    rod([-1.62, 0.5, -0.78], 0.08, 0.14, '#c9d1d9', { sides: 14 }),
    rod([-1.62, 0.59, -0.78], 0.11, 0.05, '#8f98a6', { sides: 14 }),
    loop([-1.62, 0.4, -0.78], 0.17, 0.018, '#8f98a6', { seg: [4, 16] }),
    rod([-1.25, 0.13, -0.6], 0.1, 0.26, '#c4604a', { top: 0.14, sides: 12 }),
    rod([-1.25, 0.27, -0.6], 0.155, 0.05, '#d9735a', { sides: 12 }),
    ...[-1, 0, 1].map((s) => ball([-1.25 + s * 0.08, 0.35 + (s ? 0 : 0.07), -0.6], [0.07, 0.07, 0.06], ['#ffd24d', '#e8637a', '#ffffff'][s + 1])),
    ...[-1, 1].map((s) => ball([-1.25 + s * 0.11, 0.3, -0.54], [0.07, 0.04, 0.03], '#6fae4e', null, [0, 0, s * 0.6])),
  ];
  return still(list);
}

/**
 * The same house seen from the path, as one thing that does not move: to be put small between the trees.
 */
export function farHouse() {
  const { frame, hinge } = doorway();
  const g = still([...walls(), ...roof(), ...frame, ...windowAt(WINDOW, 0.72, 0.7, true), ...gableWindow().frame]);
  g.add(hinge);
  return g;
}

export function front() {
  reseed(211);
  const g = new Group();
  const land = createLand({
    path: [[-9, 2.6], [-5, 1.9], [-2.4, 1.2], [-0.8, 0.4], [-0.55, -0.6]],
    wide: 0.55,
    trees: [[-5.4, -3.2, 1.2, 'oak'], [-3.4, -5.4, 1.05, 'beech'], [5, -3.4, 1.15, 'lime'], [7.6, -2.2, 1, 'birch'], [-7.8, -1.6, 1.1, 'fir'], [3.2, -6.8, 1, 'fir2'], [-9.4, -5, 1.1], [9.6, -5.4, 1.1]],
    bushes: [[-3.2, -1.7, 1, 'roses'], [3.7, -1.5, 1], [-5.8, -0.6, 0.9], [5.9, -0.7, 0.9]],
    more: [[-2.6, -0.8, 1, 'bells'], [3.5, -0.2, 1, 'fern'], [-4.6, 1.3, 1, 'rocks'], [4.6, 1.4, 1, 'toads'], [-4.4, 3.4, 1, 'verge'], [4.8, 3.4, 1, 'verge'], [-7.2, 3.2, 1, 'verge'], [7.6, 3.2, 1, 'verge']],
    free: [[0.5, -1.2, 2.7, 1], [1.75, -0.35, 1, 0.6], [-0.6, 0.2, 1.4, 1]],
    shade: [[0.55, -1.2, 5]],
  });
  const { frame, hinge } = doorway();
  const { list, moss } = outside();
  const lower = windowAt(WINDOW, 0.72, 0.7, true);
  const gable = gableWindow();
  const house = still([...walls(), ...roof(), ...frame, ...lower, ...gable.frame, ...list]);
  const bed = still(moss);
  const fly = flutterers();
  const lamp = lantern();
  g.add(land.group, house, bed, hinge, fly.object, lamp, byTheDoor());
  const room = inside();
  g.add(room.group);
  g.add(gable.pane);
  // The same two panes with the light out.
  const out = [solid([], [block([WINDOW[0], WINDOW[1], WINDOW[2] + 0.02], [0.72, 0.7, 0.02], DARK, 0.004)]), solid([], [flat([0.4, 0, 0.008], [0.36, 0.36, 0.006], DARK)])];
  g.add(out[0]);
  gable.pane.add(out[1]);
  // Ivy up the corner: pointed leaves, two by two.
  const leaves = Array.from({ length: 30 }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    const y = 0.15 + i * 0.075;
    const x = 2.76 + Math.sin(y * 2.4) * 0.07 - Math.max(0, y - 1.9) * 0.4 + side * 0.09;
    return ball([x, y, -0.93 + (i % 3) * 0.01], [0.09, 0.045, 0.02], ['#5f9e4a', '#6fae4e', '#83c05c'][i % 3], null, [0, 0, side * 0.5]);
  });
  const vine = solid([], [rope([[2.75, 0.05, -0.97], [2.82, 0.9, -0.95], [2.7, 1.8, -0.95], [2.5, 2.35, -0.95]], 0.022, '#4f7f3c', 14), ...leaves]);
  g.add(vine);
  const hers = cottage();
  g.add(hers.group);

  let open = 0;
  let want = 0;
  let shake = 0;
  return {
    group: g,
    /** @param {number} k 0 shut, 1 open @param {boolean} [at_once] */
    door(k, at_once = false) {
      want = k;
      if (at_once) {
        open = k;
        hinge.rotation.y = -k * 1.9;
      }
    },
    /** The door shakes under a knock. */
    knock() {
      shake = 0.35;
    },
    /** The upper window, open or shut. */
    upper(on) {
      // Open, it stands square to the wall and is seen on its edge.
      gable.pane.rotation.y = on ? -1.55 : 0;
    },
    night(on) {
      land.light(on ? 'night' : 'day');
      lamp.visible = on;
    },
    /** Her own little house, with its light on or off; null: it is not there. @param {boolean|null} on */
    cottage(on) {
      hers.group.visible = on !== null;
      hers.light(on === true);
    },
    /** The lights inside and the lamp by the door. @param {boolean} on */
    lights(on) {
      for (const pane of out) pane.visible = !on;
      lamp.visible = lamp.visible && on;
    },
    reset() {
      this.door(0, true);
      this.upper(false);
      this.night(false);
      this.lights(true);
      this.cottage(null);
    },
    update(t, calm, dt) {
      land.update(t, calm);
      fly.update(t, calm);
      open += (want - open) * Math.min(1, dt * 2.4);
      shake = Math.max(0, shake - dt);
      hinge.rotation.y = -open * 1.9 + (calm ? 0 : Math.sin(shake * 50) * shake * 0.06);
      room.update(t, calm, open);
    },
  };
}
