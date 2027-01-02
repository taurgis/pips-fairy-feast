/**
 * @file Shapes of one piece for bodies and clothes: a skin drawn over rings (`loft`), a sheet of cloth with a
 * thickness (`sheet`), a lock of hair (`strand`) and a low dome for eyes (`dome`). Where a limb was three
 * balls in a row, it is one skin here, with its rings where it bends.
 */

import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Vector3 } from 'three';
import { paint, soft } from 'pips-engine/look/geo.js';
import { faces } from './shapes.js';

const { sin, cos, PI, max, min, floor } = Math;
const TURN = PI * 2;

/**
 * A ring: its middle, how wide and how deep, and how its plane is turned: `tilt` about x, `turn` about z.
 * @typedef {{ x?: number, y: number, z?: number, rx: number, rz?: number, tilt?: number, turn?: number }} Ring
 */

const KEYS = ['x', 'y', 'z', 'rx', 'rz', 'tilt', 'turn'];
const whole = (r) => ({ x: 0, z: 0, rz: r.rx, tilt: 0, turn: 0, ...r });

/** Rings between the given ones, `steps` to each gap, on one smooth line through them. */
function between(rings, steps) {
  const all = rings.map(whole);
  const out = [];
  for (let i = 0; i < all.length - 1; i += 1) {
    const [a, b, c, d] = [all[max(0, i - 1)], all[i], all[i + 1], all[min(all.length - 1, i + 2)]];
    for (let s = 0; s < steps; s += 1) {
      const t = s / steps;
      out.push(Object.fromEntries(KEYS.map((k) => {
        const v = 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
        return [k, k[0] === 'r' ? max(v, min(b[k], c[k]) * 0.9) : v];
      })));
    }
  }
  out.push(all[all.length - 1]);
  return out;
}

/** Rings of `n` corners each, closed round, with a middle point at both ends. */
function skin(rows, n, colour, tint = 0) {
  const at = rows.flat(2);
  const index = [];
  const m = rows.length;
  for (let i = 0; i < m - 1; i += 1) {
    for (let j = 0; j < n; j += 1) {
      const [a, b] = [i * n + j, i * n + ((j + 1) % n)];
      index.push(a, a + n, b, b, a + n, b + n);
    }
  }
  const middle = (row) => [0, 1, 2].map((k) => row.reduce((all, p) => all + p[k], 0) / n);
  const [first, last] = [m * n, m * n + 1];
  at.push(...middle(rows[0]), ...middle(rows[m - 1]));
  for (let j = 0; j < n; j += 1) index.push(first, j, (j + 1) % n, last, (m - 1) * n + ((j + 1) % n), (m - 1) * n + j);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return paint(geometry, typeof colour === 'string' ? soft(colour) : colour, tint);
}

/** A point of a ring: `a` round it from the front, `out` times its width. */
function spot(r, a, out = 1) {
  const x = sin(a) * r.rx * out;
  const z = cos(a) * r.rz * out;
  const [y1, z1] = [-sin(r.tilt) * z, cos(r.tilt) * z];
  return [r.x + cos(r.turn) * x - sin(r.turn) * y1, r.y + sin(r.turn) * x + cos(r.turn) * y1, r.z + z1];
}

/**
 * One skin over rings, from the top down.
 * @param {Ring[]} rings
 * @param {any} colour see `paint`
 * @param {{ around?: number, steps?: number, least?: number, fold?: (a: number, k: number) => number }} [more]
 *   `fold` makes the skin wider or narrower at an angle and a part of the way down: the folds of a skirt
 */
export function loft(rings, colour, { around = 12, steps = 2, least = 6, fold } = {}) {
  const n = faces(around, least);
  const all = between(rings, max(1, faces(steps, 1)));
  const rows = all.map((r, i) => Array.from({ length: n }, (_, j) => {
    const a = (j / n) * TURN;
    return spot(r, a, fold ? fold(a, i / (all.length - 1)) : 1);
  }));
  return skin(rows, n, colour);
}

/**
 * A sheet of cloth over the same rings, from angle `from` to `to`, `thick` and lying `off` above them.
 * @param {Ring[]} rings @param {any} colour
 * @param {{ from: number, to: number, thick?: number, off?: number, around?: number, steps?: number,
 *   fold?: (a: number, k: number) => number, edge?: (k: number) => number }} more `edge`: how much of the
 *   width is left at a part of the way down
 */
