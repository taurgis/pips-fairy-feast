/**
 * @file Where the cock looks, a soft strip of light: narrow at his eyes, wider and fainter further on, without
 * an edge. It reaches the owl and the moon and lights them. Pointed at the child, there is nothing to draw.
 */

import { AdditiveBlending, BufferAttribute, BufferGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, Vector3 } from 'three';
import { clamp } from '../../../render/stage/kit.js';
import { glow } from '../things.js';

const STEPS = 12;
const WARM = [1, 0.84, 0.42];
/** How far it goes when there is nothing there. */
const FAR = 3.6;

/** A strip of three lines of points, bright in the middle and dark at both sides and at both ends. */
function strip() {
  const geometry = new BufferGeometry();
  const points = new BufferAttribute(new Float32Array((STEPS + 1) * 9), 3);
  const colours = new Float32Array((STEPS + 1) * 9);
  const index = [];
  for (let i = 0; i <= STEPS; i += 1) {
    const k = i / STEPS;
    const light = Math.min(1, k * 7) * (1 - k) ** 0.6;
    for (let c = 0; c < 3; c += 1) colours[i * 9 + 3 + c] = WARM[c] * light;
    if (i === STEPS) continue;
    const a = i * 3;
    for (const side of [0, 1]) index.push(a + side, a + side + 1, a + side + 3, a + side + 1, a + side + 4, a + side + 3);
  }
  geometry.setAttribute('position', points);
  geometry.setAttribute('color', new BufferAttribute(colours, 3));
  geometry.setIndex(index);
  // It is light, not a thing: the leaves of their tree do not cut it off.
  const material = new MeshBasicMaterial({ vertexColors: true, transparent: true, depthTest: false, depthWrite: false, side: DoubleSide, blending: AdditiveBlending });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 5;
  return { mesh, points, material };
}

/** @param {number[][]} lit what lights up when he looks at it: `[x, y, z, size, strength]` */
export function lookBeam(lit) {
  const { mesh, points, material } = strip();
  const group = new Group();
  const glows = lit.map(([x, y, z, size]) => {
    const disc = glow([WARM[0], WARM[1], WARM[2]], 0);
    disc.position.set(x, y, z + 0.2);
    disc.scale.setScalar(size);
    return disc;
  });
  group.add(mesh, ...glows);
  const from = new Vector3();
  const end = new Vector3();
  const to = new Vector3();
  const along = new Vector3();
  const side = new Vector3();
  const view = new Vector3();
  const at = new Vector3();

  return {
    object: group,
    /**
     * @param {number[]} eyes where it begins @param {number} angle the way he looks
     * @param {number[]} near how near he looks to each of `stops`, 0 to 1
     * @param {number[][]} stops what can be looked at @param {number} much 0 to 1
     * @param {Vector3} camera
     */
    point(eyes, angle, near, stops, much, camera) {
      from.fromArray(eyes);
      end.set(from.x + Math.sin(angle) * FAR, from.y - 0.25, from.z + Math.cos(angle) * FAR);
      // As he comes round to one of them, the end of the light goes to it.
      near.forEach((k, i) => end.lerp(to.fromArray(stops[i]), k));
      // Towards the child the light would be seen end on: a pale round spot that says nothing.
      const shown = much * clamp((0.85 - Math.cos(angle)) / 0.5, 0, 1);
      along.subVectors(end, from);
      view.subVectors(camera, from);
      side.crossVectors(along, view).normalize();
      for (let i = 0; i <= STEPS; i += 1) {
        const k = i / STEPS;
        const wide = 0.03 + k * 0.5;
        for (let c = 0; c < 3; c += 1) {
          at.copy(from).addScaledVector(along, k).addScaledVector(side, (c - 1) * wide);
          points.setXYZ(i * 3 + c, at.x, at.y, at.z);
        }
      }
      points.needsUpdate = true;
      material.opacity = shown * 0.6;
      mesh.visible = shown > 0.01;
      glows.forEach((disc, i) => {
        const k = shown * (near[i] ?? 0);
        /** @type {any} */ (disc.material).opacity = k * (lit[i][4] ?? 0.5);
        disc.visible = k > 0.01;
      });
    },
  };
}
