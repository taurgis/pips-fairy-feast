/**
 * @file A little cloud for steam, smoke and dust: a ball with bumps on it, pale above and shaded underneath.
 * The colour of the material tints it.
 */

import { BufferAttribute, Color, SphereGeometry, Vector3 } from 'three';

/** Where the bumps stick out. */
const BUMPS = [[1, 0.25, 0.2], [-0.95, 0.1, 0.35], [0.25, 1, 0], [-0.35, 0.55, -0.7], [0.45, -0.15, 0.9]].map((v) => new Vector3(...v).normalize());
const TOP = new Color('#ffffff');
const UNDER = new Color('#c2cdda');

/** @param {number} r */
export function cloudShape(r) {
  const shape = new SphereGeometry(1, 11, 8);
  const at = shape.getAttribute('position');
  const colour = new BufferAttribute(new Float32Array(at.count * 3), 3);
  const v = new Vector3();
  const tone = new Color();
  for (let i = 0; i < at.count; i += 1) {
    v.fromBufferAttribute(at, i).normalize();
    const out = Math.max(...BUMPS.map((b) => Math.max(0, v.dot(b)) ** 5));
    tone.copy(UNDER).lerp(TOP, Math.min(1, Math.max(0, v.y * 0.9 + 0.65)));
    colour.setXYZ(i, tone.r, tone.g, tone.b);
    v.multiplyScalar(r * (0.82 + out * 0.45));
    at.setXYZ(i, v.x, v.y * 0.85, v.z);
  }
  shape.setAttribute('color', colour);
  return shape;
}
