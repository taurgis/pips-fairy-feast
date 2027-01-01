/**
 * @file The camera of the wood: it looks down on it from the front, as far off as it takes for every point
 * that has to be seen to be on the picture.
 */

import { Vector3 } from 'three';

/**
 * The two views of a wood: the whole of it, and close to the start. The buttons above and the words below
 * must not cover a house, and each name needs room over its roof.
 * @param {import('three').PerspectiveCamera} camera
 * @param {{ width: number, height: number }} picture in CSS pixels
 * @param {import('./layout.js').Layout} layout
 * @param {Record<string, { tag: number[] }>} houses
 */
export function views(camera, { width, height }, layout, houses) {
  const points = [];
  for (const [id, [x, z]] of Object.entries(layout.houses)) {
    points.push([x, houses[id].tag[1], z + houses[id].tag[2]], [x - 1.25, 0.2, z + 0.8], [x + 1.25, 0.2, z + 0.8]);
  }
  for (const [x, z] of Object.values(layout.points)) points.push([x, 0.2, z + 0.4]);
  // In pixels from the edges.
  const edge = (pixels, size, most) => Math.min(most, (2 * pixels) / size);
  const overview = frameOf(camera, points, {
    side: edge(10, width, 0.1),
    top: edge(width < height ? 122 : Math.min(100, height * 0.18), height, 0.42),
    bottom: edge(16, height, 0.1),
  }, layout.pitch);
  const [x, z] = layout.points.start;
  const near = [[x, 1.3, z], [x, 0, z + 0.3]];
  for (const id of ['red', 'pigs']) {
    const [hx, hz] = layout.houses[id];
    near.push([hx, houses[id].tag[1] - 1, hz]);
  }
  // The wolf sits by for the start, whole: his back and tail reach further than his place.
  const [wx, wz] = layout.wolf;
  near.push([wx + 1.2, 0.8, wz]);
  const front = frameOf(camera, near, {
    side: edge(12, width, 0.1),
    top: edge(Math.min(175, height * 0.3), height, 0.6),
    bottom: edge(Math.min(160, height * 0.28), height, 0.6),
  }, layout.pitch);
  return { overview, front };
}

/**
 * @param {import('three').PerspectiveCamera} camera
 * @param {number[][]} points `[x, y, z]` that have to be in sight
 * @param {{ side: number, top: number, bottom: number }} margins of the half picture, 0 to 1
 * @param {number} pitch how steeply it looks down, in radians
 * @returns {{ x: number, z: number, far: number }} what to look at, on the ground, and from how far
 */
function frameOf(camera, points, margins, pitch) {
  const tanV = Math.tan((camera.fov * Math.PI) / 360);
  const tanH = tanV * camera.aspect;
  const forward = new Vector3(0, -Math.sin(pitch), -Math.cos(pitch));
  const up = new Vector3(0, Math.cos(pitch), -Math.sin(pitch));
  const p = new Vector3();
  const xs = points.map((point) => point[0]);
  const x = (Math.min(...xs) + Math.max(...xs)) / 2;
  /** How far off the camera has to be to look at `(x, 0, z)`. */
  const need = (z) => {
    let far = 0;
    for (const point of points) {
      p.set(point[0] - x, point[1], point[2] - z);
      const depth = p.dot(forward);
      const above = p.dot(up);
      far = Math.max(
        far,
        Math.abs(p.x) / (tanH * (1 - margins.side)) - depth,
        above / (tanV * (1 - margins.top)) - depth,
        -above / (tanV * (1 - margins.bottom)) - depth,
      );
    }
    return far;
  };
  // The distance has one lowest place as the middle goes back and forth.
  let low = -30;
  let high = 15;
  for (let i = 0; i < 40; i += 1) {
    const a = low + (high - low) / 3;
    const b = high - (high - low) / 3;
    if (need(a) < need(b)) high = b;
    else low = a;
  }
  const z = (low + high) / 2;
  return { x, z, far: need(z) };
}

/**
 * Puts the camera where it looks at `view`.
 * @param {import('three').PerspectiveCamera} camera
 * @param {{ x: number, z: number, far: number }} view
 * @param {number} pitch
 */
export function place(camera, view, pitch) {
  camera.position.set(view.x, Math.sin(pitch) * view.far, view.z + Math.cos(pitch) * view.far);
  camera.lookAt(view.x, 0, view.z);
  camera.updateMatrixWorld();
}

/** How far the camera may be from anything it has to draw, for its `far`. */
export const reach = (far) => far * 2 + 20;
