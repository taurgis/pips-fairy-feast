/** @file Water as the rest of the picture is drawn: one colour, a darker edge and a spot of light. */

import { Group, LatheGeometry, Mesh, MeshBasicMaterial, Shape, ShapeGeometry, Vector2 } from 'three';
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

const flat = (colour, opacity = 1) => new MeshBasicMaterial({ color: colour, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 });

/**
 * Puddles on the floor, wider than they are deep. All of them in three draw calls, one for each colour.
 * @param {number[][]} list [x, z, r, seed] of each: where it lies, how large it is and its outline
 * @param {boolean} [pale] water on grass: one sees the ground through it, and its edge is light
 */
export function puddles(list, pale = false) {
  const edges = [];
  const fills = [];
  const lights = [];
  const flatShape = (shape, x, z, at) => new ShapeGeometry(shape)
    .rotateX(-Math.PI / 2)
    .translate(at[0], 0, at[1])
    .scale(1, 1, 0.6)
    .translate(x, 0, z);
  for (const [x, z, r, seed] of list) {
    edges.push(flatShape(outline(r + 0.035, seed), x, z, [0, 0]));
    fills.push(flatShape(outline(r, seed), x, z, [0, 0]));
    lights.push(flatShape(outline(r * 0.2, seed * 3), x, z, [-r * 0.35, -r * 0.25]));
  }
  const group = new Group();
  const layer = (shapes, colour, y, opacity) => {
    const mesh = new Mesh(mergeGeometries(shapes), flat(colour, opacity));
    mesh.position.y = y;
    group.add(mesh);
  };
  layer(edges, pale ? WATER.light : WATER.edge, 0.012, pale ? 0.4 : 1);
  layer(fills, WATER.fill, 0.018, pale ? 0.45 : 1);
  layer(lights, WATER.light, 0.024, pale ? 0.75 : 1);
  return group;
}

/** One puddle of radius `r` round [0, 0]. @param {number} r @param {number} [seed] @param {boolean} [pale] */
export function puddle(r, seed = 1, pale = false) {
  return puddles([[0, 0, r, seed]], pale);
}

/** A drop, round in front and pointed behind: it goes along +x. */
export function teardrop() {
  const shape = new LatheGeometry(
    [[0, -0.045], [0.034, -0.03], [0.042, 0.008], [0.016, 0.07], [0, 0.11]].map(([x, y]) => new Vector2(x, y)),
    7,
  );
  return shape.rotateZ(Math.PI / 2);
}
