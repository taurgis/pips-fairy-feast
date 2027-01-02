/**
 * @file The kitchen at home: the great hearth of brick where Cinderella sits in the warm ash, the broom, the
 * bucket with its brush, a window on the evening, and the table.
 */

import { CircleGeometry, Color, Group, InstancedMesh, MeshBasicMaterial, Object3D } from 'three';
import { ball, flat, loop, plank as block, rod, rope, solid } from '../../../render/figures/shapes.js';
import { createRoom } from '../../../render/room/room.js';
import { reseed, rnd } from '../../../render/scenery.js';

const BACK = -2.5;
/** Where things stand: `[x, z]`. */
export const HEARTH = Object.freeze({ x: -2.1, z: -2.05, seat: [-1.9, -0.9] });
export const TABLE = Object.freeze({ x: 1.6, z: -0.5, top: 0.82 });
const BUCKET = Object.freeze([-0.55, -1.55]);

const BRICKS = ['#b8644a', '#a8553f', '#c9764f', '#97483a'];
const WOOD = '#8a5a32';

function bricks(x0, x1, y0, high, z, hole = () => false) {
  const list = [];
  for (let row = 0; row * 0.17 < high - 0.04; row += 1) {
    const y = y0 + row * 0.17 + 0.08;
    for (let x = x0 - (row % 2) * 0.15; x < x1; x += 0.3) {
      const a = Math.max(x, x0);
      const b = Math.min(x + 0.28, x1);
      if (b - a < 0.08 || hole((a + b) / 2, y)) continue;
      list.push(block([(a + b) / 2, y, z], [b - a, 0.15, 0.09], BRICKS[Math.floor(rnd(0, 3.99))], 0.025));
    }
  }
  return list;
}

/** The hearth, about its own middle: a wide arch, an iron pot on a hook, and a mantel with plates. */
function hearth() {
  const w = 2.5;
  const open = (x, y) => Math.abs(x) < 0.9 && y < 1.05 + Math.sqrt(Math.max(0, 1 - (x / 0.9) ** 2)) * 0.35;
  const inked = [
    block([0, 1, -0.2], [w, 2, 0.7], '#a85a42', 0.08),
    block([0, 0.07, 0.34], [w + 0.2, 0.14, 0.72], '#c9b299', 0.04),
    // The chimney goes up out of sight.
    block([0, 3.5, -0.24], [1.5, 2.4, 0.56], '#b46046', 0.05),
    ...bricks(-w / 2 + 0.03, w / 2 - 0.03, 0.14, 1.86, 0.17, open),
    ...bricks(-0.72, 0.72, 2.3, 1.9, 0.06),
    // The mantel shelf.
    block([0, 2.08, 0.1], [w + 0.34, 0.16, 0.7], WOOD, 0.05),
    block([0, 1.95, 0.22], [w + 0.1, 0.1, 0.42], '#6b4326', 0.03),
  ];
  // The arch of stones.
  for (let i = 0; i <= 8; i += 1) {
    const a = (i / 8) * Math.PI;
    inked.push(block([-Math.cos(a) * 0.93, 1.02 + Math.sin(a) * 0.4, 0.2], [0.2, 0.2, 0.14], i % 2 ? '#e3cfae' : '#d2bb94', 0.05, [0, 0, Math.PI / 2 - a]));
  }
  for (const s of [-1, 1]) for (let i = 0; i < 5; i += 1) inked.push(block([s * 0.93, 0.24 + i * 0.18, 0.2], [0.2, 0.16, 0.14], i % 2 ? '#e3cfae' : '#d2bb94', 0.04));
  // Plates and a jug on the mantel.
  for (const x of [-0.8, -0.42]) inked.push(rod([x, 2.35, -0.12], 0.17, 0.035, '#f4efe2', { axis: 'z', sides: 16 }), rod([x, 2.35, -0.09], 0.09, 0.02, '#5f8fb8', { axis: 'z', sides: 14 }));
  inked.push(ball([0.62, 2.32, 0.08], [0.14, 0.17, 0.14], '#c9734a'), rod([0.62, 2.5, 0.08], 0.075, 0.09, '#c9734a'), loop([0.76, 2.34, 0.08], 0.07, 0.022, '#a85a38'));
  // The fire bed: dark inside, ash, two logs, and a pot on a chain.
  const inside = [
    block([0, 0.72, 0.135], [1.75, 1.16, 0.02], '#33241f', 0.02),
    ball([0, 1.26, 0.135], [0.87, 0.35, 0.016], '#33241f'),
    ball([0, 0.17, 0.4], [0.66, 0.1, 0.24], '#b3aba6'),
    ...Array.from({ length: 16 }, () => flat([rnd(-0.6, 0.6), 0.25 + rnd(-0.02, 0.03), rnd(0.25, 0.55)], [rnd(0.03, 0.08), 0.02, 0.04], rnd() < 0.5 ? '#d9d3cf' : '#8d8481')),
  ];
  const pot = [
    ball([0.35, 0.72, 0.36], [0.26, 0.24, 0.24], '#3a4147'),
    loop([0.35, 0.92, 0.36], 0.2, 0.03, '#59636b', { rot: [Math.PI / 2, 0, 0] }),
    rope([[0.15, 0.93, 0.36], [0.35, 1.2, 0.36], [0.55, 0.93, 0.36]], 0.015, '#59636b', 10),
    rod([0.35, 1.45, 0.36], 0.012, 0.5, '#59636b', { sides: 6 }),
    rope([[-0.55, 0.25, 0.4], [-0.1, 0.24, 0.48]], 0.065, '#6b4326', 2),
    rope([[-0.4, 0.23, 0.55], [0.05, 0.3, 0.34]], 0.06, '#8a5a32', 2),
  ];
  const g = new Group();
  g.add(solid([...inked, ...pot], inside));
  g.position.set(HEARTH.x, 0, HEARTH.z);
  return g;
}

