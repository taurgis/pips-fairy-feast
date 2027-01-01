/**
 * @file Small things that fly and fall, such as leaves, sparks and notes of music: each kind is one instanced
 * picture. The tales choose their own kinds.
 */

import { Color, DoubleSide, InstancedMesh, Matrix4, MeshBasicMaterial, Quaternion, Shape, ShapeGeometry, Vector3 } from 'three';

/** A leaf, pointed at both ends. */
export function leafShape() {
  const s = new Shape();
  s.moveTo(-0.12, 0);
  s.quadraticCurveTo(-0.02, 0.085, 0.12, 0);
  s.quadraticCurveTo(-0.02, -0.085, -0.12, 0);
  return new ShapeGeometry(s, 5);
}

const AXIS = new Vector3(0.4, 0.8, 0.45).normalize();

/** A note of music: its head, its stem and its flag. */
export function noteShape() {
  const head = new Shape();
  head.absellipse(-0.04, -0.09, 0.062, 0.045, 0, Math.PI * 2, false, 0.4);
  const stem = new Shape();
  stem.moveTo(0.002, -0.08);
  stem.lineTo(0.022, -0.08);
  stem.lineTo(0.022, 0.13);
  stem.quadraticCurveTo(0.11, 0.09, 0.09, 0.005);
  stem.quadraticCurveTo(0.085, 0.07, 0.002, 0.08);
  return new ShapeGeometry([head, stem], 8);
}
const FRONT = new Vector3(0, 0, 1);

/**
 * @param {import('three').Object3D} scene
 * @param {import('three').BufferGeometry} shape
 * @param {{ colours: string[], n: number, spin?: boolean, floor?: boolean, upright?: boolean }} kind `floor`: it lies still
 *   where it lands; `upright`: it stands to the looker and only sways
 */
export function pool(scene, shape, { colours, n, spin = false, floor = false, upright = false }) {
  const material = new MeshBasicMaterial({ color: '#ffffff', toneMapped: false, side: DoubleSide });
  const mesh = new InstancedMesh(shape, material, n);
  mesh.frustumCulled = false;
  mesh.visible = false;
  const tone = new Color();
  for (let i = 0; i < n; i += 1) mesh.setColorAt(i, tone.set(colours[i % colours.length]));
  scene.add(mesh);
  const all = Array.from({ length: n }, () => ({ at: new Vector3(), speed: new Vector3(), size: 0, t: 1, long: 1, gravity: 0, turn: 0, sway: 0 }));
  const none = new Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < n; i += 1) mesh.setMatrixAt(i, none);
  const matrix = new Matrix4();
  const quat = new Quaternion();
  const size = new Vector3();
  let next = 0;
  return {
    /** @param {{ at: number[], speed: number[], size?: number, long?: number, gravity?: number, sway?: number, colour?: string }} one */
    emit({ at, speed, size: s = 1, long = 1, gravity = 0, sway = 0, colour }) {
      if (colour) {
        mesh.setColorAt(next, tone.set(colour));
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
      const q = all[next];
      next = (next + 1) % n;
      q.at.set(at[0], at[1], at[2]);
      q.speed.set(speed[0], speed[1], speed[2]);
      Object.assign(q, { size: s, t: 0, long, gravity, sway, turn: next * 1.7 });
      mesh.visible = true;
    },
    clear() {
      for (const q of all) q.t = 1;
      for (let i = 0; i < n; i += 1) mesh.setMatrixAt(i, none);
      mesh.instanceMatrix.needsUpdate = true;
      mesh.visible = false;
    },
    /** @param {number} dt */
    update(dt) {
      if (!mesh.visible) return;
      let live = 0;
      all.forEach((q, i) => {
        if (q.t >= 1) {
          mesh.setMatrixAt(i, none);
          return;
        }
        live += 1;
        q.t = Math.min(1, q.t + dt / q.long);
        q.speed.y -= q.gravity * dt;
        // Air slows a light thing, and it swings from side to side as it falls.
        if (q.sway) {
          q.speed.multiplyScalar(1 - Math.min(1, dt * 1.6));
          q.at.x += Math.sin(q.t * q.long * 5 + q.turn) * q.sway * dt;
        }
        q.at.addScaledVector(q.speed, dt);
        const down = floor && q.at.y < 0.04;
        if (down) {
          q.at.y = 0.04;
          q.speed.set(0, 0, 0);
          q.sway = 0;
        }
        const age = q.t * q.long;
        if (down) quat.setFromAxisAngle(AXIS.clone().set(1, 0, 0), -Math.PI / 2);
        else if (upright) quat.setFromAxisAngle(FRONT, Math.sin(age * 5 + q.turn) * 0.3);
        else quat.setFromAxisAngle(AXIS, spin ? q.turn + age * 4 : q.turn * 0.2);
        // Small at first and at the end, so that nothing pops.
        const k = q.size * Math.min(1, q.t * 8, (1 - q.t) * 4);
        matrix.compose(q.at, quat, size.setScalar(k));
        mesh.setMatrixAt(i, matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (!live) mesh.visible = false;
    },
  };
}
