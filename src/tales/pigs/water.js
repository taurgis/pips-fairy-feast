/** @file Water as the rest of the picture is drawn: one colour, a darker edge and a spot of light. */

import { BufferAttribute, Color, LatheGeometry, Mesh, MeshBasicMaterial, Shape, ShapeGeometry, Vector2 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const WATER = Object.freeze({ fill: '#7ec8ea', edge: '#2f6d93', light: '#e6f7ff' });

/** The outline of a puddle: round with a few bays. */
function outline(r, seed) {
  const shape = new Shape();
  for (let i = 0; i <= 40; i += 1) {
    const a = (i / 40) * Math.PI * 2;
    const k = r * (1 + 0.16 * Math.sin(a * 3 + seed) + 0.09 * Math.sin(a * 5 + seed * 2));
    shape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k);
  }
  return shape;
}

const flat = new MeshBasicMaterial({ vertexColors: true, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1 });

/** A puddle of radius `r` round [0, 0] on the floor, wider than it is deep. */
export function puddle(r, seed = 1) {
  const layer = (shape, colour, y, x = 0, z = 0) => {
    const { r: red, g, b } = new Color(colour);
    const geometry = new ShapeGeometry(shape).rotateX(-Math.PI / 2).translate(x, y, z);
    geometry.setAttribute('color', new BufferAttribute(new Float32Array(Array.from({ length: geometry.attributes.position.count }, () => [red, g, b]).flat()), 3));
    return geometry;
  };
  // One picture: a room full of puddles is not dearer than its furniture.
  const mesh = new Mesh(mergeGeometries([
    layer(outline(r + 0.035, seed), WATER.edge, 0.012),
    layer(outline(r, seed), WATER.fill, 0.018),
    layer(outline(r * 0.2, seed * 3), WATER.light, 0.024, -r * 0.35, -r * 0.25),
  ]), flat);
  mesh.scale.z = 0.6;
  return mesh;
}

/** A drop, round in front and pointed behind: it goes along +x. */
export function teardrop() {
  const shape = new LatheGeometry(
    [[0, -0.045], [0.034, -0.03], [0.042, 0.008], [0.016, 0.07], [0, 0.11]].map(([x, y]) => new Vector2(x, y)),
    7,
  );
  return shape.rotateZ(Math.PI / 2);
}