/** The glow of the embers: small red and gold lumps that breathe, drawn all at once. */
function embers() {
  const object = new InstancedMesh(new CircleGeometry(0.04, 8), new MeshBasicMaterial({ toneMapped: false }), 11);
  const colour = new Color();
  const lump = new Object3D();
  /** Makes each as large as `beat` says. @param {(i: number) => number} beat */
  const glow = (beat) => {
    for (let i = 0; i < object.count; i += 1) {
      lump.position.set(-0.3 + (i % 6) * 0.11, 0.27 + (i % 2) * 0.025, 0.56 + (i % 3) * 0.015);
      lump.scale.setScalar((0.875 + (i % 3) * 0.3) * beat(i));
      lump.updateMatrix();
      object.setMatrixAt(i, lump.matrix);
    }
    object.instanceMatrix.needsUpdate = true;
  };
  for (let i = 0; i < object.count; i += 1) object.setColorAt(i, colour.set(i % 3 ? '#ff8a2a' : '#ffd24d'));
  glow(() => 1);
  object.position.set(HEARTH.x, 0, HEARTH.z);
  return { object, glow };
}

/** The same view the next morning: a blue sky with a sun and clouds over the castle. */
function morning(x, y) {
  return solid([], [
    block([x, y, BACK + 0.14], [1.1, 1.24, 0.02], '#9fd6f5', 0.01),
    flat([x + 0.28, y + 0.32, BACK + 0.16], [0.15, 0.15, 0.015], '#ffd23f'),
    ...[[-0.3, 0.3], [-0.16, 0.34], [-0.04, 0.29], [0.24, -0.04], [0.36, -0.06]].map(([a, b]) => flat([x + a, y + b, BACK + 0.162], [0.11, 0.07, 0.012], '#ffffff')),
    block([x - 0.22, y - 0.42, BACK + 0.16], [0.34, 0.36, 0.01], '#a99ac9', 0.01),
    rod([x - 0.34, y - 0.16, BACK + 0.16], 0.07, 0.2, '#b8404a', { top: 0.002, sides: 6 }),
    rod([x - 0.1, y - 0.18, BACK + 0.16], 0.07, 0.18, '#b8404a', { top: 0.002, sides: 6 }),
    block([x, y - 0.56, BACK + 0.17], [1.1, 0.14, 0.01], '#6fae55', 0.01),
  ]);
}

