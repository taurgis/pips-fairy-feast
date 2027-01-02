/** @file What the games are played with: tall flowers and their bees, three stones and a slipper. */

import { Group } from 'three';
import { bake } from '../../render/figures/bake.js';
import { ball, block, flat, loop, rod, rope, solid } from '../../render/figures/shapes.js';
import { unlined } from './cake-props.js';

/** How tall a flower to be picked stands. */
export const TALL = 1.25;
const PETALS = ['#ff7d92', '#b58be8', '#ffb347'];

/**
 * A flower with a bent stem and two leaves, large enough to take hold of. The stem stretches as it is pulled;
 * the head keeps its shape on top of it.
 */
function tallFlower(colour) {
  const root = new Group();
  const stem = new Group();
  stem.add(solid([
    rope([[0, 0, 0], [0.06, TALL * 0.35, 0.01], [-0.03, TALL * 0.7, 0], [0, TALL, 0]], () => 0.035, '#4f9a45', 20),
    ball([0.17, TALL * 0.34, 0.02], [0.19, 0.055, 0.08], '#5cab4f', null, [0, 0, 0.55]),
    ball([-0.17, TALL * 0.55, 0.02], [0.17, 0.05, 0.07], '#6bb957', null, [0, 0, -0.6]),
  ]));
  const head = new Group();
  head.position.y = TALL;
  head.add(solid([
    ...[0, 1, 2, 3, 4, 5].map((i) => {
      const a = (i / 6) * Math.PI * 2;
      return ball([Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0], [0.13, 0.13, 0.055], colour);
    }),
    ball([0, 0, 0.06], 0.11, '#ffd24d'),
  ], [flat([-0.03, 0.03, 0.17], [0.018, 0.02, 0.012], '#8a5a1f'), flat([0.04, -0.02, 0.17], [0.018, 0.02, 0.012], '#8a5a1f')]));
  root.add(stem);
  root.add(head);
  return { root, stem, head };
}

/** Three tall flowers as one picture. Each: `set(x, z, stretch, lean)` and `shown`. */
export function tallFlowers() {
  const group = new Group();
  const all = PETALS.map(tallFlower);
  for (const one of all) group.add(one.root);
  const tree = bake(group);
  const bones = all.map(({ root, stem, head }) => ({ root: tree.bone(root), stem: tree.bone(stem), head: tree.bone(head) }));
  tree.object.visible = false;
  return {
    object: tree.object,
    /** @param {number} i @param {number[]} at its foot @param {number} stretch 1 as it grows @param {number} lean to a side, radians */
    set(i, at, stretch, lean) {
      const { root, stem, head } = bones[i];
      root.position.set(at[0], at[1], at[2]);
      root.rotation.z = lean;
      stem.scale.set(1 / Math.sqrt(stretch), stretch, 1 / Math.sqrt(stretch));
      head.position.y = TALL * stretch;
    },
    /** Where the head of one is now. */
    head: (i) => {
      const { root, stem, head } = bones[i];
      return [root.position.x, root.position.y + head.position.y * root.scale.y * Math.cos(root.rotation.z), root.position.z + 0.1 + stem.position.z];
    },
    /** @param {number} i @param {boolean} on @param {number} [size] */
    show(i, on, size = 1) {
      bones[i].root.scale.setScalar(on ? size : 0.00001);
    },
  };
}

/** Two bees that go with what she picks. */
export function bees() {
  const group = new Group();
  const all = [0, 1].map(() => {
    const bee = new Group();
    bee.add(solid([ball([0, 0, 0], [0.085, 0.065, 0.065], '#ffc928'), ball([0.02, 0, 0], [0.025, 0.07, 0.07], '#4a3420'), ball([0.085, 0.01, 0], 0.038, '#4a3420')]));
    const wings = new Group();
    wings.add(solid([], [-1, 1].map((s) => ball([-0.01, 0.075, s * 0.03], [0.05, 0.065, 0.008], '#eef8ff', null, [s * 0.35, 0, 0.25]))));
    bee.add(wings);
    group.add(bee);
    return { bee, wings };
  });
  const tree = bake(group);
  const bones = all.map(({ bee, wings }) => ({ bee: tree.bone(bee), wings: tree.bone(wings) }));
  tree.object.visible = false;
  let t = 0;
  /** What they go round, or null when they are gone. */
  let about = null;
  return {
    object: tree.object,
    /** @param {(() => number[]) | null} to */
    round(to) {
      about = to;
      tree.object.visible = Boolean(to);
    },
    update(dt) {
      if (!about) return;
      t += dt;
      const [x, y, z] = about();
      bones.forEach(({ bee, wings }, i) => {
        const a = t * (3.1 + i * 0.7) + i * 3;
        const wob = Math.sin(t * 13 + i) * 0.03;
        bee.position.set(x + Math.cos(a) * (0.3 + i * 0.1), y + 0.12 * i + Math.sin(a * 1.7) * 0.12 + wob, z + Math.sin(a) * 0.2);
        // It flies head first.
        bee.rotation.y = Math.atan2(Math.cos(a), -Math.sin(a)) + Math.PI / 2;
        wings.scale.y = 0.35 + Math.abs(Math.sin(t * 40 + i)) * 0.65;
      });
    },
  };
}

