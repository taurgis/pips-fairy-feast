/**
 * @file The house of straw: sheaves for walls, a thatched roof and a half door, all made of single sticks of
 * one instanced picture, so that a huff can send every stick its own way.
 */

import { Color, Euler, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import { cyl, soft } from 'pips-engine/look/geo.js';
import { plainMaterial } from 'pips-engine/look/materials.js';
import { clamp, ease } from '../../../render/figures/shapes.js';

const GOLD = ['#f0c14e', '#e3ae3c', '#f7d06a', '#e9b947'];
const BAND = '#b07a2a';
const WOOD = '#a86f45';
/** Half the width, half the depth, and how high the walls and the ridge are. */
export const STRAW = Object.freeze({ w: 1.15, d: 0.62, wall: 1.2, ridge: 2.1, door: 0.36, half: 0.52 });

/** The same numbers every time. */
const chance = (i, n) => {
  const s = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

/** Every stick: where it is, how long and thick, how it leans, and its colour. */
function sticks() {
  const list = [];
  /** A stick from `a` to `b`. */
  const add = (a, b, r, colour) => {
    const from = new Vector3(...a);
    const to = new Vector3(...b);
    const way = to.clone().sub(from);
    const long = way.length();
    const at = from.add(to).multiplyScalar(0.5);
    const turn = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), way.normalize());
    list.push({ at, turn, size: new Vector3(r, long, r), colour });
  };
  const gold = (i) => GOLD[Math.abs(Math.round(i)) % GOLD.length];
  const { w, d, wall, ridge, door, half } = STRAW;
  let n = 0;
  /**
   * A sheaf that stands on its cut ends: drawn together where it is tied, loose above and below. `at(u, y, out)`
   * is a place on the wall: `u` along it and `out` off it.
   */
  const sheaf = (at, u, from, to, ties) => {
    for (let k = 0; k < 5; k += 1) {
      const off = (k - 2) * 0.046 + (chance(n, 1) - 0.5) * 0.016;
      const out = (k % 2) * 0.02;
      const mid = from + (to - from) * 0.55;
      const top = to - chance(n, 2) * 0.06;
      add(at(u + off * 1.3, from, out), at(u + off * 0.75, mid, out), 0.034, gold(n));
      add(at(u + off * 0.75, mid - 0.03, out), at(u + off * 1.25 + (chance(n, 3) - 0.5) * 0.04, top, out), 0.034, gold(n + 1));
      n += 1;
    }
    for (const y of ties) add(at(u - 0.085, y, 0.055), at(u + 0.085, y + (chance(n, 4) - 0.5) * 0.02, 0.055), 0.022, BAND);
  };
  // Front and back, with the door left open in front.
  for (const z of [d, -d]) {
    const at = (u, y, out) => [u, y, z + Math.sign(z) * out];
    for (let u = -w + 0.11; u <= w - 0.1; u += 0.208) {
      if (z > 0 && Math.abs(u) < door + 0.1) {
        // Only a short tuft over the door.
        if (Math.abs(u) < door) sheaf(at, u, wall - 0.2, wall + 0.03, []);
      } else sheaf(at, u, 0, wall, [0.38, 0.92]);
    }
  }
  // The sides.
  for (const s of [-1, 1]) {
    const at = (u, y, out) => [s * (w + out), y, u];
    for (let u = -d + 0.11; u <= d - 0.1; u += 0.2) sheaf(at, u, 0, wall, [0.38, 0.92]);
  }
  // Under the roof on both ends.
  for (const s of [-1, 1]) {
    for (let z = -d + 0.1; z < d - 0.05; z += 0.11) {
      add([s * w, wall - 0.02, z], [s * w, wall + (ridge - wall - 0.12) * (1 - Math.abs(z) / d), z], 0.052, gold(n));
      n += 1;
    }
  }
  // The thatch: three ragged layers of stalks on each slope, a few that stick out, and a tied roll on the ridge.
  const eave = { y: wall - 0.04, z: d + 0.28 };
  const down = (k) => [ridge + (eave.y - ridge) * k, eave.z * k];
  for (const s of [1, -1]) {
    [[0.58, 1.02, 0], [0.28, 0.76, 0.045], [0, 0.46, 0.09]].forEach(([from, to, lift], layer) => {
      for (let x = -w - 0.22 + layer * 0.027; x <= w + 0.22; x += 0.082) {
        const [y0, z0] = down(from + chance(n, 2) * 0.05);
        const [y1, z1] = down(to + (chance(n, 3) - 0.3) * 0.17);
        add([x, y0 + lift, z0 * s], [x + (chance(n, 4) - 0.5) * 0.09, y1 + lift, z1 * s], 0.047, gold(n));
        n += 1;
      }
    });
    for (let i = 0; i < 9; i += 1) {
      const x = -w - 0.1 + (i + chance(n, 5) * 0.6) * ((2 * w) / 9);
      const [y0, z0] = down(0.25 + chance(n, 6) * 0.6);
      add([x, y0 + 0.1, z0 * s], [x + (chance(n, 7) - 0.5) * 0.24, y0 + 0.02, (z0 + 0.3) * s], 0.016, gold(n + 2));
      n += 1;
    }
  }
  for (const [dy, dz] of [[0.14, 0], [0.09, 0.08], [0.09, -0.08]]) add([-w - 0.24, ridge + dy, dz], [w + 0.24, ridge + dy, dz], 0.062, gold(n + dz * 50 + 4));
  // The rope round the roll.
  for (let x = -w - 0.05; x <= w + 0.06; x += 0.4) {
    add([x, ridge + 0.21, 0], [x, ridge + 0.05, 0.17], 0.022, BAND);
    add([x, ridge + 0.21, 0], [x, ridge + 0.05, -0.17], 0.022, BAND);
  }
  // The half door and its posts, of thicker wood.
  for (let x = -door + 0.08; x < door - 0.04; x += 0.115) add([x, 0.02, d + 0.04], [x, half, d + 0.04], 0.064, WOOD);
  for (const y of [0.14, half - 0.1]) add([-door + 0.02, y, d + 0.11], [door - 0.02, y, d + 0.11], 0.026, '#7a4e30');
  for (const s of [-1, 1]) add([s * (door + 0.04), 0, d + 0.04], [s * (door + 0.04), wall, d + 0.04], 0.058, '#8d5a35');
  return list;
}