/** A window with a cross frame on the evening sky, a moon in it. */
function window_(x, y) {
  const inked = [block([x, y, BACK + 0.08], [1.3, 1.44, 0.1], WOOD, 0.08), block([x, y - 0.8, BACK + 0.2], [1.5, 0.1, 0.28], WOOD, 0.03)];
  const sky = [
    block([x, y, BACK + 0.14], [1.1, 1.24, 0.02], '#4b5b8c', 0.01),
    flat([x + 0.24, y + 0.26, BACK + 0.16], [0.14, 0.14, 0.015], '#fff2b8'),
    flat([x + 0.3, y + 0.3, BACK + 0.17], [0.11, 0.11, 0.015], '#4b5b8c'),
    ...[[-0.3, 0.4], [-0.1, 0.05], [0.35, -0.2]].map(([a, b]) => flat([x + a, y + b, BACK + 0.16], [0.018, 0.018, 0.01], '#fff2b8')),
    // Far off the dark towers of the castle.
    block([x - 0.22, y - 0.42, BACK + 0.16], [0.34, 0.36, 0.01], '#332f55', 0.01),
    rod([x - 0.34, y - 0.16, BACK + 0.16], 0.07, 0.2, '#332f55', { top: 0.002, sides: 6 }),
    rod([x - 0.1, y - 0.18, BACK + 0.16], 0.07, 0.18, '#332f55', { top: 0.002, sides: 6 }),
    block([x, y - 0.6, BACK + 0.17], [1.1, 0.06, 0.01], '#2d3a4d', 0.01),
  ];
  const bars = [block([x, y, BACK + 0.225], [0.05, 1.24, 0.03], WOOD, 0.01), block([x, y, BACK + 0.225], [1.1, 0.05, 0.03], WOOD, 0.01)];
  // The evening is part of the room; the morning hangs just before it, so that it costs nothing until it shows.
  const day = morning(x, y);
  day.position.z = 0.035;
  return { inked: [...inked, ...bars], sky, day };
}

/** A stool to try a slipper on. */
function stool() {
  // Without an ink line, which is a drawing of its own.
  const g = solid([], [
    rod([0, 0.3, 0], 0.27, 0.08, '#a8703f', { sides: 14 }),
    ...[0, 1, 2].map((i) => rod([Math.sin(i * 2.1) * 0.17, 0.14, Math.cos(i * 2.1) * 0.17], 0.035, 0.28, WOOD, { sides: 6 })),
  ]);
  g.visible = false;
  return g;
}

/** The broom in the corner: gone from there while she sweeps. */
const broom = () => solid([
  rod([0.35, 1.12, -2.3], 0.032, 2.1, '#c9925a', { rot: [0, 0, -0.14], sides: 8 }),
  rod([0.52, 0.24, -2.3], 0.22, 0.46, '#d9a441', { top: 0.07, rot: [0, 0, -0.14], sides: 10 }),
  loop([0.5, 0.36, -2.3], 0.1, 0.022, '#a8553f', { rot: [Math.PI / 2, 0, -0.14] }),
]);

