/**
 * @file What rises and flies in this tale: steam from the porridge, stars when something goes well, dust and
 * splinters. Each kind is one instanced picture.
 */

import { BoxGeometry, InstancedMesh, MeshBasicMaterial, Object3D } from 'three';
import { cloudShape } from '../../render/cloud.js';
import { starShape } from '../../render/stage/particles.js';

/**
 * @param {import('three').Object3D} scene @param {import('three').BufferGeometry} shape
 * @param {{ colour: string, n: number, opacity?: number, spin?: boolean, turn?: boolean, swell?: boolean }} kind
 */
function pool(scene, shape, { colour, n, opacity = 1, spin = false, turn = false, swell = false }) {
  const material = new MeshBasicMaterial({ color: colour, vertexColors: Boolean(shape.getAttribute('color')), toneMapped: false, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 });
  const mesh = new InstancedMesh(shape, material, n);
  mesh.frustumCulled = false;
  mesh.count = 0;
  mesh.visible = false;
  scene.add(mesh);
  const at = new Object3D();
  const all = Array.from({ length: n }, () => ({ t: 1, long: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, size: 1 }));
  let next = 0;
  return {
    /** @param {number[]} from @param {number[]} speed */
    emit(from, speed, size = 1, long = 1, gravity = 0) {
      Object.assign(all[next++ % n], { t: 0, x: from[0], y: from[1], z: from[2], vx: speed[0], vy: speed[1], vz: speed[2], size, long, g: gravity });
    },
    clear() {
      for (const q of all) q.t = 1;
      mesh.count = 0;
      mesh.visible = false;
    },
    /** @param {number} dt */
    update(dt) {
      let live = 0;
      for (const q of all) {
        if (q.t >= 1) continue;
        q.t = Math.min(1, q.t + dt / q.long);
        q.vy -= q.g * dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.z += q.vz * dt;
        at.position.set(q.x, Math.max(0.02, q.y), q.z);
        // It comes, swells if it is a puff, and goes.
        const k = Math.sin(Math.PI * Math.min(1, 0.12 + q.t * 0.88));
        at.scale.setScalar(q.size * (swell ? 0.5 + q.t * 0.8 : 1) * k);
        if (spin) at.rotation.set(q.t * 5 + live, q.t * 7, 0);
        // A flat one turns with its face to us, or it would vanish edge on.
        if (turn) at.rotation.set(0, 0, q.t * 4 + live);
        at.updateMatrix();
        mesh.setMatrixAt(live, at.matrix);
        live += 1;
      }
      mesh.count = live;
      mesh.visible = live > 0;
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

/** @param {import('three').Object3D} scene */
export function createFx(scene) {
  const steam = pool(scene, cloudShape(1), { colour: '#ffffff', n: 48, opacity: 0.42, swell: true });
  const dust = pool(scene, cloudShape(1), { colour: '#fff1d8', n: 30, opacity: 0.85, swell: true });
  const stars = pool(scene, starShape(1), { colour: '#ffd24d', n: 40, turn: true });
  const chips = pool(scene, new BoxGeometry(1, 0.35, 0.3), { colour: '#c78a52', n: 16, spin: true });
  const all = [steam, dust, stars, chips];
  const rnd = (a, b) => a + Math.random() * (b - a);
  return {
    /** One wisp of steam from `at`; `big` for steam from somebody's ears. */
    steam(at, big = 1, way = [0, 0.45, 0]) {
      steam.emit([at[0] + rnd(-0.04, 0.04), at[1], at[2]], [way[0] + rnd(-0.06, 0.06), way[1], way[2]], 0.075 * big, 1.6);
    },
    /** The soft steam of a bowl: straight up, and gone before it reaches a chin. */
    wisp(at) {
      steam.emit([at[0] + rnd(-0.04, 0.04), at[1], at[2]], [0, 0.2, 0], 0.085, 1.3);
    },
    stars(at, n = 14) {
      for (let i = 0; i < n; i += 1) {
        const a = (i / n) * Math.PI * 2;
        stars.emit(at, [Math.cos(a) * rnd(0.6, 1.4), Math.sin(a) * rnd(0.5, 1.2) + 0.8, rnd(-0.3, 0.3)], rnd(0.05, 0.09), rnd(0.7, 1.1), 2.2);
      }
    },
    dust(x, z, size = 1, y = 0) {
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2 + 0.4;
        dust.emit([x, y + 0.06, z + 0.1], [Math.cos(a) * 0.6 * size, rnd(0.1, 0.4), Math.sin(a) * 0.25 * size], 0.11 * size, 0.8);
      }
    },
    chips(at, n = 8) {
      for (let i = 0; i < n; i += 1) chips.emit(at, [rnd(-1.2, 1.2), rnd(0.8, 2.2), rnd(-0.3, 0.5)], rnd(0.06, 0.12), 1.1, 6);
    },
    clear() {
      for (const p of all) p.clear();
    },
    /** @param {number} dt */
    update(dt) {
      for (const p of all) p.update(dt);
    },
  };
}
