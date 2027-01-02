/**
 * @file What moves through the air: the curls of a breath, leaves it takes along, drops of water, steam and
 * soot. Each kind is one instanced picture.
 */

import { BackSide, Color, DoubleSide, InstancedMesh, Matrix4, MeshBasicMaterial, OctahedronGeometry, PlaneGeometry, Quaternion, Shape, ShapeGeometry, Vector3 } from 'three';
import { cloudShape } from '../../render/cloud.js';
import { curl } from './curls.js';
import { teardrop, WATER } from './water.js';

const X = new Vector3(1, 0, 0);
const Y = new Vector3(0, 1, 0);
const Z = new Vector3(0, 0, 1);

/**
 * A pool of one kind. `turn`: 'along' points it where it goes, 'spin' tumbles it, 'roll' turns it slowly while
 * it swells (a cloud), 'wind' keeps it facing us, leant the way it goes, and widens it; else it stays upright.
 * `ink` draws a dark edge round each, as the figures have.
 * @param {import('three').Object3D} scene @param {import('three').BufferGeometry} shape
 * @param {{ colour: string|string[], n: number, turn?: 'along'|'spin'|'roll'|'flutter'|'wind', opacity?: number, ink?: string }} kind
 */
function pool(scene, shape, { colour, n, turn, opacity = 1, ink }) {
  const material = new MeshBasicMaterial({ color: '#ffffff', vertexColors: Boolean(shape.getAttribute('color')), toneMapped: false, side: DoubleSide, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 });
  const mesh = new InstancedMesh(shape, material, n);
  mesh.frustumCulled = false;
  mesh.visible = false;
  const tone = new Color();
  const colours = Array.isArray(colour) ? colour : [colour];
  for (let i = 0; i < n; i += 1) mesh.setColorAt(i, tone.set(colours[i % colours.length]));
  scene.add(mesh);
  if (ink) {
    // The same shapes a little larger, seen from inside: the edge. It shares where each one is.
    const edge = new InstancedMesh(shape.clone().scale(1.28, 1.45, 1.45), new MeshBasicMaterial({ color: ink, side: BackSide, toneMapped: false }), n);
    edge.instanceMatrix = mesh.instanceMatrix;
    edge.frustumCulled = false;
    mesh.add(edge);
  }
  const all = Array.from({ length: n }, () => ({ at: new Vector3(), speed: new Vector3(), size: 0, t: 1, long: 1, gravity: 0, spin: 0, stretch: 1 }));
  const gone = new Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < n; i += 1) mesh.setMatrixAt(i, gone);
  const matrix = new Matrix4();
  const quat = new Quaternion();
  const size = new Vector3();
  const way = new Vector3();
  const axis = new Vector3(0.4, 0.8, 0.45).normalize();
  const flat = new Quaternion().setFromAxisAngle(X, -Math.PI / 2);
  let next = 0;
  let live = 0;
  return {
    /** @param {{ at: number[], speed: number[], size?: number, long?: number, gravity?: number, stretch?: number }} one */
    emit({ at, speed, size: s = 1, long = 1, gravity = 0, stretch = 1 }) {
      const q = all[next];
      next = (next + 1) % n;
      q.at.set(at[0], at[1], at[2]);
      q.speed.set(speed[0], speed[1], speed[2]);
      Object.assign(q, { size: s, t: 0, long, gravity, stretch, spin: next * 1.7 });
      mesh.visible = true;
    },
    clear() {
      for (const q of all) q.t = 1;
      for (let i = 0; i < n; i += 1) mesh.setMatrixAt(i, gone);
      mesh.instanceMatrix.needsUpdate = true;
      mesh.visible = false;
    },
    /** @param {number} dt */
    update(dt) {
      if (!mesh.visible) return;
      live = 0;
      all.forEach((q, i) => {
        if (q.t >= 1) {
          mesh.setMatrixAt(i, gone);
          return;
        }
        live += 1;
        q.t += dt / q.long;
        q.speed.y -= q.gravity * dt;
        q.at.addScaledVector(q.speed, dt);
        if (q.gravity && q.at.y < 0.03) {
          q.at.y = 0.03;
          q.speed.set(0, 0, 0);
        }
        if (turn === 'flutter') {
          // Held up by the air, turning over and over, and flat once it lies.
          const down = q.at.y <= 0.03;
          if (!down) q.speed.multiplyScalar(1 - Math.min(1, dt * 1.6));
          if (down) quat.setFromAxisAngle(Y, q.spin).multiply(flat);
          else quat.setFromAxisAngle(axis, q.spin + q.t * 14);
        } else if (turn === 'along') quat.setFromUnitVectors(X, way.copy(q.speed).normalize());
        else if (turn === 'wind') quat.setFromAxisAngle(Z, Math.atan2(q.speed.y, q.speed.x));
        else if (turn === 'spin') quat.setFromAxisAngle(axis, q.spin + q.t * 9);
        else if (turn === 'roll') quat.setFromAxisAngle(Y, q.spin + q.t * 1.5);
        else quat.identity();
        const grow = Math.min(1, q.t * 5) * Math.min(1, (1 - q.t) * 3);
        const swell = turn === 'roll' ? 0.7 + q.t * 0.8 : turn === 'wind' ? 0.5 + q.t : 1;
        const k = Math.max(0, q.size * grow * swell);
        // A curl that goes to the left is turned over, so that it still rolls upwards.
        const over = turn === 'wind' && q.speed.x < 0 ? -1 : 1;
        mesh.setMatrixAt(i, matrix.compose(q.at, quat, size.set(k * q.stretch, k * over, k)));
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (!live) mesh.visible = false;
    },
  };
}

/** A flat star with five points, `r` to their tips. */
function star(r) {
  const shape = new Shape();
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    const k = i % 2 ? r * 0.48 : r;
    shape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k);
  }
  return new ShapeGeometry(shape);
}

