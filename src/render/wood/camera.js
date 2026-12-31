/**
 * @file The camera of the wood: it looks down on it from the front, as far off as it takes for every point
 * that has to be seen to be on the picture.
 */

import { Vector3 } from 'three';

/**
 * @param {import('three').PerspectiveCamera} camera
 * @param {number[][]} points `[x, y, z]` that have to be in sight
 * @param {{ side: number, top: number, bottom: number }} margins of the half picture, 0 to 1
 * @param {number} pitch how steeply it looks down, in radians
 * @returns {{ x: number, z: number, far: number }} what to look at, on the ground, and from how far
 */
export function frameOf(camera, points, margins, pitch) {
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
