/**
 * @file The house of wood: boards for walls and roof. It does not fly apart as straw does: the front falls
 * flat, away from who stands behind it, and the rest is thrown back off.
 */

import { Group } from 'three';
import { bake } from '../../../render/figures/bake.js';
import { ball, ease, rod, board_, solid } from './boards.js';

const BROWN = ['#c0854f', '#b0763f', '#c99261', '#a86c39'];
const ROOF = ['#7f5130', '#8d5d38', '#744a2b'];
/** Half the width, half the depth, and how high the walls and the ridge are. */
export const TIMBER = Object.freeze({ w: 1.15, d: 0.62, wall: 1.3, ridge: 2.15, door: 0.58, half: 0.55 });

const chance = (i, n) => {
  const s = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

export function timberHouse() {
  const { w, d, wall, ridge, door, half } = TIMBER;
  const root = new Group();
  /** @type {{ node: Group, fall: 'tip'|'fly', home: number[], turn: number[] }[]} */
  const boards = [];
  /** A board of its own: `shapes` stand round `at`. */
  const piece = (at, shapes, fall = 'fly', turn = [0, 0, 0]) => {
    const node = new Group();
    node.position.set(at[0], at[1], at[2]);
    node.rotation.set(turn[0], turn[1], turn[2]);
    node.add(solid(shapes));
    root.add(node);
    boards.push({ node, fall, home: at, turn });
  };
  const nail = (y, z) => ball([0, y, z], 0.018, '#5c5f66');
  let n = 0;
  const colour = (i) => BROWN[i % BROWN.length];
  // Front: standing boards, each tipping forward from its foot.
  for (let x = -w + 0.1; x <= w - 0.09; x += 0.19) {
    const open = Math.abs(x) < door + 0.05;
    if (!open) {
      piece([x, 0, d], [board_([0, wall / 2, 0], [0.178, wall, 0.07], colour(n)), nail(wall - 0.12, 0.045), nail(0.14, 0.045)], 'tip');
    }
    piece([x, 0, -d], [board_([0, wall / 2, 0], [0.178, wall, 0.07], colour(n + 1))]);
    n += 1;
  }
  // The lintel over the door.
  piece([0, wall - 0.11, d], [board_([0, 0, 0], [door * 2 + 0.14, 0.2, 0.08], '#8d5a35')], 'tip');
  // The sides.
  for (const s of [-1, 1]) {
    for (let z = -d + 0.16; z < d - 0.08; z += 0.25) {
      piece([s * w, 0, z], [board_([0, wall / 2, 0], [0.07, wall, 0.235], colour(n))]);
      n += 1;
    }
    piece([s * (w + 0.02), 0, d - 0.02], [board_([0, wall / 2, 0], [0.12, wall + 0.04, 0.12], '#8d5a35')], 'tip');
    // The gable: a few short boards under the roof.
    for (const z of [-0.36, -0.12, 0.12, 0.36]) {
      const h = (ridge - wall - 0.1) * (1 - Math.abs(z) / d);
      piece([s * w, wall, z], [board_([0, h / 2, 0], [0.07, h, 0.22], colour(n))]);
      n += 1;
    }
  }
  // The roof: boards from the ridge to the eaves.
  const eave = { y: wall - 0.03, z: d + 0.24 };
  const long = Math.hypot(ridge - eave.y, eave.z);
  const tilt = Math.atan2(ridge - eave.y, eave.z);
  for (const s of [1, -1]) {
    let i = 0;
    for (let x = -w - 0.14; x <= w + 0.16; x += 0.255) {
      piece([x, (ridge + eave.y) / 2 + 0.03, (s * eave.z) / 2], [board_([0, 0, 0], [0.245, 0.07, long + 0.05], ROOF[(i + (s > 0 ? 0 : 1)) % 3])], 'fly', [s * tilt, 0, 0]);
      i += 1;
    }
  }
  piece([0, ridge + 0.06, 0], [rod([0, 0, 0], 0.07, w * 2 + 0.44, '#6b4428', { axis: 'x' })]);
  // The half door on its hinge at the left, with two battens and a knob.
  const wide = door * 2 - 0.02;
  piece([-door, 0.02, d + 0.05], [
    ...[1, 3, 5].map((i) => board_([(i * wide) / 6, half / 2, 0], [wide / 3 - 0.015, half, 0.06], '#8d5a35')),
    board_([wide / 2, half - 0.1, 0.045], [wide - 0.08, 0.07, 0.035], '#6b4428'),
    board_([wide / 2, 0.14, 0.045], [wide - 0.08, 0.07, 0.035], '#6b4428'),
    ball([wide - 0.14, half - 0.2, 0.06], 0.035, '#ffd24d'),
  ], 'tip');
  const hinge = boards.length - 1;

  const tree = bake(root);
  const bones = boards.map((b) => tree.bone(b.node));
  let gone = -1;
  let shake = 0;
  let t = 0;
  let open = 0;
  let want = 0;

  const rest = () => boards.forEach((b, i) => {
    bones[i].position.set(b.home[0], b.home[1], b.home[2]);
    bones[i].rotation.set(b.turn[0], b.turn[1], b.turn[2]);
  });

  /** Where board `i` is, `s` seconds after the gust, pushed towards `dir` along x. */
  function place(i, s, dir) {
    const b = boards[i];
    const bone = bones[i];
    const wait = chance(i, 1) * 0.3 + (b.home[0] * -dir < 0 ? 0.12 : 0);
    const at = Math.max(0, s - wait);
    if (b.fall === 'tip') {
      // It tips from its foot, faster as it goes, and bounces once.
      const k = Math.min(1, (at / 0.55) ** 2);
      const bounce = at > 0.55 && at < 0.8 ? Math.sin(((at - 0.55) / 0.25) * Math.PI) * 0.07 : 0;
      bone.position.set(b.home[0] + dir * k * 0.05, b.home[1] * (1 - k) + 0.05 * k + bounce * 0.2, b.home[2]);
      bone.rotation.set((Math.PI / 2 - 0.02) * k - bounce, 0, b.turn[2] + (chance(i, 2) - 0.5) * 0.14 * k);
      return;
    }
    // Thrown back and away, to lie flat behind.
    const far = 0.9 + chance(i, 3) * 1.3;
    const time = 0.9 + chance(i, 4) * 0.3;
    const k = Math.min(1, at / time);
    const tz = -1.3 - chance(i, 5) * 1.1;
    bone.position.set(
      b.home[0] + dir * far * ease(k),
      b.home[1] + (0.05 - b.home[1]) * k * k + Math.sin(k * Math.PI) * (0.5 + chance(i, 6)),
      b.home[2] + (tz - b.home[2]) * ease(k),
    );
    const spin = 1 - ease(k);
    bone.rotation.set(
      b.turn[0] * spin + (Math.PI / 2) * ease(k) + Math.sin(k * Math.PI) * chance(i, 7) * 3,
      chance(i, 8) * 2 * ease(k),
      b.turn[2] + dir * Math.sin(k * Math.PI) * 2.4,
    );
  }
  let way = -1;

  return {
    object: tree.object,
    get away() {
      return gone >= 0;
    },
    shake(k) {
      shake = k;
    },
    /** Swings the half door out, or shut. @param {boolean} on */
    door(on) {
      want = on ? 1 : 0;
    },
    blow(dir = -1, atOnce = false) {
      gone = atOnce ? 5 : 0;
      way = dir;
      shake = 0;
      if (atOnce) boards.forEach((_, i) => place(i, 5, dir));
    },
    reset() {
      gone = -1;
      shake = 0;
      open = 0;
      want = 0;
      rest();
    },
    update(dt, calm) {
      t += dt;
      if (gone < 0) {
        open += (want - open) * Math.min(1, dt * 6);
        bones[hinge].rotation.y = -open * 1.7;
        if (calm) return;
        boards.forEach((b, i) => {
          bones[i].rotation.z = b.turn[2] + Math.sin(t * 29 + i) * 0.02 * shake;
        });
        return;
      }
      if (gone > 2.2) return;
      gone += dt;
      boards.forEach((_, i) => place(i, gone, way));
    },
  };
}