/** @param {import('three').Object3D} scene */
export function createFx(scene) {
  const curls = pool(scene, curl(), { colour: ['#ffffff', '#e6f4ff'], n: 24, turn: 'wind', opacity: 0.6 });
  const leaves = pool(scene, new PlaneGeometry(0.13, 0.08), { colour: ['#79b455', '#d9a550', '#5ba845'], n: 30, turn: 'spin' });
  const drops = pool(scene, teardrop(), { colour: [WATER.fill, WATER.fill, '#bfe6f8'], n: 90, turn: 'along', ink: WATER.edge });
  const steam = pool(scene, cloudShape(0.12), { colour: '#ffffff', n: 24, turn: 'roll', opacity: 0.72 });
  const stars = pool(scene, star(0.11), { colour: ['#ffd24d', '#fff6c2', '#ff8fab', '#8fd46b'], n: 48, turn: 'flutter' });
  const soot = pool(scene, new OctahedronGeometry(0.05), { colour: ['#3a3533', '#57504c'], n: 40, turn: 'spin' });
  const pools = [curls, leaves, drops, steam, stars, soot];
  let n = 0;
  const chance = (k) => {
    const s = Math.sin((n + k) * 12.9898) * 43758.5453;
    return s - Math.floor(s);
  };

  return {
    leaves,
    drops,
    steam,
    /**
     * A breath from `from` to `to`, `force` 0 to 1: a soft curl that widens as it goes, now and then a leaf.
     * Call it each picture that it blows. A curl is gone before it reaches whom he blows at.
     */
    gust(from, to, force = 1) {
      n += 1;
      const d = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
      if (n % 3 === 0) {
        const k = 1.5 + chance(1) * 0.5;
        const spread = (chance(2) - 0.5) * (0.6 + force);
        // From a mouth held low they climb at once, over whoever looks out of a window.
        const rise = 0.8 + Math.max(0, 1.7 - from[1]) * 2.5;
        curls.emit({ at: [from[0] + d[0] * 0.04, from[1] + 0.12 + spread * 0.12, from[2] + (chance(3) - 0.5) * 0.15], speed: [d[0] * k, d[1] * k + spread + rise, d[2] * k + (chance(6) - 0.5) * 0.6], size: 0.55 + force * 0.5, long: 0.32 });
      }
      if (n % 5 === 0) {
        leaves.emit({ at: [from[0] + d[0] * 0.2, 0.1 + chance(7) * 0.6, from[2] + chance(8) - 0.5], speed: [d[0] * (1 + chance(9)), 0.6 + chance(10), d[2] * 0.6 + chance(11) - 0.5], size: 1 + chance(12) * 0.5, long: 1.4, gravity: 0.9 });
      }
    },
    /** Air drawn in towards a mouth. */
    suck(mouth, dir, force) {
      n += 1;
      if (n % 6) return;
      const at = [mouth[0] + dir[0] * 0.8 + (chance(1) - 0.5) * 0.3, mouth[1] + (chance(2) - 0.5) * 0.7, mouth[2] + dir[2] * 0.8 + (chance(3) - 0.5) * 0.3];
      curls.emit({ at, speed: [(mouth[0] - at[0]) * 2.2, (mouth[1] - at[1]) * 2.2, (mouth[2] - at[2]) * 2.2], size: 0.25 + force * 0.25, long: 0.35 });
    },
    /** `big` 1 for a splash that fills the room, towards the front. */
    splash(at, many = 34, big = 0) {
      // Small round drops that fly in arcs, their point behind them.
      for (let i = 0; i < many; i += 1) {
        n += 1;
        const a = chance(1) * Math.PI * 2;
        const r = 0.3 + chance(2) * 0.8;
        drops.emit({ at, speed: [Math.cos(a) * r, 1.3 + chance(3) * (1.6 + big * 0.8), Math.sin(a) * r * 0.5 + big * 0.4], size: 0.5 + chance(4) * 0.4, long: 1.2, gravity: 7 });
      }
      // A big one throws up a crown first: a ring round the rim that goes up and falls back.
      for (let i = 0; i < big * 22; i += 1) {
        const a = (i / 22) * Math.PI * 2;
        drops.emit({ at: [at[0] + Math.cos(a) * 0.4, at[1], at[2] + Math.sin(a) * 0.3], speed: [Math.cos(a) * 0.55, 2.6 + (i % 2) * 0.35, Math.sin(a) * 0.4], size: 0.9, long: 0.9, gravity: 7.5 });
      }
    },
    drip(at) {
      n += 1;
      drops.emit({ at: [at[0] + (chance(1) - 0.5) * 0.7, at[1] + chance(2) * 0.4, at[2] + 0.2 + chance(3) * 0.2], speed: [0, -0.2, 0], size: 1.3, long: 0.8, gravity: 5 });
    },
    /** A little feast in the air: something went well. */
    stars(at, many = 24) {
      for (let i = 0; i < many; i += 1) {
        n += 1;
        const a = chance(1) * Math.PI * 2;
        const r = 0.8 + chance(2) * 2;
        stars.emit({ at, speed: [Math.cos(a) * r, 2 + chance(3) * 3, Math.sin(a) * r * 0.5], size: 0.8 + chance(4), long: 2.6 + chance(5), gravity: 4 });
      }
    },
    /** Black flakes down the chimney. */
    soot(at, many = 20) {
      for (let i = 0; i < many; i += 1) {
        n += 1;
        soot.emit({ at: [at[0] + (chance(1) - 0.5) * 0.7, at[1] + chance(2) * 0.3, at[2] + (chance(3) - 0.5) * 0.2], speed: [(chance(4) - 0.5) * 0.9, -chance(5) * 0.5, chance(6) * 0.7], size: 0.6 + chance(7), long: 1.3 + chance(8), gravity: 2.2 });
      }
    },
    puff(at) {
      n += 1;
      steam.emit({ at: [at[0] + (chance(1) - 0.5) * 0.35, at[1], at[2] + (chance(2) - 0.5) * 0.2], speed: [(chance(3) - 0.5) * 0.12, 0.45 + chance(4) * 0.2, 0], size: 0.7 + chance(5) * 0.6, long: 1.6 });
    },
    clear() {
      for (const p of pools) p.clear();
    },
    update(dt) {
      for (const p of pools) p.update(dt);
    },
  };
}