/** The bucket with suds and a brush, and a table with a cloth. */
function odds() {
  const inked = [
    rod([BUCKET[0], 0.2, BUCKET[1]], 0.2, 0.38, '#b07a45', { top: 0.26, sides: 14 }),
    ...[0.08, 0.32].map((y) => loop([BUCKET[0], y, BUCKET[1]], 0.215 + y * 0.16, 0.018, '#59636b', { rot: [Math.PI / 2, 0, 0] })),
    rope([[BUCKET[0] - 0.24, 0.38, BUCKET[1]], [BUCKET[0], 0.62, BUCKET[1]], [BUCKET[0] + 0.24, 0.38, BUCKET[1]]], 0.015, '#59636b', 12),
  ];
  const suds = Array.from({ length: 14 }, (_, i) => ball([BUCKET[0] + Math.sin(i * 2.4) * 0.16 * Math.sqrt(i / 14), 0.4 + (i % 3) * 0.012, BUCKET[1] + Math.cos(i * 2.4) * 0.16 * Math.sqrt(i / 14)], 0.055 - (i % 3) * 0.009, i % 2 ? '#ffffff' : '#dff0f6', null, null, [8, 6]));
  const { top } = TABLE;
  inked.push(block([TABLE.x, top - 0.05, TABLE.z], [1.7, 0.1, 0.9], '#a8703f', 0.04));
  for (const x of [-0.72, 0.72]) for (const z of [-0.32, 0.32]) inked.push(block([TABLE.x + x, (top - 0.1) / 2, TABLE.z + z], [0.11, top - 0.1, 0.11], WOOD, 0.03));
  const onTable = [
    ball([TABLE.x - 0.65, top + 0.1, TABLE.z - 0.15], [0.17, 0.11, 0.14], '#d9a05a'),
    rod([TABLE.x - 0.1, top + 0.14, TABLE.z - 0.1], 0.08, 0.28, '#7fa8c9', { top: 0.06 }),
    rod([TABLE.x - 0.35, top + 0.02, TABLE.z + 0.15], 0.18, 0.04, '#f4efe2', { sides: 16 }),
  ];
  return { inked: [...inked, ...onTable], plain: suds };
}

/** @param {import('three').PointLight} lamp */
export function hearthRoom(lamp) {
  reseed(521);
  const g = new Group();
  const painted = createRoom({
    back: BACK,
    paper: 'lime',
    lamp: [-2, 1.6, -0.9],
    hung: [
      ['herbs', -4.6, 3.2, 2.2],
      ['shelf', 3.6, 2.6, 2.2],
    ],
    laid: [['rug', 1.2, 0.7, 3.8, 1.8]],
  });
  g.add(painted.group);
  const beams = [block([0, 4.4, BACK + 0.12], [20, 0.28, 0.24], WOOD, 0.05), block([0, 0.08, BACK + 0.06], [20, 0.16, 0.08], '#8d5630', 0.02)];
  const win = window_(1.9, 2.15);
  const rest = odds();
  g.add(solid([...beams, ...win.inked, ...rest.inked], [...win.sky, ...rest.plain]), win.day);
  const swept = broom();
  g.add(swept);
  const seat = stool();
  g.add(seat);
  const glow = embers();
  g.add(hearth(), glow.object);
  let t = 0;
  return {
    group: g,
    painted,
    load: painted.load,
    stool: seat,
    /** Whether the broom leans in its corner. @param {boolean} on */
    corner(on) {
      swept.visible = on;
    },
    /**
     * @param {number} night
     * @param {{ day?: boolean, stool?: readonly number[] }} [how] `day`: the next morning; `stool`: where one stands
     */
    reset(night = 0.18, { day = false, stool: at } = {}) {
      win.day.visible = day;
      swept.visible = true;
      seat.visible = Boolean(at);
      seat.rotation.set(0, 0, 0);
      seat.scale.set(1, 1, 1);
      if (at) seat.position.set(at[0], 0, at[1]);
      painted.light(night, 0.75);
      lamp.position.set(HEARTH.x, 1.1, -0.7);
    },
    /** Evening falls: the window goes dark and the ashes throw a red light into the room. */
    evening() {
      win.day.visible = false;
      painted.light(0.6, 0.9);
      // Low and before her, as from the ashes, so that her face is red with it.
      lamp.position.set(HEARTH.seat[0] - 0.35, 0.65, HEARTH.seat[1] + 0.55);
      lamp.color.set('#ff6a2a');
      lamp.intensity = 5;
    },
    update(dt, calm) {
      t += dt;
      if (calm) return;
      glow.glow((i) => 1 + Math.sin(t * (2 + (i % 3) * 0.6) + i * 1.7) * 0.28);
    },
  };
}
