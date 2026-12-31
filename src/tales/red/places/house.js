/** @file Red Riding Hood's cottage at the edge of the wood. */

import { Group, Mesh, MeshBasicMaterial, SphereGeometry } from 'three';
import { butterflies } from 'pips-engine/world/life/butterflies.js';
import { bake } from '../../../render/figures/bake.js';
import { ball, block, placed, rod } from '../../../render/figures/shapes.js';
import { backdrop, distance, flower, ground, path, reseed, ridge, rnd, still, tuft } from './parts.js';

export function house() {
  reseed(5);
  const g = new Group();
  g.add(backdrop(60, 26, ['#79c4ea', '#a9dcf0', '#dff3ea', '#f6f3d6'], -16, -3));
  g.add(
    distance((far) => {
      ridge(far, 60, -14, (x) => 2.1 + Math.sin(x * 0.35) * 0.7 + Math.sin(x * 0.9) * 0.2, '#b9dfc4', '#a3d2b4');
      const near = (x) => 1.2 + Math.sin(x * 0.45 + 2) * 0.55 + Math.abs(Math.sin(x * 1.9)) * 0.35;
      ridge(far, 60, -12, near, '#8fca92', '#7cbb80');
    }),
  );
  const things = [ground('#86c65a')];
  const plain = path(
    [
      [-1.75, -2.1],
      [-1.55, -1.5],
      [-1.2, -0.9],
      [-0.7, -0.3],
      [0, 0.2],
      [0.9, 0.5],
      [1.9, 0.45],
      [2.9, 0.1],
      [3.8, -0.5],
      [4.6, -1.3],
      [5.3, -2.2],
      [5.9, -3.2],
      [6.4, -4.3],
    ],
    0.62,
    '#ecd4a0',
  );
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
  // The edge of the wood on the right
  for (const [x, z, s] of [
    [3.4, -5.4, 1.15],
    [5, -4.9, 1.3],
    [6.8, -5.6, 1.6],
    [2.1, -6.8, 1.1],
    [8.2, -4.2, 1.5],
    [-7.2, -4.6, 1.3],
    [-8.6, -3.4, 1.4],
    [0.4, -7.6, 1.2],
  ]) {
    h.push(
      rod([x, 0.6 * s, z], 0.17 * s, 1.4 * s, '#8a5c3b', { top: 0.12 * s }),
      ball([x - 0.5 * s, 1.75 * s, z], [0.75 * s, 0.7 * s, 0.7 * s], '#4c9c55'),
      ball([x + 0.5 * s, 1.85 * s, z - 0.05], [0.78 * s, 0.72 * s, 0.7 * s], '#57a858'),
      ball([x, 2.4 * s, z + 0.1], [0.85 * s, 0.8 * s, 0.75 * s], '#66b660'),
    );
  }
  for (const [x, z, s] of [
    [-4.5, -2.3, 0.45],
    [-0.5, -2.9, 0.42],
    [3, -2.6, 0.5],
  ])
    h.push(
      ball([x, s * 0.6, z], [s * 1.2, s, s], '#58a855'),
      ball([x + s, s * 0.45, z + 0.1], [s * 0.9, s * 0.75, s * 0.8], '#6abb5c'),
    );
  for (let i = 0; i < 34; i++) {
    const x = rnd(-6, 7);
    const z = rnd(-1.6, 3.2);
    if (Math.abs(z - 0.2) > 0.9 || x < -2.2) h.push(...tuft(x, z));
  }
  g.add(still([...things, ...h], plain));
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
      flowers.forEach((f, i) => {
        f.rotation.z = calm ? 0 : Math.sin(t * 1.1 + i) * 0.05;
      });
    },
  };
}
