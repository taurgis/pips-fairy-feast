/**
 * @file Deep in the wood: the great tree they sleep under, with an owl on its bare branch, the bough where
 * the white bird sits, a row of bell flowers, and far off a roof of cake among the trees.
 */

import { Group } from 'three';
import { createLand } from '../../../render/land/land.js';
import { owl as makeOwl } from '../../../render/figures/owl.js';
import { bake } from '../../../render/figures/bake.js';
import { ball, flat, rod, rope, solid } from '../../../render/figures/shapes.js';
import { reseed } from '../../../render/scenery.js';
import { cakeHouse, LARGE } from './cake-house.js';

/** Where the tree stands, where its bare branch and the bird's bough end, and where the bells grow. */
export const TREE = Object.freeze({ x: -0.6, z: -1.3 });
const PERCH = Object.freeze([1.25, 2.35, -1.05]);
export const BOUGH = Object.freeze([1.6, 1.72, -0.2]);
export const BELLS = Object.freeze([-1.5, -0.75, 0, 0.75, 1.5].map((x) => Object.freeze([x, 0, 1.45])));
export const ROOF = Object.freeze([4.4, 2.3, -6]);
export const BELL = ['#e2455a', '#ff9b3d', '#ffd24d', '#7fb8ff', '#b58be8'];
const BARK = '#8a5f3c';

function tree() {
  const g = new Group();
  const trunk = new Group();
  const bark = [
    rod([0, 1.1, 0], 0.42, 2.3, BARK, { top: 0.3, sides: 14 }),
    ...[-1, 1].map((s) => rod([s * 0.38, 0.14, 0.08], 0.16, 0.55, BARK, { top: 0.1, rot: [0, 0, s * 1.05] })),
    rod([0.1, 0.14, 0.4], 0.14, 0.55, BARK, { top: 0.09, rot: [1.1, 0, 0] }),
    rope([[0.15, 1.75, 0], [0.8, 2.15, 0.12], [1.5, 2.3, 0.25], [2.1, 2.32, 0.28]], (t) => 0.17 - 0.1 * t, BARK, 16),
    rope([[1.3, 2.28, 0.22], [1.55, 2.55, 0.2], [1.62, 2.8, 0.2]], (t) => 0.06 - 0.035 * t, BARK, 8),
    rope([[-0.1, 1.9, 0], [-0.7, 2.6, 0], [-1.1, 3.2, -0.1]], (t) => 0.18 - 0.1 * t, BARK, 10),
    // The top of the trunk goes up into the leaves, without an edge.
    rod([0, 2.5, -0.08], 0.3, 0.6, BARK, { top: 0.12, sides: 14 }),
    // A knot hole.
    ball([-0.06, 1.15, 0.36], [0.11, 0.16, 0.05], '#5a3a24'),
  ];
  trunk.add(solid(bark));
  const crown = new Group();
  crown.position.set(0, 2.6, -0.2);
  // It is autumn: half the crown has turned.
  const tones = ['#5f9e46', '#c9a23a', '#4f8a3d', '#cf7c2e'];
  const clumps = [[0, 0.9, 0, 1.05], [-1.15, 0.55, 0, 0.85], [1, 0.75, -0.2, 0.85], [-0.5, 1.55, -0.1, 0.75], [0.55, 1.6, -0.1, 0.7], [-1.75, 0.1, 0.1, 0.55], [-0.6, 0.2, 0.35, 0.65]];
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

/** A branch with two leaves for the white bird. */
function bough() {
  const [x, y, z] = BOUGH;
  return solid([
    rope([[x + 1.9, y - 0.45, z - 0.6], [x + 0.9, y - 0.14, z - 0.2], [x, y - 0.06, z], [x - 0.5, y - 0.02, z + 0.05]], (t) => 0.11 - 0.08 * t, BARK, 16),
    ball([x - 0.55, y + 0.03, z + 0.06], [0.16, 0.035, 0.09], '#72b052', null, [0, 0.4, 0.4]),
    ball([x + 0.45, y + 0.02, z - 0.02], [0.17, 0.035, 0.1], '#86bf5a', null, [0.2, -0.5, -0.5]),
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
  head.add(solid(
    [
      ball([0, -0.1, 0], [0.16, 0.15, 0.16], colour, (v, u) => {
        const flare = 1 + Math.max(0, -u.y) * 0.45;
        v.x *= flare;
        v.z *= flare;
        if (v.y < -0.08) v.y = -0.08 - (-0.08 - v.y) * 0.25;
      }),
    ],
    [ball([0, -0.22, 0.02], [0.04, 0.05, 0.04], '#fff1b8'), flat([-0.06, -0.05, 0.155], [0.03, 0.05, 0.008], '#ffffff')],
  ));
  stalk.add(head);
  g.add(stalk);
  g.position.set(at[0], at[1], at[2]);
  return { object: g, stalk, head };
}

/** Bushes before the far house, until the white bird shows the way: they bow aside, one to each side. */
function thicket() {
  const tones = ['#5f9e46', '#72b052', '#4f8a3d', '#86bf5a'];
  return [-1, 1].map((s) => {
    const half = solid(
      [[0, 0.4, 0.75], [s * 0.35, 1.05, 0.65], [-s * 0.15, 1.35, 0.7], [s * 0.15, 1.95, 0.6], [-s * 0.3, 2.35, 0.55], [s * 0.3, 2.65, 0.45], [s * 0.75, 0.35, 0.55]].map(([x, y, r], i) =>
        ball([x, y, 0], [r, r * 0.85, r * 0.6], tones[(i + s + 1) % 4], (v, u) => v.multiplyScalar(1 + 0.09 * Math.sin(u.x * 10 + i) * Math.sin(u.y * 9)), null, [16, 12]),
      ),
    );
    half.position.set(3.95 + s * 0.65, 0, -4.4);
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
  const curtain = thicket();
  g.add(...curtain);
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
      for (const half of curtain) {
        half.visible = what.includes('curtain');
        half.rotation.z = 0;
      }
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
        one.head.rotation.x = Math.sin(time * 13) * 0.6 * swing[i];
        one.stalk.rotation.z = Math.sin(time * 9 + i) * 0.1 * swing[i] + (calm ? 0 : Math.sin(t * 1.3 + i * 1.9) * 0.025);
      });
      if (owl.object.visible) owl.update(dt, calm);
    },
  };
}
