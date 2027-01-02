/** @file The sky of grandmother's window, by day and at evening, and what is seen through her front door. */

import { BufferAttribute, CircleGeometry, Color, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** The sky behind the window, from top to bottom: by day and on a warm evening. */
export const DAY = ['#8fd0ee', '#c5e9f2', '#eaf5dc'];
export const EVENING = ['#8f83c6', '#f29db4', '#ffd3a8'];

/** Paints a standing rectangle from top to bottom with these colours. @param {any} shape @param {string[]} stops */
export function wash(shape, stops) {
  const at = shape.getAttribute('position');
  const colour = shape.getAttribute('color');
  shape.computeBoundingBox();
  const { min, max } = shape.boundingBox;
  const tone = new Color();
  const next = new Color();
  for (let i = 0; i < at.count; i += 1) {
    const k = ((max.y - at.getY(i)) / (max.y - min.y)) * (stops.length - 1);
    const n = Math.min(stops.length - 2, Math.floor(k));
    tone.set(stops[n]).lerp(next.set(stops[n + 1]), k - n);
    colour.setXYZ(i, tone.r, tone.g, tone.b);
  }
  colour.needsUpdate = true;
}

/** What is seen through the front door: a piece of the wood, with the sky on top. */
export function outside() {
  const flat = (shape, colour, x, y, z) => {
    const c = new Color(colour);
    const count = shape.getAttribute('position').count;
    const all = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) all.set([c.r, c.g, c.b], i * 3);
    shape.setAttribute('color', new BufferAttribute(all, 3));
    return shape.translate(x, y, z);
  };
  const sky = flat(new PlaneGeometry(1.2, 2.82, 1, 6), '#ffffff', 0, 1.43, -3.09);
  wash(sky, ['#9fd3ee', '#cfe9f2', '#e9f6d8']);
  const parts = [sky];
  for (const [x, y, r, colour] of [[-0.38, 1.25, 0.24, '#5c9a58'], [0.34, 1.42, 0.27, '#5c9a58'], [-0.05, 1.05, 0.22, '#7fb86a'], [0.42, 0.98, 0.18, '#7fb86a']])
    parts.push(flat(new CircleGeometry(r, 20), colour, x, y, -3.088 + r * 0.004));
  for (const x of [-0.38, 0.34]) parts.push(flat(new PlaneGeometry(0.08, 0.6), '#8d5630', x, 0.85, -3.089));
  parts.push(flat(new PlaneGeometry(1.2, 0.82), '#7fb86a', 0, 0.43, -3.085));
  parts.push(flat(new PlaneGeometry(0.62, 0.68), '#e7c98f', 0, 0.36, -3.084));
  for (const [x, y, colour] of [[-0.45, 0.28, '#ffd24d'], [0.46, 0.52, '#ff7d92'], [-0.4, 0.66, '#ffffff']])
    parts.push(flat(new CircleGeometry(0.04, 8), colour, x, y, -3.083));
  const mesh = new Mesh(mergeGeometries(parts), new MeshBasicMaterial({ vertexColors: true }));
  mesh.renderOrder = -2;
  return mesh;
}