export function strawHouse() {
  const list = sticks();
  const shape = cyl({ r: 1, len: 1, sides: 4 }, soft('#ffffff'));
  const mesh = new InstancedMesh(/** @type {BufferGeometry} */ (shape), plainMaterial, list.length);
  mesh.frustumCulled = false;
  const colour = new Color();
  list.forEach((s, i) => mesh.setColorAt(i, colour.set(s.colour)));

  /** In the air or on the ground, once blown: speed, spin and how it lies now. */
  const flying = list.map(() => ({ at: new Vector3(), turn: new Quaternion(), speed: new Vector3(), spin: new Vector3(), down: false, wait: 0 }));
  const matrix = new Matrix4();
  const spun = new Quaternion();
  const euler = new Euler();
  let away = false;
  let shake = 0;
  let t = 0;

  const write = (i, at, turn) => mesh.setMatrixAt(i, matrix.compose(at, turn, list[i].size));
  const rest = () => {
    list.forEach((s, i) => write(i, s.at, s.turn));
    mesh.instanceMatrix.needsUpdate = true;
  };
  rest();

  return {
    object: mesh,
    get away() {
      return away;
    },
    /** How hard the wind tugs at it, 0 to 1, while the wolf draws breath. */
    shake(k) {
      shake = k;
    },
    /** Everything off, away from where the wind comes: `dir` is the way the wind goes along x. */
    blow(dir = -1, atOnce = false) {
      away = true;
      shake = 0;
      list.forEach((s, i) => {
        const f = flying[i];
        f.at.copy(s.at);
        f.turn.copy(s.turn);
        f.down = false;
        // The nearest to the wind go first.
        f.wait = clamp((s.at.x * dir + 1.4) / 2.8) * 0.3;
        // What stood in front goes forward, so that it does not fly through who stood behind it.
        const front = s.at.z > STRAW.d - 0.01 && s.at.y < 1.1;
        // What stood low beside and behind him goes up and over.
        const over = !front && s.at.y < 1.1 && s.at.x * dir < 0.3 ? 2 : 0;
        f.speed.set(dir * (0.7 + chance(i, 5) * 2.6), 0.8 + over + chance(i, 6) * 3.2 + s.at.y * 0.3, front ? 0.3 + chance(i, 7) * 1.1 : -1.6 + chance(i, 7) * 1.4);
        f.spin.set(chance(i, 8) * 12 - 6, chance(i, 9) * 8 - 4, chance(i, 10) * 12 - 6);
      });
      if (atOnce) for (let k = 0; k < 400; k += 1) this.update(1 / 60, false);
    },
    reset() {
      away = false;
      shake = 0;
      rest();
    },
    /** @param {number} dt @param {boolean} calm */
    update(dt, calm) {
      t += dt;
      if (!away) {
        if (shake > 0 && !calm) {
          list.forEach((s, i) => {
            if (s.at.y < 0.5) return;
            const wob = Math.sin(t * 31 + i) * 0.04 * shake * (s.at.y - 0.4);
            write(i, s.at, spun.setFromEuler(euler.set(wob, 0, wob)).multiply(s.turn));
          });
          mesh.instanceMatrix.needsUpdate = true;
        }
        return;
      }
      let moved = false;
      for (let i = 0; i < list.length; i += 1) {
        const f = flying[i];
        if (f.down) continue;
        moved = true;
        if (f.wait > 0) {
          f.wait -= dt;
          write(i, f.at, f.turn);
          continue;
        }
        f.speed.y -= 5 * dt;
        f.speed.multiplyScalar(1 - dt * 0.6);
        f.at.addScaledVector(f.speed, dt);
        spun.setFromEuler(euler.set(f.spin.x * dt, f.spin.y * dt, f.spin.z * dt));
        f.turn.premultiply(spun);
        if (f.at.y <= 0.05 && f.speed.y < 0) {
          // It comes to lie flat.
          f.down = true;
          f.at.y = 0.03 + chance(i, 11) * 0.06;
          f.turn.setFromEuler(euler.set(Math.PI / 2, 0, chance(i, 12) * Math.PI, 'ZXY'));
        }
        write(i, f.at, f.turn);
      }
      if (moved) mesh.instanceMatrix.needsUpdate = true;
    },
    /** How far its sticks have to fly yet, 0 to 1, for the sound. */
    ease: (k) => ease(k),
  };
}
