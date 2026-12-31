/** @file The loose things of this tale: the pot, the handkerchief, the hammer, and what the lifting game lifts. */

import { Group, Mesh, MeshBasicMaterial, CircleGeometry } from 'three';
import { ball, block, loop, rod, solid } from '../../render/figures/shapes.js';
import { kerchief } from './wolf-tricks.js';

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

/** Grandmother's handkerchief, loose: it goes from Pip to the wolf. */
export function cloth() {
  const g = new Group();
  g.add(solid(kerchief([0, 0, 0], 1.2, [0, 0, 0.5])));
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

/** A sheaf of straw, a plank and a stone: what "What is heavy?" lifts. */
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
  stone.add(solid([
    ball([0, 0, 0], [0.4, 0.27, 0.32], '#9aa1ac', (v, u) => {
      v.multiplyScalar(1 + Math.sin(u.x * 5 + u.y * 3) * 0.06 + Math.sin(u.z * 7) * 0.04);
      if (u.y < -0.6) v.y = -0.6 * 0.27;
    }),
    ball([-0.12, 0.2, 0.16], [0.09, 0.04, 0.07], '#b9bfc8'),
  ]));
  return { straw, wood, stone };
}