export function sheet(rings, colour, { from, to, thick = 0.02, off = 0, around = 12, steps = 2, fold, edge }) {
  const n = faces(around, 5);
  const all = between(rings, max(1, faces(steps, 1)));
  const half = (to - from) / 2;
  const rows = all.map((r, i) => {
    const k = i / (all.length - 1);
    const wide = edge ? edge(k) : 1;
    const row = [];
    for (let j = 0; j < n * 2; j += 1) {
      const outer = j < n;
      const u = outer ? j / (n - 1) : (2 * n - 1 - j) / (n - 1);
      const a = from + half + half * (u * 2 - 1) * wide;
      const more = (outer ? off + thick : off) / max(r.rx, 0.01);
      row.push(spot(r, a, (fold ? fold(a, k) : 1) + more));
    }
    return row;
  });
  return skin(rows, n * 2, colour);
}

/**
 * A lock: a soft band along a path, flat to what it lies on, that ends in a point.
 * @param {number[][]} path @param {number} wide @param {any} colour
 * @param {{ flat?: number, steps?: number, sides?: number, tip?: number, root?: number, from?: number[] }} [more]
 *   `from`: the middle of what it lies on
 */
export function strand(path, wide, colour, { flat = 0.5, steps = 6, sides = 7, tip = 0.12, root = 0.7, from = [0, 0.36, 0] } = {}) {
  const curve = new CatmullRomCurve3(path.map((p) => new Vector3(...p)));
  const n = faces(sides, 4);
  const m = faces(steps, 3);
  const [p, along, out, side] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()];
  const middle = new Vector3(...from);
  const rows = Array.from({ length: m + 1 }, (_, i) => {
    const t = i / m;
    curve.getPoint(t, p);
    curve.getTangent(t, along);
    out.copy(p).sub(middle).addScaledVector(along, -out.dot(along)).normalize();
    side.crossVectors(along, out).normalize();
    out.crossVectors(side, along).normalize();
    const w = wide * (t < 0.4 ? root + (1 - root) * sin((t / 0.4) * PI / 2) : tip + (1 - tip) * cos(((t - 0.4) / 0.6) * PI / 2));
    return Array.from({ length: n }, (_u, j) => {
      const a = (j / n) * TURN;
      return [0, 1, 2].map((k) => p.getComponent(k) + side.getComponent(k) * sin(a) * w + out.getComponent(k) * cos(a) * w * flat);
    });
  });
  // `side` goes the other way round than in a loft: turned over, it looks out.
  const geometry = skin(rows, n, colour);
  return facing(geometry, colour);
}

/** Turns a skin right side out, whichever way it was drawn. */
function facing(geometry, colour) {
  const { position, normal } = geometry.attributes;
  geometry.computeBoundingBox();
  let volume = 0;
  const count = position.count;
  const n = floor(count / 2);
  // Place times normal, all together, is the volume: negative for a skin that is inside out.
  for (let i = 0; i < count; i += 1) {
    for (let k = 0; k < 3; k += 1) volume += (position.getComponent(i, k) - position.getComponent(n, k)) * normal.getComponent(i, k);
  }
  if (volume > 0) return geometry;
  const index = geometry.index.array;
  for (let i = 0; i < index.length; i += 3) [index[i], index[i + 1]] = [index[i + 1], index[i]];
  geometry.computeVertexNormals();
  return paint(geometry, typeof colour === 'string' ? soft(colour) : colour);
}

/** A low dome facing forward: what an eye is made of. A fifth of the faces of a ball, and it looks the same. */
export function dome([x, y, z], [rx, ry, rz], colour, { corners = 14, yaw = 0, pitch = 0, row = false } = {}) {
  const n = faces(corners, 7);
  const turned = (px, py, pz) => {
    const [y1, z1] = [py * cos(pitch) - pz * sin(pitch), py * sin(pitch) + pz * cos(pitch)];
    return [x + px * cos(yaw) + z1 * sin(yaw), y + y1, z - px * sin(yaw) + z1 * cos(yaw)];
  };
  const at = [turned(0, 0, rz)];
  const index = [];
  const rings = row ? [0.62, 1] : [1];
  rings.forEach((k, i) => {
    for (let j = 0; j < n; j += 1) {
      const a = (j / n) * TURN;
      at.push(turned(cos(a) * rx * k, sin(a) * ry * k, rz * Math.sqrt(1 - k * k * 0.999)));
      const [b, c] = [1 + i * n + j, 1 + i * n + ((j + 1) % n)];
      if (i === 0) index.push(0, b, c);
      else index.push(b - n, b, c, b - n, c, c - n);
    }
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(at.flat()), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return paint(geometry, colour);
}
