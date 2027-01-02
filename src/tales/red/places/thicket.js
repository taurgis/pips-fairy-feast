/**
 * @file Where the wood closes in: three thick branches across the path, each bends like a bow and swishes
 * back. Far off, under three oaks, grandmother's house stands with its door open.
 */

import { Group } from 'three';
import { bake } from '../../../render/figures/bake.js';
import { ball, block, clamp, ease, rod, rope, solid } from '../../../render/figures/shapes.js';
import { createLand } from '../../../render/land/land.js';
import { beams } from '../../../render/pictures.js';
import { red as grandmothers } from '../../../render/wood/houses/red.js';
import { owl as makeOwl } from '../../../render/figures/owl.js';
import { squirrel as makeSquirrel } from '../critters.js';
import { reseed, still } from './parts.js';

const BARK = '#7a5236';
const GREENS = ['#3f8a45', '#56a84c', '#2f7440', '#74bb4e'];
/** Where each branch grows from, which way it reaches, and how it bends when it is pushed aside. */
const BRANCHES = [
  { at: [-4.5, 2.75, 0.55], dir: -0.04, long: 3.6, bend: -0.4 },
  { at: [0.35, 5.15, 0.4], dir: -Math.PI / 2 - 0.05, long: 3.3, bend: 0.44 },
  { at: [4.5, 1.95, 0.75], dir: Math.PI + 0.04, long: 3.6, bend: 0.4 },
];
/** Where somebody can sit behind a branch. */
// The second sits high on a bough of the right tree, well above the roof of the house behind.
export const HIDING = [[-2.75, 2.15, -0.75], [0.3, 2.9, -0.9], [2.35, 1.55, -0.6]];
const HOUSE = { at: [0.3, 0, -6.8], big: 1.35 };
/** The bushes and ferns that hide the path and the house: one half goes left, the other right. */
const SCREEN = [
  [[-0.7, -3.3, 3.6, 'bush'], [-2.1, -1.5, 1.35, 'bush2'], [-1.05, -1.9, 2.1, 'bush'], [-0.3, -1.6, 1.75, 'bush2'], [-1.2, -0.95, 1.25, 'fern'], [-0.2, -0.85, 1.05, 'fern']],
  [[1.35, -3.2, 3.5, 'bush2'], [0.6, -1.85, 2.05, 'bush2'], [1.55, -1.6, 1.6, 'bush'], [2.3, -1.4, 1.2, 'bush2'], [0.65, -0.9, 1.1, 'fern'], [1.5, -0.95, 1.2, 'fern']],
];
/** Seconds the screen takes to open and the path to show. */
const OPENS = 1.2;

/** A leaf as a flat drop, about its own foot. */
const leaf = (x, y, z, turn, i) => ball([x, y, z], [0.3, 0.15, 0.04], GREENS[i % GREENS.length], (v, u) => {
  v.y *= 1 - 0.55 * Math.max(0, u.x);
}, [0, 0, turn], [10, 7]);

/** One branch as three pieces that each turn a little: together they curve like a bow. */
function branch({ long }, n) {
  const root = new Group();
  const each = long / 3;
  let parent = root;
  const pieces = [0, 1, 2].map((i) => {
    const piece = new Group();
    if (i) piece.position.x = each;
    const thick = 0.13 - i * 0.032;
    const shapes = [rod([each / 2, 0, 0], thick, each + 0.06, BARK, { axis: 'x', sides: 8 })];
    const leaves = [];
    for (let k = 0; k < 9; k += 1) {
      const x = (k / 9) * each + 0.1;
      const s = k % 2 ? 1 : -1;
      const out = 0.22 + ((k * 7 + n * 3) % 5) * 0.07;
      leaves.push(leaf(x + 0.1, s * out, ((k * 5) % 3 - 1) * 0.09 + 0.06, s * (0.75 - ((k * 3) % 4) * 0.12), k + i + n));
      if (k % 3 === 0) leaves.push(leaf(x, s * -0.08, 0.14, s * -0.3, k + i + 1));
    }
    if (i === 2) for (let k = 0; k < 4; k += 1) leaves.push(leaf(each + 0.1, (k - 1.5) * 0.14, 0.05 + k * 0.02, (k - 1.5) * 0.5, k + n));
    piece.add(solid([...shapes, ...leaves]));
    parent.add(piece);
    parent = piece;
    return piece;
  });
  return { root, pieces };
}

