/** @file Red Riding Hood's cottage at the edge of the wood, built as the houses of the wood are. */

import { Group, Mesh, MeshBasicMaterial } from 'three';
import { butterflies } from 'pips-engine/world/life/butterflies.js';
import { bake } from '../../../render/figures/bake.js';
import { ball, block, placed, solid } from '../../../render/figures/shapes.js';
import { createLand } from '../../../render/land/land.js';
import { cottage, flowerBox, frame } from '../../../render/wood/houses/parts.js';
import { ivy, thatch, timber } from '../../../render/wood/houses/roofs.js';
import { flower, reseed, still } from './parts.js';

/** Where the cottage stands, and how much larger than the ones in the wood it is. */
const AT = [-2.6, 0, -3.5];
const BIG = 1.45;
/** Puffs of smoke, each a few round clumps, as a painter would draw a cloud. */
const CLUMPS = [
  [0, 0, 1],
  [0.2, 0.06, 0.75],
  [-0.18, 0.05, 0.7],
  [0.04, 0.17, 0.8],
];

export function house() {
  reseed(5);
  const g = new Group();
  const land = createLand({
    path: [[-1.75, -2.2], [-1.55, -1.5], [-1.2, -0.9], [-0.7, -0.3], [0, 0.2], [0.9, 0.5], [1.9, 0.45], [2.9, 0.1], [3.8, -0.5], [4.6, -1.3], [5.3, -2.2], [5.9, -3.2], [6.4, -4.6]],
    wide: 0.55,
    // The edge of the wood on the right.
    trees: [[3.4, -5.4, 1.05, 'beech'], [5, -5.2, 1.15, 'oak'], [7.4, -5.8, 1.3, 'lime'], [2, -6.8, 1.1, 'fir'], [8.4, -4.2, 1.2, 'oak'], [-7.2, -4.6, 1.15, 'birch'], [-8.6, -3.4, 1.2, 'apple'], [0.4, -7.6, 1.1, 'beech'], [-1.2, -8.8, 1.1, 'fir2'], [-5.4, -7.6, 1.15, 'oak'], [10, -6.4, 1.2, 'fir']],
    bushes: [[-0.3, -3, 0.85, 'roses'], [3, -2.8, 1, 'bush'], [-4.9, -2.5, 0.8, 'roses'], [6.9, -2.2, 1]],
    more: [[4.2, 0.9, 1, 'rocks'], [-4.9, 0.2, 1, 'bells'], [2, -2.2, 1, 'bells'], [-4.6, 3.4, 1, 'verge'], [4.8, 3.4, 1, 'verge'], [-8, 3.2, 1, 'verge'], [8, 3.2, 1, 'verge']],
    free: [[-2.6, -3.4, 2.1, 1.6], [0.4, 1.2, 3.8, 1.2], [-4.7, -1.7, 1.4, 0.3]],
    shade: [[-2.4, -2.5, 5]],
  });
  g.add(land.group);
  const made = cottage({ w: 2.3, doorColour: '#2f8f8a', beam: '#8f5f3c' });
  const { inked, plain, front } = made;
  const roof = thatch(2.75, 1.35, 1.5, ['#d2a65c', '#e0b872', '#b98842', '#edcf93']);
  inked.push(...roof.inked);
  plain.push(...roof.plain);
  inked.push(...timber([[-1.08, 0.75, 1.2, 0], [1.08, 0.75, 1.2, 0]], front, '#8f5f3c'));
  plain.push(...ivy([[-0.95, 0.1], [-0.93, 0.75], [-0.86, 1.14], [-0.46, 1.26], [-0.08, 1.16], [0.02, 0.86]], front + 0.07, { flowers: ['#ff8ea3', '#ffffff', '#f3566f'] }));
  const [x, y, w, h] = [2.3 * 0.24, 0.78, 0.5, 0.46];
  inked.push(
    frame(x, y, front, w, h),
    block([x, y, front + 0.06], [w, h, 0.02], '#bfe8f2', 0.02),
    ...[-1, 1].map((s) => block([x + s * w * 0.43, y, front + 0.075], [w * 0.14, h, 0.03], '#e8687c', 0.02)),
    ...flowerBox(x, y - h / 2 - 0.1, front),
  );
  plain.push(block([x, y, front + 0.085], [0.028, h, 0.012], '#8f5f3c'), block([x, y - 0.02, front + 0.085], [w, 0.028, 0.012], '#8f5f3c'));
  const place = (shape) => shape.scale(BIG, BIG, BIG).translate(...AT);
  g.add(still(inked.map(place), plain.map(place)));
  const fence = [];
  for (let i = 0; i < 6; i++) fence.push(block([-5.8 + i * 0.36, 0.34, -1.7 + i * 0.02], [0.13, 0.72, 0.07], '#fff6e6', 0.05));
  fence.push(block([-4.9, 0.42, -1.72], [2.2, 0.09, 0.05], '#fff6e6', 0.02));
  g.add(still(fence));
  const meadow = new Group();
  const stems = [
    ['#ff7d92', -2.9, 0.9],
    ['#ffffff', -2.4, 1.35],
    ['#b58be8', 2.6, 1.6],
    ['#ff7d92', 3.1, 1.3],
    ['#ffffff', 0.4, 2.1],
    ['#ffb347', -3.5, 1.3],
    ['#b58be8', -0.9, 1.9],
  ].map(([c, fx, fz]) => {
    const f = placed(flower(c, 1.05), fx, 0, fz);
    meadow.add(f);
    return f;
  });
  const smoke = new Group();
  const cloud = new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7, depthWrite: false });
  const chimney = made.chimney.map((v, i) => v * BIG + AT[i]);
  const puffs = [0, 1, 2].map((i) => {
    const puff = solid([], CLUMPS.map(([cx, cy, r]) => ball([cx, cy, 0], 0.16 * r, '#ffffff')));
    puff.traverse((o) => {
      if (o instanceof Mesh) o.material = cloud;
    });
    puff.userData.o = i / 3;
    smoke.add(puff);
    return puff;
  });
  g.add(smoke);
  const tree = bake(meadow);
  g.add(tree.object);
  const flowers = stems.map(tree.bone);
  const fly = butterflies({
    spots: [
      [-3.2, 0.5],
      [-2.6, -0.5],
      [2.9, -0.4],
      [3.4, 0.9],
      [2.3, -0.9],
      [3.8, -0.2],
    ],
    kinds: [0, 1, 2],
    size: 0.62,
    seed: 4,
  });
  fly.object.position.z = 0.6;
  g.add(fly.object);
  return {
    group: g,
    flowers,
    update(t, calm) {
      puffs.forEach((m) => {
        const k = calm ? m.userData.o + 0.15 : (t * 0.1 + m.userData.o) % 1;
        m.position.set(chimney[0] + k * 0.7 + Math.sin(k * 6) * 0.1, chimney[1] + k * 1.6, chimney[2]);
        m.scale.setScalar(Math.max(0.001, Math.sin(Math.min(1, 0.15 + k * 0.85) * Math.PI) * (0.6 + k)));
      });
      fly.update(t, calm);
      land.update(t, calm);
      flowers.forEach((f, i) => {
        if (!f.userData.gone) f.rotation.z = calm ? 0 : Math.sin(t * 1.1 + i) * 0.05;
      });
    },
  };
}
