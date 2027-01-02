/**
 * @file Deep in the wood: the great tree they sleep under, with an owl on its bare branch, the bough where
 * the white bird sits, a row of bell flowers, and far off a roof of cake among the trees.
 */

import { Color, Group } from 'three';
import { tube } from 'pips-engine/look/geo.js';
import { createLand } from '../../../render/land/land.js';
import { owl as makeOwl } from '../../../render/figures/owl.js';
import { bake } from '../../../render/figures/bake.js';
import { ball, flat, rod, rope, solid, sparing } from '../../../render/figures/shapes.js';
import { reseed } from '../../../render/scenery.js';
import { cakeHouse, LARGE } from './cake-house.js';

/** Where the tree stands, where its bare branch and the bird's bough end, and where the bells grow. */
export const TREE = Object.freeze({ x: -0.6, z: -1.3 });
const PERCH = Object.freeze([1.25, 2.35, -1.05]);
export const BOUGH = Object.freeze([1.6, 1.72, -0.45]);
export const BELLS = Object.freeze([-1.5, -0.75, 0, 0.75, 1.5].map((x) => Object.freeze([x, 0, 1.2])));
export const ROOF = Object.freeze([4.4, 2.3, -6]);
export const BELL = ['#e2455a', '#ff9b3d', '#ffd24d', '#7fb8ff', '#b58be8'];
const BARK = '#8a5f3c';

/** A round trunk that widens into the ground, with furrows in its bark. */
function bole() {
  const bark = new Color(BARK);
  return tube({
    path: [[0, -0.05, 0], [0, 0.3, 0], [0.03, 1.1, 0], [-0.01, 1.95, -0.05], [0, 2.75, -0.1]],
    steps: 22,
    sides: sparing() ? 18 : 36,
    radius: (t) => 0.31 - 0.11 * t + 0.3 * Math.max(0, 1 - t * 6) ** 2,
    color: (t, a, out) => out.copy(bark).multiplyScalar((Math.sin(a * 6 + Math.sin(t * 13) * 1.4) > 0.55 ? 0.7 : 0.9) + 0.1 * Math.sin(a)),
  });
}

/** Roots that run off into the grass: to the side, behind, and one to the front between the two children. */
const roots = () => [0.2, 1.45, 2.75, -1.3, -2.5].map((a) => {
  const out = (far, up) => [Math.cos(a) * far, up, Math.sin(a) * far];
  return rope([out(0.24, 0.42), out(0.55, 0.08), out(0.9, -0.03)], (t) => 0.15 - 0.12 * t, BARK, 10);
});

function tree() {
  const g = new Group();
  const trunk = new Group();
  const bark = [
    bole(),
    ...roots(),
    rope([[0.15, 1.75, 0], [0.8, 2.15, 0.12], [1.5, 2.3, 0.25], [2.1, 2.32, 0.28]], (t) => 0.17 - 0.1 * t, BARK, 16),
    rope([[1.3, 2.28, 0.22], [1.55, 2.55, 0.2], [1.62, 2.8, 0.2]], (t) => 0.06 - 0.035 * t, BARK, 8),
    rope([[-0.1, 1.9, 0], [-0.7, 2.6, 0], [-1.1, 3.2, -0.1]], (t) => 0.18 - 0.1 * t, BARK, 10),
  ];
  trunk.add(solid(bark));
  const crown = new Group();
  crown.position.set(0, 2.6, -0.2);
  // It is autumn: half the crown has turned.
  const tones = ['#5f9e46', '#c9a23a', '#4f8a3d', '#cf7c2e'];
  // The last two close over the top of the trunk.
  const clumps = [[0, 0.9, 0, 1.05], [-1.15, 0.55, 0, 0.85], [1, 0.75, -0.2, 0.85], [-0.5, 1.55, -0.1, 0.75], [0.55, 1.6, -0.1, 0.7], [-1.75, 0.1, 0.1, 0.55], [-0.6, 0.2, 0.35, 0.65], [0.15, 0.2, 0.25, 0.62], [0.45, 0.35, 0.05, 0.6]];
  crown.add(solid(clumps.map(([x, y, z, r], i) => ball([x, y, z], [r, r * 0.8, r * 0.75], tones[i % 4], (v, u) => {
    // A bumpy edge, as of many leaves.
    const bump = 1 + 0.1 * Math.sin(u.x * 11 + i) * Math.sin(u.y * 9) + 0.06 * Math.sin(u.z * 13);
    v.multiplyScalar(bump);
  }, null, [26, 18]))));
  trunk.add(crown);
  g.add(trunk);
  g.position.set(TREE.x, 0, TREE.z);
  return { object: g, trunk, crown };
}

