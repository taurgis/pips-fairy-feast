/** @file The wood, with the path off which the flowers grow. */

import { AdditiveBlending, DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import { butterflies } from 'pips-engine/world/life/butterflies.js';
import { bake } from '../../../render/figures/bake.js';
import { ball, placed, rod } from '../../../render/figures/shapes.js';
import { backdrop, distance, farTrunk, ground, flower, path, reseed, ridge, rnd, still, tuft } from './parts.js';

export function wood() {
  // Where the cottage left off, as in the approved trial.
  reseed(974237040);
  const g = new Group();
  g.add(backdrop(60, 26, ['#7fc6a0', '#a8dcae', '#dff2bf', '#f3f7cd'], -16, -3));
  const trunks = [];
  for (let i = 0; i < 26; i++) {
    const x = -15 + i * 1.2 + rnd(-0.4, 0.4);
    trunks.push([x, rnd(0.18, 0.4)]);
  }
  g.add(
    distance((far) => {
      trunks.forEach(([x, width], i) => farTrunk(far, x, width, i % 2 ? -14 : -11, i % 2 ? '#a9d3a4' : '#86bd8d'));
      const hills = (x) => 0.7 + Math.abs(Math.sin(x * 1.3)) * 0.45 + Math.sin(x * 0.4) * 0.3;
      ridge(far, 60, -10, hills, '#6fae74', '#7cbc7c');
    }),
  );
  const things = [ground('#66ab50')];
  const plain = path(
    [
      [-7, 0.9],
      [-6.1, 0.9],
      [-5.2, 0.85],
      [-4.3, 0.75],
      [-3.4, 0.65],
      [-2.5, 0.6],
      [-1.6, 0.6],
      [-0.7, 0.65],
      [0.2, 0.7],
      [1.1, 0.65],
      [2, 0.5],
      [2.9, 0.2],
      [3.7, -0.3],
      [4.4, -1],
      [4.9, -1.8],
      [5.3, -2.7],
      [5.6, -3.7],
    ],
    0.62,
    '#e3cb95',
  );
  const h = [];
  const oak = (x, z, s, leaf = true) => {
    h.push(rod([x, 3 * s, z], 0.5 * s, 6 * s, '#8b5e3e', { top: 0.36 * s }));
    for (const a of [0.3, 1.5, 2.7, 4.2, 5.4])
      h.push(
        ball(
          [x + Math.cos(a) * 0.48 * s, 0.1, z + Math.sin(a) * 0.45 * s],
          [0.34 * s, 0.2 * s, 0.24 * s],
          '#7d5336',
          null,
          [0, -a, 0],
        ),
      );
    if (leaf)
      for (const [dx, dy, r] of [
        [-1.3, 5.2, 1.35],
        [1.2, 5.4, 1.4],
        [0, 6.3, 1.7],
        [-0.4, 4.7, 0.9],
      ])
        h.push(
          ball([x + dx * s, dy * s, z + 0.2], [r * s, r * 0.85 * s, r * 0.8 * s], dx < 0 ? '#4d9c50' : '#5aad55'),
        );
  };
  oak(2.35, -1.7, 0.92);
  oak(-3.9, -2.6, 0.95);
  oak(-6.6, -1.2, 1.05);
  oak(6.6, -1.6, 1.05);
  oak(-0.9, -4.8, 0.85);
  oak(4.6, -4.6, 0.9);
  for (const [x, z, s] of [
    [-2.6, -3.3, 0.55],
    [0.7, -3.7, 0.6],
    [-5.3, -1.9, 0.5],
    [4.4, -2.7, 0.45],
    [7.4, 0, 0.6],
  ])
    h.push(
      ball([x, s * 0.6, z], [s * 1.3, s, s], '#418d49'),
      ball([x + s, s * 0.45, z + 0.1], [s * 0.95, s * 0.75, s * 0.8], '#55a452'),
    );
  for (const [x, z, s] of [
    [-3.15, -1.75, 1],
    [-2.9, -1.6, 0.65],
    [5.35, 0.9, 0.9],
  ])
    h.push(
      rod([x, 0.14 * s, z], 0.07 * s, 0.3 * s, '#fff3df'),
      ball([x, 0.3 * s, z], [0.2 * s, 0.14 * s, 0.2 * s], '#d8403a', (v, u) => {
        if (u.y < 0) v.y *= 0.25;
      }),
    );
  for (const [x, y, z] of [
    [-3.2, 0.39, -1.6],
    [-3.05, 0.41, -1.66],
    [-3.12, 0.44, -1.74],
  ])
    plain.push(ball([x, y, z], 0.026, '#ffffff'));
  for (let i = 0; i < 46; i++) {
    const x = rnd(-6.5, 7);
    const z = rnd(-2, 3.4);
    if (Math.abs(z - 0.6) > 0.8) h.push(...tuft(x, z, '#4c9a45'));
  }
  g.add(still([...things, ...h], plain));
  const colours = ['#ff7d92', '#ffffff', '#b58be8', '#ffb347', '#ff7d92', '#ffffff', '#b58be8'];
  const meadow = new Group();
  const stems = [
    [-3.1, 1.75],
    [-2.35, 2.05],
    [-1.55, 1.8],
    [-0.75, 2.1],
    [0.55, 2.05],
    [1.4, 1.85],
    [2.2, 1.6],
  ].map(([x, z], i) => {
    const f = placed(flower(colours[i], 1.25), x, 0, z);
    meadow.add(f);
    return f;
  });
  const tree = bake(meadow);
  g.add(tree.object);
  const flowers = stems.map(tree.bone);
  // Sunbeams
  const beams = [-4.6, -1.7, 1, 4.2].map((x, i) => {
    const m = new Mesh(
      new PlaneGeometry(0.9 + i * 0.12, 9),
      new MeshBasicMaterial({
        color: '#fff3b0',
        transparent: true,
        opacity: 0.1,
        blending: AdditiveBlending,
        depthWrite: false,
        side: DoubleSide,
      }),
    );
    m.position.set(x, 3.6, -1.2 - i * 0.4);
    m.rotation.z = -0.42;
    g.add(m);
    return m;
  });
  const fly = butterflies({
    spots: [
      [-3.3, -0.5],
      [-0.2, -1],
      [0.5, -0.8],
      [3.8, -0.4],
    ],
    kinds: [0, 2],
    size: 0.62,
    seed: 9,
  });
  fly.object.position.z = 1.4;
  g.add(fly.object);
  return {
    group: g,
    flowers,
    update(t, calm) {
      beams.forEach((b, i) => {
        b.material.opacity = 0.1 + (calm ? 0 : Math.sin(t * 0.5 + i * 2) * 0.035);
      });
      fly.update(t, calm);
      flowers.forEach((f, i) => {
        if (!f.userData.gone) f.rotation.z = calm ? 0 : Math.sin(t * 1.1 + i) * 0.05;
      });
    },
  };
}