/** Grandmother's house from the wood, with its door wide open. */
function house() {
  const made = grandmothers('before');
  const inked = [...made.inked];
  const plain = [...made.plain];
  for (const [[x, y, z], [w, h]] of made.panes) plain.push(block([x, y, z - 0.02], [w, h, 0.02], '#ffe9a8', 0.02));
  const [x, front] = [-0.4, 0.75];
  plain.push(block([x, 0.5, front + 0.14], [0.46, 0.98, 0.02], '#3b2a22', 0.04));
  // The leaf, swung out on its hinge at the left side.
  const swing = 1.75;
  inked.push(block([x - 0.23 + Math.cos(swing) * 0.22, 0.5, front + 0.14 + Math.sin(swing) * 0.22], [0.45, 0.96, 0.05], '#2f8f8a', 0.03, [0, -swing, 0]));
  const put = (shape) => shape.scale(HOUSE.big, HOUSE.big, HOUSE.big).translate(...HOUSE.at);
  return still(inked.map(put), plain.map(put));
}

export function thicket() {
  reseed(70411);
  const g = new Group();
  const land = createLand({
    far: 'deep',
    path: [[-0.4, 4], [0.15, 1.6], [-0.3, -1], [0.35, -3.2], [0, -4.8], [-0.25, -5.6]],
    wide: 0.6,
    boughs: [[-5.2, 4.1, -1.8, 1.2], [5.4, 4, -1.6, 1.2, true], [-1.5, 4.9, -3.4, 1.2], [2.4, 4.8, -3, 1.1, true]],
    trees: [[-4.6, -1.8, 1.05, 'trunk'], [4.7, -2, 1.05, 'trunk2'], [-3.2, -4.4, 0.95, 'trunk2'], [3.4, -4.6, 0.95, 'trunk'], [-3.6, -9.2, 1.35, 'oak'], [0.6, -10, 1.5, 'oak'], [4.6, -9.2, 1.35, 'oak'], [-7, -5, 1, 'beech'], [7.4, -5.4, 1, 'trunk']],
    bushes: [[-2.8, -2.6, 1.1], [2.9, -2.8, 1.15], [-5.8, 0, 1], [5.9, 0.2, 1]],
    more: [[-2, -1.4, 1, 'fern'], [2.1, -1.2, 1.1, 'fern'], [-3.6, 0.2, 1, 'bells'], [3.7, 0, 1, 'toads'], [-6, 3, 1, 'verge'], [6.2, 3, 1, 'verge']],
    grass: 80,
    free: [[0, 1.4, 3, 1], [0.1, -5.6, 2.6, 1.6]],
    shade: [[0.3, -6.4, 4.4]],
  });
  // The sand of the path shows only when the way is open: it is kept apart, and drawn in from where she stands.
  const trail = /** @type {import('three').Mesh} */ (land.group.children.find((one) => one.renderOrder === -3));
  const way = new Group();
  way.add(trail);
  const halves = SCREEN.map((list) => land.clump(/** @type {any} */ (list)));
  g.add(land.group, way);
  g.add(house());
  // A limb behind each branch, for who sits there.
  const limbs = HIDING.map(([x, y, z], i) => {
    const side = [-1, 1, 1][i];
    if (i === 1) return [rope([[4.7, 3.3, -2.1], [2.7, y - 0.02, -1.3], [x - 0.35, y - 0.09, z - 0.1]], (k) => 0.14 - 0.08 * k, '#6b4a32', 20)];
    return [
      rod([x + side * 0.9, y - 0.09, z - 0.1], 0.085, 2.4, '#6b4a32', { axis: 'x', sides: 8 }),
      ball([x + side * 2, y - 0.08, z - 0.15], [0.3, 0.16, 0.2], '#4d8a3f'),
    ];
  }).flat();
  g.add(still(limbs));
  const owl = makeOwl();
  const squirrel = makeSquirrel();
  owl.object.scale.setScalar(1.2);
  squirrel.object.scale.setScalar(1.25);
  g.add(owl.object, squirrel.object);
  const made = BRANCHES.map(branch);
  const root = new Group();
  made.forEach(({ root: one }, i) => {
    const { at, dir } = BRANCHES[i];
    one.position.set(...at);
    one.rotation.z = dir;
    root.add(one);
  });
  const tree = bake(root);
  g.add(tree.object);
  const bones = made.map(({ pieces }) => pieces.map(tree.bone));
  const sun = beams();
  sun.set([[-1, -5.6, 1.6, 9], [1.4, -5.2, 1.4, 9]], 0);
  g.add(sun.mesh);

  /** How far each branch is pushed, 0 to 1, how fast it moves, and whether a finger or the story holds it. */
  const state = BRANCHES.map(() => ({ at: 0, speed: 0, to: 0, held: false, rustle: 0 }));
  let parted = false;
  /** How far the way has opened, 0 to 1. */
  let open = 0;
  const show = () => {
    const k = ease(open);
    halves.forEach((half, i) => half.position.set((i ? 2.5 : -2.5) * k, -0.5 * k, 0));
    way.visible = open > 0;
    trail.geometry.setDrawRange(0, Math.floor((trail.geometry.index.count / 6) * Math.min(1, open * 1.3)) * 6);
  };
  show();
  let light = 0;
  let time = 0;
  return {
    group: g,
    flowers: [],
    owl,
    squirrel,
    branches: {
      /** Where the middle of the leaves of a branch is, for a finger. */
      middle(i) {
        const { at, dir, long } = BRANCHES[i];
        return [at[0] + Math.cos(dir) * long * 0.68, at[1] + Math.sin(dir) * long * 0.68, at[2] + 0.2];
      },
      /** Where its leaves end up when it is pushed right aside. */
      aside(i) {
        const { at, dir, bend, long } = BRANCHES[i];
        let [x, y] = [at[0], at[1]];
        for (let k = 0; k < 3; k += 1) {
          const a = dir + bend * (k + 1);
          x += (Math.cos(a) * long) / 3;
          y += (Math.sin(a) * long) / 3;
        }
        return [x, y, at[2]];
      },
      /** Holds a branch this far aside; `null` lets it go, and it swishes back. */
      push(i, k) {
        state[i].held = k !== null;
        state[i].to = k === null ? 0 : clamp(k, 0, 1.15);
      },
      /** Something moves in the leaves. */
      rustle(i) {
        state[i].rustle = 0.7;
      },
      /** All three go aside and stay, and light falls in. */
      part() {
        parted = true;
      },
      /** Back as they were. */
      reset() {
        parted = false;
        [light, open] = [0, 0];
        show();
        for (const one of state) Object.assign(one, { at: 0, speed: 0, to: 0, held: false, rustle: 0 });
        owl.object.visible = false;
        squirrel.object.visible = false;
        squirrel.show();
      },
    },
    update(t, calm, dt = 0.016) {
      time += dt;
      land.update(t, calm);
      if (parted && open < 1) {
        open = calm ? 1 : Math.min(1, open + dt / OPENS);
        show();
      }
      if (owl.object.visible) owl.update(dt, calm);
      if (squirrel.object.visible) squirrel.update(dt, calm);
      light += ((parted ? 1 : 0) - light) * (1 - Math.exp(-dt * 1.6));
      sun.mesh.visible = light > 0.02;
      sun.mesh.material.uniforms.time.value = calm ? 0 : t;
      sun.mesh.scale.y = 1;
      for (let i = 0; i < state.length; i += 1) {
        const one = state[i];
        const to = parted ? 1.05 : one.to;
        if (one.held || parted) {
          one.speed = 0;
          one.at += (to - one.at) * (1 - Math.exp(-dt * (parted ? 3 : 16)));
        } else {
          // Let go, it is a bow: past its place and back, a few times.
          const steps = Math.ceil(dt / 0.008);
          for (let s = 0; s < steps; s += 1) {
            const d = dt / steps;
            one.speed += (-180 * one.at - (calm ? 24 : 6.5) * one.speed) * d;
            one.at += one.speed * d;
          }
        }
        one.rustle = Math.max(0, one.rustle - dt);
        const shiver = calm ? 0 : Math.sin(time * 26 + i) * 0.03 * one.rustle + Math.sin(time * 1.3 + i * 2) * 0.008;
        bones[i].forEach((bone, k) => {
          bone.rotation.z = BRANCHES[i].bend * one.at + shiver * (k + 1);
        });
      }
    },
  };
}
