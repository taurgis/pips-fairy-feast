/**
 * @file The great water with no bridge: a wide river across the meadow, its banks of stones and reeds, and
 * light moving on it. What swims in it sinks in as deep as the water is.
 */

import { Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import { createLand } from '../../../render/land/land.js';
import { ball, flat, solid } from '../../../render/figures/shapes.js';
import { reseed, rnd } from '../../../render/scenery.js';

/** The near and the far edge of the water, and how high it stands. */
export const NEAR = 1.3;
export const FAR = -2.6;
export const LEVEL = 0.05;

export function water() {
  reseed(154);
  const g = new Group();
  const land = createLand({
    far: 'deep',
    trees: [[-5.6, -4.6, 1.2], [5.8, -4.4, 1.15, 'beech'], [-2.2, -6.2, 1.1, 'birch'], [2, -6.6, 1.2, 'lime'], [8, -3.6, 1, 'fir'], [-8.4, -3.8, 1.1, 'blue'], [0.2, -9, 1.1, 'fir']],
    bushes: [[-4.4, -3.4, 0.8], [4.2, -3.3, 0.85], [-6, 2.2, 0.8], [6.2, 2.1, 0.75]],
    more: [[-4.1, FAR - 0.1, 1, 'reeds'], [3.4, FAR - 0.1, 1.1, 'reeds'], [-4.6, NEAR + 0.15, 1, 'reeds'], [4.9, NEAR + 0.2, 0.9, 'reeds'], [3.2, 2.3, 1, 'daisy'], [-3, 2.6, 1, 'blues'], [0.6, -3.3, 1, 'pinks'], [-4.4, 3.8, 1, 'verge'], [4.8, 3.8, 1, 'verge']],
    free: [[0, (NEAR + FAR) / 2, 14, (NEAR - FAR) / 2 + 0.2]],
    // No blades stand in the water.
    mown: [[0, (NEAR + FAR) / 2, 14, (NEAR - FAR) / 2 + 0.12]],
  });
  g.add(land.group);
  const river = new Mesh(new PlaneGeometry(40, NEAR - FAR, 1, 1), new MeshBasicMaterial({ color: '#6fc3d9', toneMapped: false }));
  river.rotation.x = -Math.PI / 2;
  river.position.set(0, LEVEL, (NEAR + FAR) / 2);
  g.add(river);
  // Deeper in the middle, lighter along the edges.
  const deeper = new Mesh(new PlaneGeometry(40, (NEAR - FAR) * 0.55), new MeshBasicMaterial({ color: '#5bb2cd', toneMapped: false }));
  deeper.rotation.x = -Math.PI / 2;
  deeper.position.set(0, LEVEL + 0.002, (NEAR + FAR) / 2 - 0.1);
  g.add(deeper);
  const stones = [];
  for (const edge of [NEAR, FAR]) {
    for (let x = -12; x < 12; x += 0.42) {
      const r = rnd(0.12, 0.24);
      stones.push(ball([x + rnd(-0.1, 0.1), LEVEL, edge + rnd(-0.06, 0.06)], [r, r * 0.55, r * 0.7], ['#b9b4a6', '#a7a091', '#cbc6b6'][Math.floor(rnd(0, 2.99))], null, null, [8, 6]));
    }
  }
  g.add(solid(stones));
  const glints = Array.from({ length: 26 }, () => {
    const one = solid([], [flat([0, 0, 0], [rnd(0.16, 0.34), 0.004, 0.022], '#e6f8ff')]);
    one.position.set(rnd(-8, 8), LEVEL + 0.008, rnd(FAR + 0.35, NEAR - 0.25));
    g.add(one);
    return { one, x: one.position.x, phase: rnd(0, 6) };
  });
  return {
    group: g,
    land,
    reset() {
      land.light('day');
    },
    update(t, calm) {
      land.update(t, calm);
      for (const { one, x, phase } of glints) {
        // The water moves slowly past, and the light on it comes and goes.
        one.position.x = calm ? x : ((x + 8 + t * 0.22) % 16) - 8;
        one.scale.x = calm ? 1 : 0.6 + Math.abs(Math.sin(t * 0.9 + phase)) * 0.55;
      }
    },
  };
}