/** How large each of the three stones is, the small one first. */
export const STONES = [0.17, 0.22, 0.28];

/** Three grey stones, each on its own bone, with its own flat face. */
export function stones() {
  const group = new Group();
  const all = STONES.map((r, i) => {
    const one = new Group();
    one.add(solid([
      ball([0, 0, 0], [r * 1.12, r * 0.82, r * 0.92], ['#a9aca8', '#98a0a8', '#b3aaa0'][i], (v) => {
        v.x += Math.sin(v.y * 19 + i) * r * 0.09;
        v.y += Math.sin(v.x * 17 + v.z * 9) * r * 0.08;
      }),
      ball([r * 0.45, r * 0.28, r * 0.55], [r * 0.3, r * 0.2, r * 0.2], '#c6c9c4'),
    ]));
    group.add(one);
    return one;
  });
  const tree = bake(group);
  tree.object.visible = false;
  return { object: tree.object, bones: all.map(tree.bone) };
}

/** Grandmother's slipper, which comes out from under the rug on Pip's nose. */
export function slipper() {
  const group = new Group();
  group.add(solid([
    ball([0, 0, 0], [0.13, 0.07, 0.2], '#d77a94'),
    ball([0, 0.045, 0.08], [0.12, 0.07, 0.11], '#e898ac'),
    loop([0, 0.05, -0.05], 0.085, 0.025, '#fff3df', { rot: [Math.PI / 2, 0, 0] }),
    ball([0, 0.11, 0.13], 0.04, '#fff3df'),
  ]));
  const { object } = bake(group);
  object.visible = false;
  return object;
}

/** The bread knife for the cake, its edge downwards along x. */
export function knife() {
  const group = new Group();
  group.add(solid([
    block([0.24, 0.0, 0], [0.5, 0.13, 0.025], '#d7dfe6', 0.02),
    rod([-0.13, 0.02, 0], 0.045, 0.24, '#a5683a', { axis: 'x' }),
    ball([-0.27, 0.02, 0], 0.052, '#8d5630'),
  ], [block([0.24, 0.045, 0.02], [0.4, 0.016, 0.006], '#ffffff', 0.004)]));
  const { object } = bake(group);
  object.visible = false;
  return unlined(object);
}

/** Her cape as it hangs over the bed post for the night: the hood with its point, the cream tie and the cape flaring below. */
export function hungHood() {
  const group = new Group();
  const red = '#e02d35';
  const fold = '#b91f29';
  const tie = '#fff1d6';
  group.add(
    solid([
      // The hood over the knob, its point drooping to one side, the dark lining showing under its edge.
      ball([0, 0.03, 0], [0.17, 0.17, 0.14], red, (v, u) => {
        const tip = Math.max(0, -u.x) ** 3;
        v.x *= 1 + 0.9 * tip;
        v.y -= 0.11 * tip;
      }),
      ball([0.02, -0.11, 0.07], [0.14, 0.05, 0.08], '#6f1119'),
      // The cape: narrow at the neck, wide at a flat hem with three points of cloth.
      ball([0, -0.36, 0.01], [0.24, 0.26, 0.075], red, (v, u) => {
        v.x *= 0.72 - 0.5 * u.y;
        if (u.y < -0.5) v.y = -0.13 - 0.035 * Math.abs(Math.sin(u.x * 5));
      }),
      ball([-0.08, -0.37, 0.075], [0.028, 0.14, 0.02], fold, null, [0, 0, -0.22]),
      ball([0.08, -0.37, 0.075], [0.028, 0.14, 0.02], fold, null, [0, 0, 0.22]),
      // Tied at the neck with a bow.
      ball([-0.055, -0.16, 0.13], [0.055, 0.032, 0.025], tie, null, [0, 0, -0.35]),
      ball([0.055, -0.16, 0.13], [0.055, 0.032, 0.025], tie, null, [0, 0, 0.35]),
      ball([0, -0.165, 0.14], 0.028, tie),
      ball([-0.03, -0.24, 0.12], [0.016, 0.07, 0.014], tie, null, [0, 0, -0.25]),
      ball([0.035, -0.24, 0.12], [0.016, 0.07, 0.014], tie, null, [0, 0, 0.25]),
    ]),
  );
  const { object } = bake(group);
  object.visible = false;
  return object;
}
