/**
 * @file What flies and falls in this tale: leaves off the big tree, sparks where a pebble rings or a bird
 * sings, crumbs off the house of cake and drops of water. Each kind is one instanced picture.
 */

import { Color, DoubleSide, InstancedMesh, Matrix4, MeshBasicMaterial, OctahedronGeometry, Quaternion, Shape, ShapeGeometry, Vector3 } from 'three';

/** A leaf, pointed at both ends. */
function leafShape() {
  const s = new Shape();
  s.moveTo(-0.12, 0);
  s.quadraticCurveTo(-0.02, 0.085, 0.12, 0);
  s.quadraticCurveTo(-0.02, -0.085, -0.12, 0);
  return new ShapeGeometry(s, 5);
}

const AXIS = new Vector3(0.4, 0.8, 0.45).normalize();

/** A note of music: its head, its stem and its flag. */
function noteShape() {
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
function pool(scene, shape, { colours, n, spin = false, floor = false, upright = false }) {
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

/** @param {import('three').Object3D} scene */
export function createFx(scene) {
  const leaves = pool(scene, leafShape(), { colours: ['#d9822f', '#c4512f', '#e3ae3c', '#8fae3e', '#b86a2a'], n: 90, spin: true, floor: true });
  const sparks = pool(scene, new OctahedronGeometry(0.07), { colours: ['#fff3b0', '#ffffff', '#ffd24d'], n: 40, spin: true });
  const crumbs = pool(scene, new OctahedronGeometry(0.06), { colours: ['#c78a52', '#a8703f', '#fff6f2'], n: 40, spin: true, floor: true });
  const drops = pool(scene, new OctahedronGeometry(0.06), { colours: ['#d6f2ff', '#9fd8f2', '#ffffff'], n: 50 });
  const notes = pool(scene, noteShape(), { colours: ['#ffffff'], n: 24, upright: true });
  const all = [leaves, sparks, crumbs, drops, notes];
  const rand = (a, b) => a + Math.random() * (b - a);
  return {
    /** One leaf from about `at`, blown to `side`. @param {number[]} at @param {number} [side] */
    leaf(at, side = 0) {
      leaves.emit({ at: [at[0] + rand(-0.4, 0.4), at[1] + rand(-0.3, 0.3), at[2] + rand(-0.2, 0.3)], speed: [side * rand(0.6, 1.8), rand(-0.2, 0.6), rand(-0.1, 0.3)], size: rand(0.8, 1.3), long: rand(3, 4.4), gravity: 1.5, sway: 0.5 });
    },
    /** A ring of small lights. @param {number[]} at @param {number} [n] */
    spark(at, n = 6) {
      for (let i = 0; i < n; i += 1) {
        const a = (i / n) * Math.PI * 2;
        sparks.emit({ at, speed: [Math.cos(a) * 0.7, Math.sin(a) * 0.7, 0.1], size: rand(0.7, 1.2), long: 0.7 });
      }
    },
    /** Crumbs off a piece that breaks. @param {number[]} at @param {number} [n] */
    crumbs(at, n = 8) {
      for (let i = 0; i < n; i += 1) crumbs.emit({ at, speed: [rand(-0.9, 0.9), rand(0.2, 1.4), rand(0, 0.7)], size: rand(0.6, 1.3), long: rand(1.6, 2.6), gravity: 4.5 });
    },
    /** A note rises, out of a flower or out of a beak. @param {number[]} at @param {string} [colour] */
    note(at, colour = '#fff6cf') {
      notes.emit({ at, speed: [rand(-0.15, 0.15), rand(0.55, 0.75), 0.05], size: 1.5, long: 1.3, colour });
    },
    /** Drops of water thrown up. @param {number[]} at @param {number} [n] */
    splash(at, n = 6) {
      for (let i = 0; i < n; i += 1) drops.emit({ at, speed: [rand(-0.8, 0.8), rand(0.8, 1.9), rand(-0.4, 0.4)], size: rand(0.6, 1.2), long: rand(0.5, 0.9), gravity: 5 });
    },
    clear() {
      for (const one of all) one.clear();
    },
    /** @param {number} dt */
    update(dt) {
      for (const one of all) one.update(dt);
    },
  };
}
