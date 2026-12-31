/** @file Red Riding Hood's cottage at the edge of the wood. */

import { Group, Mesh, MeshBasicMaterial, SphereGeometry } from 'three';
import { butterflies } from 'pips-engine/world/life/butterflies.js';
import { bake } from '../../../render/figures/bake.js';
import { ball, block, placed, rod } from '../../../render/figures/shapes.js';
import { createLand } from '../../../render/land/land.js';
import { flower, reseed, still } from './parts.js';

export function house() {
  reseed(5);
  const g = new Group();
  const land = createLand({
    path: [[-1.75, -2.2], [-1.55, -1.5], [-1.2, -0.9], [-0.7, -0.3], [0, 0.2], [0.9, 0.5], [1.9, 0.45], [2.9, 0.1], [3.8, -0.5], [4.6, -1.3], [5.3, -2.2], [5.9, -3.2], [6.4, -4.6]],
    wide: 0.55,
    // The edge of the wood on the right.
    trees: [[3.4, -5.4, 1.05, 'beech'], [5, -5.2, 1.15, 'oak'], [7.4, -5.8, 1.3, 'lime'], [2, -6.8, 1.1, 'fir'], [8.4, -4.2, 1.2, 'oak'], [-7.2, -4.6, 1.15, 'birch'], [-8.6, -3.4, 1.2, 'apple'], [0.4, -7.6, 1.1, 'beech'], [-1.2, -8.8, 1.1, 'fir2'], [-5.4, -7.6, 1.15, 'oak'], [10, -6.4, 1.2, 'fir']],
    bushes: [[-0.3, -3, 0.85, 'roses'], [3, -2.8, 1, 'bush'], [-4.7, -2.5, 0.8, 'roses'], [6.9, -2.2, 1]],
    more: [[4.2, 0.9, 1, 'rocks'], [-4.9, 0.2, 1, 'bells'], [2, -2.2, 1, 'bells'], [-4.6, 3.4, 1, 'verge'], [4.8, 3.4, 1, 'verge'], [-8, 3.2, 1, 'verge'], [8, 3.2, 1, 'verge']],
    free: [[-2.6, -3.4, 2.1, 1.6], [0.4, 1.2, 3.8, 1.2], [-4.7, -1.7, 1.4, 0.3]],
    shade: [[-2.4, -2.5, 5]],
  });
  g.add(land.group);
  // Cottage
  const h = [block([-2.6, 1.05, -3.6], [3.3, 2.2, 2.4], '#fff0d6', 0.12)];
  for (const x of [-4.2, -1.0]) h.push(block([x, 1.05, -2.42], [0.16, 2.2, 0.12], '#8f5f3c', 0.03));
  h.push(block([-2.6, 2.1, -2.42], [3.4, 0.16, 0.12], '#8f5f3c', 0.03));
  // Thatched roof: two thick slanting slabs and a ridge.
  h.push(
    block([-2.6, 2.75, -2.75], [4.1, 0.34, 1.75], '#d9a550', 0.15, [0.82, 0, 0]),
    block([-2.6, 2.75, -4.35], [4.1, 0.34, 1.75], '#c08c40', 0.15, [-0.82, 0, 0]),
    rod([-2.6, 3.36, -3.55], 0.17, 4.2, '#b67f38', { axis: 'x' }),
  );
  h.push(
    block([-3.7, 3.5, -3.7], [0.42, 1.2, 0.42], '#c96f56', 0.05),
    block([-3.7, 4.1, -3.7], [0.54, 0.14, 0.54], '#a9543f', 0.04),
  );
  // Door and window
  h.push(
    block([-1.75, 0.8, -2.38], [0.86, 1.6, 0.1], '#7a4e30', 0.08),
    block([-1.75, 0.79, -2.34], [0.7, 1.46, 0.1], '#2f8f8a', 0.08),
    ball([-1.52, 0.8, -2.26], 0.045, '#ffd24d'),
  );
  h.push(
    block([-3.3, 1.2, -2.38], [0.95, 0.85, 0.1], '#8f5f3c', 0.05),
    block([-3.3, 1.2, -2.34], [0.78, 0.68, 0.08], '#bfe8f2', 0.03),
    block([-3.3, 1.2, -2.29], [0.06, 0.7, 0.05], '#8f5f3c', 0.01),
    block([-3.3, 1.2, -2.29], [0.8, 0.06, 0.05], '#8f5f3c', 0.01),
    block([-3.3, 0.7, -2.22], [1.05, 0.2, 0.26], '#a96f42', 0.05),
  );
  for (let i = 0; i < 6; i++)
    h.push(ball([-3.72 + i * 0.17, 0.87 + (i % 2) * 0.05, -2.2], 0.085, ['#e5506b', '#ffd24d', '#ffffff'][i % 3]));
  // Fence
  for (let i = 0; i < 6; i++)
    h.push(block([-5.6 + i * 0.36, 0.34, -1.7 + i * 0.02], [0.13, 0.72, 0.07], '#fff6e6', 0.05));
  h.push(block([-4.7, 0.42, -1.72], [2.2, 0.09, 0.05], '#fff6e6', 0.02));
  g.add(still(h));
  const meadow = new Group();
  const stems = [
    ['#ff7d92', -2.9, 0.9],
    ['#ffffff', -2.4, 1.35],
    ['#b58be8', 2.6, 1.6],
    ['#ff7d92', 3.1, 1.3],
    ['#ffffff', 0.4, 2.1],
    ['#ffb347', -3.5, 1.3],
    ['#b58be8', -0.9, 1.9],
  ].map(([c, x, z]) => {
    const f = placed(flower(c, 1.05), x, 0, z);
    meadow.add(f);
    return f;
  });
  const tree = bake(meadow);
  g.add(tree.object);
  const flowers = stems.map(tree.bone);
  const smoke = [0, 1, 2].map((i) => {
    const m = new Mesh(
      new SphereGeometry(0.22, 12, 9),
      new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6, depthWrite: false }),
    );
    m.userData.o = i / 3;
    g.add(m);
    return m;
  });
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
      smoke.forEach((m) => {
        const k = calm ? m.userData.o : (t * 0.12 + m.userData.o) % 1;
        m.position.set(-3.7 + k * 0.7 + Math.sin(k * 6) * 0.1, 4.2 + k * 1.7, -3.7);
        m.scale.setScalar(0.5 + k * 1.5);
        m.material.opacity = 0.62 * (1 - k);
      });
      fly.update(t, calm);
      land.update(t, calm);
      flowers.forEach((f, i) => {
        f.rotation.z = calm ? 0 : Math.sin(t * 1.1 + i) * 0.05;
      });
    },
  };
}
