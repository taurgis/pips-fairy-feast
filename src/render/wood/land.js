/**
 * @file The land of the wood that never moves: the ground, the paths, the trees, bushes, toadstools and
 * flowers. Made once for a layout, as one picture.
 */

import { CircleGeometry } from 'three';
import { paint } from 'pips-engine/look/geo.js';
import { ball, plank, rod } from '../figures/shapes.js';
import { path, reseed, rnd, tuft } from '../scenery.js';
import { bends } from './layout.js';

const LEAVES = [['#4c9c55', '#57a858', '#66b660'], ['#3f8f5b', '#4d9f66', '#5cae70'], ['#6aa84c', '#79b455', '#8bc263']];
const BLOOMS = ['#ff7d92', '#ffffff', '#b58be8', '#ffb347'];

/** A round tree or, with `kind` above 2, a pine. */
function tree(inked, x, z, s, kind) {
  if (kind > 2) {
    inked.push(rod([x, 0.4 * s, z], 0.14 * s, 0.9 * s, '#7a5136'));
    for (let i = 0; i < 3; i += 1) inked.push(rod([x, (1.15 + i * 0.62) * s, z], (0.85 - i * 0.2) * s, s, ['#3c7f5c', '#458c66', '#519a70'][i], { top: 0.05 * s, sides: 10 }));
    return;
  }
  const leaf = LEAVES[kind];
  const seg = [9, 7];
  inked.push(
    rod([x, 0.6 * s, z], 0.17 * s, 1.4 * s, '#8a5c3b', { top: 0.12 * s, sides: 9 }),
    ball([x - 0.5 * s, 1.75 * s, z], [0.75 * s, 0.7 * s, 0.7 * s], leaf[0], null, null, seg),
    ball([x + 0.5 * s, 1.85 * s, z - 0.05], [0.78 * s, 0.72 * s, 0.7 * s], leaf[1], null, null, seg),
    ball([x, 2.4 * s, z + 0.1], [0.85 * s, 0.8 * s, 0.75 * s], leaf[2], null, null, seg),
  );
}

/** One of the three big oaks of grandmother's house. */
function oak(inked, x, z, s) {
  inked.push(rod([x, 1.6 * s, z], 0.34 * s, 3.2 * s, '#8b5e3e', { top: 0.24 * s, sides: 9 }));
  for (const a of [0.3, 2.2, 4.4]) inked.push(ball([x + Math.cos(a) * 0.34 * s, 0.07, z + Math.sin(a) * 0.32 * s], [0.24 * s, 0.15 * s, 0.17 * s], '#7d5336', null, [0, -a, 0], [7, 5]));
  for (const [dx, dy, r] of [[-0.85, 3.2, 0.95], [0.8, 3.35, 1], [0, 3.95, 1.1]]) {
    inked.push(ball([x + dx * s, dy * s, z + 0.1], [r * s, r * 0.85 * s, r * 0.8 * s], dx < 0 ? '#4d9c50' : '#5aad55', null, null, [11, 8]));
  }
}

/** A low shrub at the side of a trail, some with berries. */
function shrub(plain, x, z, s, berries) {
  plain.push(
    ball([x, 0.09 * s, z], [0.19 * s, 0.14 * s, 0.17 * s], '#3f8f4e', null, null, [7, 5]),
    ball([x + 0.17 * s, 0.07 * s, z + 0.06], [0.14 * s, 0.11 * s, 0.13 * s], '#4fa055', null, null, [6, 4]),
    ball([x - 0.15 * s, 0.06 * s, z + 0.09], [0.12 * s, 0.09 * s, 0.11 * s], '#5aad55', null, null, [6, 4]),
  );
  if (berries) {
    for (const [dx, dy] of [[-0.06, 0.2], [0.08, 0.17], [0.19, 0.14]]) plain.push(plank([x + dx * s, dy * s, z + 0.14 * s], [0.06 * s, 0.06 * s, 0.06 * s], '#d8403a'));
  }
}

/** Whether something here would stand in front of a house or its door, seen from the camera. */
const hides = (layout, x, z) => Object.values(layout.houses).some(([hx, hz]) => Math.abs(x - hx) < 1.6 && z >= hz && z < hz + 2.6);

/** How far a point is from the nearest path piece. */
function fromPaths(layout, x, z) {
  let least = Infinity;
  for (const [a, b] of layout.pieces) {
    const [ax, az] = layout.points[a];
    const [bx, bz] = layout.points[b];
    const long = (bx - ax) ** 2 + (bz - az) ** 2 || 1;
    const k = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / long));
    least = Math.min(least, Math.hypot(x - ax - (bx - ax) * k, z - az - (bz - az) * k));
  }
  return least;
}

const nearHouse = (layout, x, z) => Object.values(layout.houses).some(([hx, hz]) => Math.abs(x - hx) < 1.9 && Math.abs(z - hz) < 1.4);

/** A flower of a few flat parts: it is a few pixels high on the picture. */
function bloom(plain, x, z, colour) {
  plain.push(plank([x, 0.13, z], [0.018, 0.26, 0.018], '#4f9a45'));
  for (const turn of [0, Math.PI / 4]) plain.push(plank([x, 0.29, z], [0.14, 0.05, 0.03], colour, 0, [0, 0, turn]), plank([x, 0.29, z], [0.05, 0.14, 0.03], colour, 0, [0, 0, turn]));
  plain.push(plank([x, 0.29, z + 0.02], [0.05, 0.05, 0.02], '#ffd24d'));
}