/** A low branch of the great tree for the white bird, thinning into twigs and leaves. */
function bough() {
  const [x, y, z] = BOUGH;
  const leaf = (at, turn, tone) => ball(at, [0.16, 0.035, 0.09], tone, null, turn);
  return solid([
    rope([[TREE.x + 0.15, y + 0.22, TREE.z], [TREE.x + 0.9, y + 0.02, z - 0.55], [x - 0.45, y - 0.07, z - 0.08], [x, y - 0.06, z], [x + 0.42, y + 0.03, z + 0.05]], (t) => 0.14 - 0.12 * t, BARK, 24),
    rope([[x - 0.35, y - 0.07, z - 0.05], [x - 0.15, y + 0.16, z - 0.3], [x - 0.02, y + 0.26, z - 0.4]], (t) => 0.04 - 0.028 * t, BARK, 8),
    rope([[x + 0.18, y - 0.03, z], [x + 0.4, y - 0.18, z + 0.1]], (t) => 0.03 - 0.02 * t, BARK, 6),
    leaf([x + 0.52, y + 0.06, z + 0.06], [0.2, -0.3, 0.5], '#86bf5a'),
    leaf([x + 0.46, y - 0.2, z + 0.12], [0.1, 0.5, -0.6], '#72b052'),
    leaf([x + 0.05, y + 0.31, z - 0.42], [0, 0.2, 0.6], '#72b052'),
    leaf([x - 0.2, y + 0.24, z - 0.36], [0.2, -0.4, -0.5], '#86bf5a'),
  ]);
}

/** A bell flower on a stalk that sways, its bell hanging to the front. */
function bell(at, i) {
  const g = new Group();
  const stalk = new Group();
  const colour = BELL[i];
  stalk.add(solid([
    rope([[0, 0, 0], [0.02, 0.32, -0.02], [0, 0.58, 0], [0, 0.6, 0.14]], 0.022, '#5a9a45', 12),
    ball([-0.12, 0.16, 0], [0.14, 0.028, 0.06], '#6fae4f', null, [0, 0, 0.7]),
    ball([0.11, 0.26, 0], [0.13, 0.028, 0.06], '#6fae4f', null, [0, 0, -0.7]),
  ]));
  const head = new Group();
  head.position.set(0, 0.58, 0.16);
  const deep = `#${new Color(colour).multiplyScalar(0.55).getHexString()}`;
  head.add(solid(
    [
      // Narrow on top, flaring to a mouth with five points.
      ball([0, -0.09, 0], [0.13, 0.13, 0.13], colour, (v, u) => {
        const low = Math.max(0, -u.y);
        const point = Math.max(0, Math.cos(Math.atan2(u.z, u.x) * 5 - 1.5)) * Math.max(0, -u.y - 0.25);
        const flare = 1 + low * 0.7 + point * 0.75;
        v.x *= flare;
        v.z *= flare;
        if (u.y < -0.5) v.y = -0.09 + (-u.y - 0.5) * 0.12 - point * 0.06;
      }, null, [25, 14]),
      rod([0, -0.19, 0], 0.014, 0.13, '#5a9a45'),
      ball([0, -0.27, 0], 0.055, '#fff1b8'),
    ],
    [flat([0, -0.135, 0], [0.13, 0.008, 0.13], deep), flat([-0.06, -0.05, 0.13], [0.025, 0.045, 0.008], '#ffffff')],
  ));
  stalk.add(head);
  g.add(stalk);
  g.position.set(at[0], at[1], at[2]);
  return { object: g, stalk, head };
}

/** Where the two halves of the thicket stand before they move. */
const AT = (s) => 3.95 + s * 0.65;

/** Painted bushes before the far house, until the white bird shows the way: then they move aside. */
function thicket(land) {
  return [-1, 1].map((s) => {
    // A tenth apart, or the painted layers fight each other.
    const deep = s > 0 ? 0.05 : 0;
    const half = land.clump([
      [0, deep, 1.6, 'bush'],
      [s * 0.75, deep + 0.1, 1.1, 'bush2'],
      [s * 0.4, deep + 0.2, 1.35, 'bush2', 0.8],
      [-s * 0.25, deep + 0.3, 1.3, 'bush', 1.45],
      [-s * 0.45, deep + 0.4, 1, 'bush2', 1.9],
    ]);
    half.position.set(AT(s), 0, -4.4);
    return half;
  });
}

