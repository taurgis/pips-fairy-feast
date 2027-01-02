/** @file The loose things of this tale: the pot, the handkerchief, the hammer, and what the lifting game lifts. */

import { CircleGeometry, Group, Mesh, MeshBasicMaterial } from 'three';
import { ball, block, loop, rod, rope, solid } from '../../render/figures/shapes.js';
import { BRICKS } from './houses/brick.js';
import { kerchief } from '../../render/figures/wolf-cloth.js';

/** A black pot with two ears, full of water. */
export function pot() {
  const g = new Group();
  const body = solid([
    ball([0, 0.27, 0], [0.34, 0.27, 0.34], '#3a404c', (v, u) => {
      if (u.y > 0.55) v.y = 0.15 + (u.y - 0.55) * 0.02;
    }),
    loop([0, 0.42, 0], 0.27, 0.035, '#545b69', { rot: [Math.PI / 2, 0, 0] }),
    loop([-0.36, 0.33, 0], 0.075, 0.022, '#545b69'),
    loop([0.36, 0.33, 0], 0.075, 0.022, '#545b69'),
    ...[-0.18, 0.18].map((x) => ball([x, 0.02, 0.12], 0.05, '#3a404c')),
  ]);
  const water = new Mesh(new CircleGeometry(0.245, 20), new MeshBasicMaterial({ color: '#6fb7dd', toneMapped: false }));
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.425;
  g.add(body, water);
  return g;
}

/**
 * The wolf's two hind feet, hanging down the chimney: each leg swings by itself from the hip, which is
 * the middle of the group, and reaches one unit, so that the length is set by the scale. Below the knee
 * it is a part of its own, which bends when the paws are pulled up.
 */
export function feet() {
  const g = new Group();
  const knees = [];
  const legs = [-1, 1].map((s) => {
    const leg = new Group();
    leg.position.x = s * 0.13;
    leg.add(solid([
      ball([0, -0.28, 0], [0.12, 0.32, 0.12], '#7f8c9d'),
      // The knee.
      ball([s * 0.015, -0.54, 0.02], [0.095, 0.1, 0.095], '#7f8c9d'),
    ]));
    const knee = new Group();
    knee.position.y = -0.54;
    knee.add(solid([
      ball([0, -0.2, 0], [0.072, 0.24, 0.072], '#7f8c9d'),
      // The heel behind, and the paw forward from it.
      ball([0, -0.4, -0.03], [0.08, 0.075, 0.09], '#6b7686'),
      ball([0, -0.43, 0.07], [0.11, 0.08, 0.16], '#4b5768'),
      // The soles, towards us while he kicks.
      ball([0, -0.49, 0.1], [0.06, 0.03, 0.07], '#f3a9c0'),
      ...[-0.055, 0, 0.055].map((x) => ball([x, -0.47, 0.2], 0.028, '#f3a9c0')),
    ]));
    leg.add(knee);
    knees.push(knee);
    g.add(leg);
    return leg;
  });
  g.userData.legs = legs;
  g.userData.knees = knees;
  return g;
}

/** A wooden barrel with two iron hoops and an open top, standing. */
export function barrel() {
  const g = new Group();
  const wide = 0.56;
  /** How thick it is at `y` above its middle. */
  const at = (y) => wide * Math.sqrt(1 - (y / 1.1) ** 2);
  const body = [
    ball([0, 0.62, 0], [wide, 1.1, wide], '#c4844a', (v) => {
      // Flat below and above, so that it is a barrel and not an egg.
      v.y = Math.max(-0.62, Math.min(0.62, v.y));
    }, null, [22, 16]),
  ];
  // The seams between its staves, and three iron hoops.
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2;
    body.push(rope([-0.6, -0.3, 0, 0.3, 0.6].map((y) => [Math.sin(a) * at(y), 0.62 + y, Math.cos(a) * at(y)]), 0.012, '#7a4a24', 8));
  }
  for (const y of [-0.42, 0.42, 0.61]) body.push(loop([0, 0.62 + y, 0], at(y) + 0.012, 0.04, '#4d5563', { rot: [Math.PI / 2, 0, 0] }));
  body.push(rod([0, 1.23, 0], at(0.6) - 0.05, 0.03, '#7a4a24', { sides: 20 }));
  g.add(solid(body));
  return g;
}

/** A gold coin, lying flat: what the barrel costs. */
export function coin() {
  const g = new Group();
  g.add(solid([rod([0, 0.025, 0], 0.11, 0.05, '#ffd23f', { sides: 18 }), rod([0, 0.052, 0], 0.062, 0.008, '#e8a53c', { sides: 14 })]));
  return g;
}

/** Grandmother's handkerchief, loose: it goes from Pip to the wolf. It hangs from where it is held, [0, 0, 0]. */
export function cloth() {
  const g = new Group();
  const long = 1.4;
  g.add(solid(kerchief([0, -0.17 * long, 0], long, [0, 0, Math.PI / 4])));
  return g;
}

/** A hammer, for what is broken one day. */
export function hammer() {
  const g = new Group();
  g.add(solid([
    rod([0, 0.02, 0], 0.028, 0.34, '#c78a52'),
    // A red grip, so that it is seen against floor, grass and fox.
    rod([0, -0.1, 0], 0.038, 0.13, '#d5364f'),
    block([0, 0.21, 0], [0.22, 0.1, 0.1], '#8f98a6', 0.02),
  ]));
  return g;
}

/** A sheaf of straw, a plank and a few bricks: what "What is heavy?" lifts. */
export function weights() {
  const straw = new Group();
  // Tied in the middle, and fanning out to both ends.
  const stalks = [rod([0, 0, 0], 0.085, 0.09, '#b07a2a', { axis: 'x', sides: 12 })];
  for (let i = 0; i < 44; i += 1) {
    const side = i % 2 ? 1 : -1;
    const a = i * 2.4;
    const wide = 0.08 + ((i * 7) % 5) * 0.028;
    const long = 0.4 + ((i * 3) % 5) * 0.022;
    const end = [side * long, Math.cos(a) * wide, Math.sin(a) * wide];
    const all = Math.hypot(...end);
    const rot = [0, Math.atan2(-end[2], end[0]), Math.asin(end[1] / all) - Math.PI / 2];
    stalks.push(rod([end[0] / 2, end[1] / 2, end[2] / 2], 0.018, all, ['#f0c14e', '#e3ae3c', '#f7d06a'][i % 3], { rot, sides: 5 }));
  }
  straw.add(solid(stalks));
  const wood = new Group();
  wood.add(solid([
    block([0, 0, 0], [0.95, 0.22, 0.24], '#b0763f', 0.03),
    ...[-0.475, 0.475].map((x) => block([x, 0, 0], [0.02, 0.17, 0.19], '#e8c393', 0.01)),
    ball([-0.2, 0.02, 0.12], [0.05, 0.03, 0.012], '#7f5130'),
    ball([0.22, -0.03, 0.12], [0.035, 0.022, 0.012], '#7f5130'),
  ]));
  const stone = new Group();
  // Five bricks, with a rope round them to lift them by.
  stone.add(solid([
    ...[[-0.2, -0.1, 0], [0.2, -0.1, 1], [-0.27, 0.085, 2], [0.27, 0.085, 3], [0, 0.085, 0]].map(([x, y, c]) => block([x, y, 0], [y < 0 ? 0.39 : 0.26, 0.175, 0.4], BRICKS[c], 0.03)),
    block([0, -0.005, 0], [0.07, 0.4, 0.43], '#e3c08a', 0.02),
  ]));
  return { straw, wood, stone };
}
