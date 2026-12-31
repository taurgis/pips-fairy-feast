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
  const gold = (i) => GOLD[i % GOLD.length];
  const { w, d, wall, ridge, door, half } = STRAW;
  let n = 0;
  // Front and back: upright sheaves in two rows, with the door left open in front.
  for (const z of [d, -d]) {
    for (let x = -w + 0.05; x <= w - 0.04; x += 0.085) {
      const open = z > 0 && Math.abs(x) < door;
      const lean = (chance(n, 1) - 0.5) * 0.05;
      if (!open) add([x, 0, z], [x + lean, 0.66, z], 0.052, gold(n));
      if (!open || z < 0) add([x + lean, 0.6, z + 0.02], [x, wall, z + 0.02], 0.052, gold(n + 1));
      else add([x, wall - 0.16, z + 0.02], [x, wall + 0.02, z + 0.02], 0.052, gold(n + 1));
      n += 1;
    }
  }
  // The sides.
  for (const s of [-1, 1]) {
    for (let z = -d + 0.08; z < d - 0.04; z += 0.09) {
      add([s * w, 0, z], [s * w, 0.66, z], 0.054, gold(n));
      add([s * w, 0.6, z], [s * w, wall, z], 0.054, gold(n + 1));
      n += 1;
    }
  }
  // Two bands round the walls.
  for (const y of [0.36, 0.9]) {
    add([-w - 0.03, y, -d - 0.05], [w + 0.03, y, -d - 0.05], 0.028, BAND);
    for (const s of [-1, 1]) {
      add([s * (w + 0.05), y, -d], [s * (w + 0.05), y, d], 0.028, BAND);
      add([s * door, y, d + 0.055], [s * (w + 0.03), y, d + 0.055], 0.028, BAND);
    }
  }
  // Under the roof on both ends.
  for (const s of [-1, 1]) {
    for (let z = -d + 0.1; z < d - 0.05; z += 0.11) {
      add([s * w, wall - 0.02, z], [s * w, wall + (ridge - wall - 0.12) * (1 - Math.abs(z) / d), z], 0.052, gold(n));
      n += 1;
    }
  }
  // The thatch: two layers of stalks on each slope, and a roll along the ridge.
  const eave = { y: wall - 0.04, z: d + 0.26 };
  const down = (k) => [ridge + (eave.y - ridge) * k, eave.z * k];
  for (const s of [1, -1]) {
    for (let x = -w - 0.22; x <= w + 0.22; x += 0.09) {
      for (const [from, to, lift] of [[0.46, 1.05, 0], [0, 0.6, 0.05]]) {
        const [y0, z0] = down(from + chance(n, 2) * 0.04);
        const [y1, z1] = down(to + chance(n, 3) * 0.05);
        add([x, y0 + lift, z0 * s], [x + (chance(n, 4) - 0.5) * 0.05, y1 + lift, z1 * s], 0.056, gold(n));
        n += 1;
      }
    }
  }
  for (const [dy, dz] of [[0.09, 0], [0.04, 0.08], [0.04, -0.08]]) add([-w - 0.24, ridge + dy, dz], [w + 0.24, ridge + dy, dz], 0.06, BAND);
  // The half door and its posts, of thicker wood.
  for (let x = -door + 0.08; x < door - 0.04; x += 0.115) add([x, 0.02, d + 0.04], [x, half, d + 0.04], 0.064, WOOD);
  for (const y of [0.14, half - 0.1]) add([-door + 0.02, y, d + 0.11], [door - 0.02, y, d + 0.11], 0.026, '#7a4e30');
  for (const s of [-1, 1]) add([s * (door + 0.04), 0, d + 0.04], [s * (door + 0.04), wall, d + 0.04], 0.058, '#8d5a35');
  return list;
}

export function strawHouse() {
  const list = sticks();
  const shape = cyl({ r: 1, len: 1, sides: 5 }, soft('#ffffff'));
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
