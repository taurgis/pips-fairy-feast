/** @file The sky, the hills and the meadow that the places out of doors share, and the trees round them. */

import { Group } from 'three';
import { butterflies } from 'pips-engine/world/life/butterflies.js';
import { ball, rod } from '../../../render/figures/shapes.js';
import { backdrop, distance, ground, ridge, rnd, tuft } from './parts.js';

/** Trees and bushes stand at the back: rounder than this is not seen, and it costs much of a page. */
const CROWN = [14, 10];
const leaves = (c, r, colour) => ball(c, r, colour, null, null, CROWN);

/** A round tree: a trunk and three crowns. */
export function tree(x, z, s = 1) {
  return [
    rod([x, 0.7 * s, z], 0.17 * s, 1.5 * s, '#8a5c3b', { top: 0.12 * s }),
    leaves([x - 0.5 * s, 1.75 * s, z], [0.75 * s, 0.68 * s, 0.68 * s], '#4c9c55'),
    leaves([x + 0.5 * s, 1.85 * s, z - 0.05], [0.78 * s, 0.7 * s, 0.68 * s], '#57a858'),
    leaves([x, 2.4 * s, z + 0.1], [0.85 * s, 0.78 * s, 0.74 * s], '#66b660'),
  ];
}

/** A low bush with a few berries or flowers. */
export function bush(x, z, s = 0.5) {
  return [
    leaves([x, s * 0.55, z], [s * 1.3, s * 0.95, s], '#478f4c'),
    leaves([x + s, s * 0.42, z + 0.1], [s * 0.95, s * 0.72, s * 0.8], '#55a452'),
  ];
}

/** The far side of a meadow by day, or in the evening with a wetter sky. @returns {Group} */
export function sky() {
  const g = new Group();
  g.add(backdrop(60, 26, ['#7ec3ea', '#aedcf0', '#def2ea', '#f7f2d6'], -16, -3));
  g.add(
    distance((far) => {
      ridge(far, 60, -14, (x) => 2 + Math.sin(x * 0.33 + 1) * 0.7 + Math.sin(x * 0.9) * 0.2, '#bddfc2', '#a8d4b4');
      ridge(far, 60, -12, (x) => 1.1 + Math.sin(x * 0.5 + 4) * 0.5 + Math.abs(Math.sin(x * 1.7)) * 0.3, '#93cb93', '#7fbc82');
    }),
  );
  return g;
}

/**
 * The meadow with its tufts, keeping the strip round `clear` free. The tufts come back apart: an ink line round
 * grass is not seen, and it costs.
 */
export function meadow(things, clear = 0.9) {
  things.push(ground('#88c659'));
  const grass = [];
  for (let i = 0; i < 40; i += 1) {
    const x = rnd(-7, 7);
    const z = rnd(-2.6, 3.4);
    if (Math.abs(z - 0.6) > clear) grass.push(...tuft(x, z, '#5ba845'));
  }
  return grass;
}

export function flutterers() {
  const fly = butterflies({ spots: [[-3.2, -1], [3.4, -1.2], [2.8, -0.6]], kinds: [0, 2], size: 0.55, seed: 4 });
  fly.object.position.z = 0.8;
  return fly;
}