/** A round patch of path. */
function patch(x, y, z, rx, rz, colour) {
  const shape = new CircleGeometry(1, 16);
  shape.deleteAttribute('uv');
  shape.rotateX(-Math.PI / 2);
  shape.scale(rx, 1, rz);
  shape.translate(x, y, z);
  return paint(shape, colour);
}

/** A toadstool, red with white dots. */
function toadstool(inked, plain, x, z, s) {
  inked.push(
    rod([x, 0.12 * s, z], 0.06 * s, 0.26 * s, '#fff3df', { sides: 8 }),
    ball([x, 0.26 * s, z], [0.18 * s, 0.12 * s, 0.18 * s], '#d8403a', (v, u) => {
      if (u.y < 0) v.y *= 0.25;
    }, null, [9, 6]),
  );
  plain.push(plank([x - 0.05 * s, 0.36 * s, z + 0.1 * s], [0.04 * s, 0.03 * s, 0.04 * s], '#ffffff'), plank([x + 0.08 * s, 0.35 * s, z + 0.02], [0.035 * s, 0.03 * s, 0.035 * s], '#ffffff'));
}

/** A path, with a darker edge. */
const trod = (points, wide, lower) => path(points, wide, '#e9d29b', 24).map((shape) => (lower ? shape.translate(0, -lower, 0) : shape));

/** The paths: the trails, each side path on to its door, and a round patch where trails fork. */
function paths(plain, layout, doors) {
  // The wide trails lie over the side paths, which lie a hair lower: no two share a height.
  for (const one of layout.trails) {
    const points = bends(layout, one);
    const end = one.ends[1];
    if (doors[end]) {
      // He stops before the door; the path goes on to it in one sweep.
      const [x, z] = layout.points[end];
      const door = [layout.houses[end][0] + doors[end][0], layout.houses[end][1] + doors[end][1]];
      points.push([door[0] + (x - door[0]) * 0.2, (z + door[1]) / 2], door);
    }
    plain.push(...trod(points, one.wide, one.wide < 0.5 ? 0.003 : 0));
  }
  for (const [name, [x, z]] of Object.entries(layout.spots)) {
    if (!(name in layout.houses)) plain.push(patch(x, 0.016, z, 0.36, 0.32, '#e9d29b'), patch(x, 0.006, z, 0.42, 0.38, '#d9bd7d'));
  }
}

/** Bushes, shrubs, toadstools, grass and flowers, strewn where nothing else is. @param {number} rich 0 to 1 */
function undergrowth(inked, plain, layout, rich) {
  /** Tries at most `tries` places in the box until `wanted` of them are free. */
  const strew = (wanted, tries, [x0, x1, z0, z1], free, make) => {
    let made = 0;
    for (let i = 0; i < tries && made < wanted * rich; i += 1) {
      const x = rnd(x0, x1);
      const z = rnd(z0, z1);
      // Where he stands he also turns round: that takes more room than walking by.
      const turning = Object.values(layout.spots).some(([sx, sz]) => Math.hypot(x - sx, z - sz) < 0.9);
      if (turning || nearHouse(layout, x, z) || !free(fromPaths(layout, x, z), x, z)) continue;
      make(x, z, made);
      made += 1;
    }
  };
  strew(30, 700, [-9, 9, -14, 3], (off, x, z) => off >= 0.95 && !hides(layout, x, z), (x, z) => {
    const s = rnd(0.22, 0.42);
    plain.push(ball([x, s * 0.55, z], [s * 1.3, s, s], '#418d49', null, null, [9, 7]), ball([x + s, s * 0.4, z + 0.1], [s * 0.9, s * 0.72, s * 0.8], '#55a452', null, null, [8, 6]));
  });
  // Along the trails: near, never on them.
  strew(32, 900, [-7.5, 7.5, -13, 4.5], (off) => off >= 0.55 && off <= 1.4, (x, z, n) => shrub(plain, x, z, rnd(0.75, 1.2), n % 3 === 0));
  strew(9, 200, [-7, 7, -10, 4], (off) => off >= 0.75, (x, z) => toadstool(inked, plain, x, z, rnd(0.7, 1.15)));
  strew(60, 120, [-8, 8, -9, 5], (off) => off >= 0.42, (x, z) => plain.push(...tuft(x, z, '#62a84c')));
  strew(24, 300, [-7, 7, -3, 5.5], (off) => off >= 0.55, (x, z, n) => bloom(plain, x, z, BLOOMS[n % BLOOMS.length]));
}

/**
 * @param {import('./layout.js').Layout} layout
 * @param {Record<string, number[]>} doors `[x, z]` of each door, from the middle of its house
 * @param {number} rich how much grows between the trees, 0 to 1: less where there are fewer faces to spare
 * @returns {{ inked: any[], plain: any[] }} the shapes, with and without an ink line
 */
export function land(layout, doors, rich = 1) {
  reseed(83);
  const inked = [];
  const plain = [ball([0, -0.6, -5], [30, 0.6, 34], '#80bf62', null, null, [44, 18])];
  paths(plain, layout, doors);
  for (const [x, z, s, kind] of layout.trees) tree(inked, x, z, s, kind);
  for (const [x, z, s] of layout.oaks) oak(inked, x, z, s);
  undergrowth(inked, plain, layout, rich);
  return { inked, plain };
}
