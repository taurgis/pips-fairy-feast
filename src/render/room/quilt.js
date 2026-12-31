/** @file A quilt of patches, as one cloth: each patch is a little filled, and it hangs over the sides of the bed. */

import { BufferAttribute, BufferGeometry, Color } from 'three';

const PATCHES = ['#e8687c', '#ffd98a', '#7fc4bd', '#fff3df', '#b58be8'];
const [ACROSS, ALONG] = [8, 5];
const PALE = new Color('#fff3df');
/** Into how many pieces each patch is cut, to be round. */
const CUT = 4;
/** How far the flat part goes from the middle, how round it falls over the side, and how far it hangs. */
const [FLAT, BEND, HANG] = [1.14, 0.16, 0.42];

/** The cloth from the side of the bed's foot: where it is at `s` along it, and which way is out. */
function over(s) {
  const side = Math.sign(s);
  const far = Math.abs(s);
  const top = (x) => 1.02 + Math.cos(Math.min(1, x / FLAT) * (Math.PI / 2)) ** 0.7 * 0.22;
  if (far <= FLAT) {
    const slope = (top(Math.min(far + 0.02, FLAT)) - top(Math.max(0, far - 0.02))) / 0.04;
    const size = Math.hypot(1, slope);
    return [s, top(far), (side * -slope) / size, 1 / size];
  }
  const turn = Math.min(Math.PI / 2, (far - FLAT) / BEND);
  const down = Math.max(0, far - FLAT - (BEND * Math.PI) / 2);
  return [side * (FLAT + Math.sin(turn) * BEND), top(FLAT) - BEND + Math.cos(turn) * BEND - down, side * Math.sin(turn), Math.cos(turn)];
}

/** @param {number} x the middle of the bed @param {number} from where it begins, at the pillow @param {number} to */
export function quilt(x, from, to) {
  const reach = to - from;
  const half = FLAT + (BEND * Math.PI) / 2 + HANG;
  const at = [];
  const colours = [];
  const index = [];
  const own = new Color();
  for (let i = 0; i < ACROSS; i += 1) {
    for (let j = 0; j < ALONG; j += 1) {
      const first = at.length / 3;
      for (let a = 0; a <= CUT; a += 1) {
        for (let b = 0; b <= CUT; b += 1) {
          const [u, v] = [a / CUT, b / CUT];
          const [cx, cy, nx, ny] = over(((i + u) / ACROSS) * 2 * half - half);
          // Full in the middle, sewn down along its edge.
          const full = (Math.sin(u * Math.PI) * Math.sin(v * Math.PI)) ** 0.55;
          const z = ((j + v) / ALONG) * (reach + 0.2);
          // At the foot it is tucked in between the mattress and the board.
          const tuck = Math.max(0, z - reach + 0.14) / 0.34;
          at.push(x + cx + nx * full * 0.075, cy + ny * full * 0.075 - tuck ** 1.8 * 0.5, from + Math.min(z, reach) - tuck * 0.02);
          own.set(PATCHES[(i * 2 + j * 3) % PATCHES.length]).lerp(PALE, 0.12).multiplyScalar(0.74 + 0.26 * full);
          colours.push(own.r, own.g, own.b);
          if (a < CUT && b < CUT) {
            const n = first + a * (CUT + 1) + b;
            index.push(n, n + 1, n + CUT + 1, n + 1, n + CUT + 2, n + CUT + 1);
          }
        }
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(colours), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

const smooth = (k) => {
  const c = Math.max(0, Math.min(1, k));
  return c * c * (3 - 2 * c);
};

/**
 * The quilt as it lies now: `hold` pulls its top edge up to somebody's nose, and every bump is who lies
 * under it, round or breathing. `flat` is the cloth as `quilt` made it.
 * @param {BufferGeometry} geometry @param {Float32Array} flat @param {number} x the middle of the bed
 * @param {number} from where the cloth begins
 * @param {{ hold?: number, bumps?: number[][] }} how each bump: x, z, how wide, how long, how high
 */
export function drape(geometry, flat, x, from, { hold = 0, bumps = [] }) {
  const at = geometry.attributes.position;
  for (let i = 0; i < at.count; i += 1) {
    const [px, py, pz] = [flat[i * 3], flat[i * 3 + 1], flat[i * 3 + 2]];
    let [y, z] = [py, pz];
    const top = smooth((FLAT - Math.abs(px - x)) / 0.4 + 0.6);
    for (const [bx, bz, rx, rz, h] of bumps) y += h * top * Math.exp(-(((px - bx) / rx) ** 2) - ((pz - bz) / rz) ** 2);
    if (hold > 0) {
      const w = hold * smooth(1 - (pz - from) / 1.1) * smooth((1.25 - Math.abs(px - x)) / 0.6);
      y += w * 0.95;
      z += w * 0.45;
    }
    at.setXYZ(i, px, y, z);
  }
  at.needsUpdate = true;
  geometry.computeVertexNormals();
}