export function wood() {
  reseed(733);
  const g = new Group();
  const land = createLand({
    far: 'deep',
    trees: [[-4.6, -2.6, 1.25], [-3, -5.4, 1.15, 'fir'], [2.4, -5.2, 1.1, 'beech'], [6.4, -3.4, 1.2, 'fir'], [-6.8, -1, 1.1, 'lime'], [0.4, -8, 1.2, 'blue'], [7.6, -0.8, 1], [-8.4, -5, 1.2, 'fir2']],
    bushes: [[-3.6, -0.8, 0.9], [3.6, -2.2, 0.85], [-5.4, 1.4, 0.8], [5.4, 0.8, 0.75]],
    more: [[-2.7, -1.6, 1, 'toads'], [2.6, -1.2, 1, 'fern'], [4, 1.6, 1, 'log'], [-3.2, 2, 1, 'fern'], [-4.4, 3.6, 1, 'verge'], [4.6, 3.6, 1, 'verge'], [0, 4.4, 1, 'verge']],
    free: [[TREE.x, TREE.z + 0.6, 2.4, 1.8], [0, 1.2, 2.6, 1.4], [4.4, -6, 1.6, 1.4]],
    shade: [[TREE.x, TREE.z + 0.2, 4.5]],
  });
  g.add(land.group);
  const oak = tree();
  g.add(oak.object);
  const branch = bough();
  g.add(branch);
  const owl = makeOwl();
  owl.object.position.set(PERCH[0], PERCH[1], PERCH[2]);
  owl.object.scale.setScalar(0.95);
  g.add(owl.object);
  const bells = BELLS.map(bell);
  // All five flowers in one drawing: each stalk and head still swings by itself.
  const row = new Group();
  row.add(...bells.map((one) => one.object));
  const flowers = bake(row);
  for (const one of bells) Object.assign(one, { stalk: flowers.bone(one.stalk), head: flowers.bone(one.head) });
  g.add(flowers.object);
  const house = cakeHouse();
  house.group.scale.setScalar(LARGE * 0.5);
  house.group.position.set(ROOF[0], 0, ROOF[2]);
  house.group.rotation.y = -0.3;
  g.add(house.group);
  const curtain = thicket(land);
  let shake = 0;
  let side = 0;
  /** How long each bell still swings. */
  const swing = bells.map(() => 0);
  let time = 0;
  return {
    group: g,
    land,
    tree: oak,
    owl,
    house,
    curtain,
    /** The tree bends to a side, -1 to 1. */
    bend(k) {
      side = Math.max(-1, Math.min(1, k));
      shake = 1;
    },
    /** A bell swings and rings. */
    ring(i) {
      swing[i] = 1;
    },
    /** What stands here: `owl`, `bells`, `bough`, `house`, `curtain`. @param {string[]} what @param {'day'|'dawn'|'night'} light */
    reset(what = [], light = 'day') {
      land.light(light);
      owl.object.visible = what.includes('owl');
      branch.visible = what.includes('bough');
      flowers.object.visible = what.includes('bells');
      house.group.visible = what.includes('house');
      curtain.forEach((half, i) => {
        half.visible = what.includes('curtain');
        half.position.x = AT(i ? 1 : -1);
      });
      shake = 0;
      side = 0;
      swing.fill(0);
      oak.trunk.rotation.z = 0;
    },
    update(t, calm, dt) {
      time += dt;
      land.update(t, calm);
      shake = Math.max(0, shake - dt * 1.4);
      // It bends the way it is shaken, and springs back.
      oak.trunk.rotation.z = -side * 0.085 * shake;
      oak.crown.rotation.z = -side * 0.09 * shake * Math.cos(shake * 9) + (calm ? 0 : Math.sin(t * 0.7) * 0.008);
      bells.forEach((one, i) => {
        swing[i] = Math.max(0, swing[i] - dt * 0.9);
        // Tipped a little to us, so that one looks into it.
        one.head.rotation.x = -0.6 + Math.sin(time * 13) * 0.6 * swing[i];
        one.stalk.rotation.z = Math.sin(time * 9 + i) * 0.1 * swing[i] + (calm ? 0 : Math.sin(t * 1.3 + i * 1.9) * 0.025);
      });
      if (owl.object.visible) owl.update(dt, calm);
    },
  };
}
