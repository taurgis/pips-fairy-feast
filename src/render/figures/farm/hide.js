/**
 * @file The skin of an animal on four legs, in one piece: a barrel from chest to rump, a neck, legs from the
 * shoulder and the haunch down to the ankle, and a tail. Each skin says which bones its corners go with, so
 * that nothing shows a seam where it bends. `frame.js` puts them on the joints that `quad.js` moves.
 */

import { BufferAttribute, Color } from 'three';
import { ramp } from '../body.js';
import { loft } from '../loft.js';

const { sin, cos, PI, max, min, floor } = Math;

/** The dark and the light of a colour. */
const shade = (hex) => [new Color(hex).multiplyScalar(0.72), new Color(hex).lerp(new Color(1, 1, 1), 0.08)];

/**
 * The colour of a coat, lit by which way it looks and not by how high it is in its own shape: so the shapes
 * of an animal meet without a step in the colour.
 * @param {string} colour
 * @param {[string, (x: number, y: number, z: number) => number][]} [patches] other colours, and how much of
 *   each is at a place
 */
export function hide(colour, patches = []) {
  const base = shade(colour);
  const more = patches.map(([hex, at]) => [shade(hex), at]);
  const other = new Color();
  return (x, y, z, nx, ny, nz, out) => {
    const lit = 0.34 + 0.62 * (ny * 0.5 + 0.5);
    out.copy(base[0]).lerp(base[1], lit);
    for (const [[dark, light], at] of more) {
      const k = min(1, at(x, y, z));
      if (k > 0) out.lerp(other.copy(dark).lerp(light, lit), k);
    }
  };
}

/** A patch: an egg round `at` with half axes `r`, with a short soft edge. */
export const egg = (at, r) => (x, y, z) => {
  const q = ((x - at[0]) / r[0]) ** 2 + ((y - at[1]) / r[1]) ** 2 + ((z - at[2]) / r[2]) ** 2;
  return max(0, (1.12 - q) / 0.24);
};

/**
 * What is above the cut of a skin and what is below it: the two meet exactly, and only the lower gets a line.
 * That line starts at nothing on the cut and is at its width one ring further down, so it has no loose end.
 */
export function cut(geometry, y) {
  const { position } = geometry.attributes;
  const index = geometry.index.array;
  const sides = [[], []];
  for (let i = 0; i < index.length; i += 3) {
    const corners = [index[i], index[i + 1], index[i + 2]];
    // By the lowest corner, so that both halves of a square go together and the edge is a ring, not a saw.
    const high = min(...corners.map((c) => position.getY(c))) > y;
    sides[high ? 0 : 1].push(...corners);
  }
  const [high, low] = sides.map((list) => geometry.clone().setIndex(list));
  const shared = new Set(sides[0]);
  const { normal } = geometry.attributes;
  const along = new Float32Array(normal.array);
  for (const i of sides[1]) {
    if (!shared.has(i)) continue;
    // Inwards on the cut, and long enough for the ink material to take it instead of the normal.
    const length = Math.hypot(normal.getX(i), normal.getY(i), normal.getZ(i)) || 1;
    along.set([-normal.getX(i), -normal.getY(i), -normal.getZ(i)].map((n) => (n / length) * 0.75), i * 3);
  }
  low.setAttribute('inkNormal', new BufferAttribute(along, 3));
  low.userData = { inked: true };
  return [high, low];
}

/** Says of what `solid()` made that its line is already given: the engine works it out again otherwise. */
export function keepLine(group) {
  group.children[0].geometry.userData.inked = true;
  return group;
}

/** A ring of a barrel at `z`, `rx` to the side and `ry` up and down from its middle at `y`. */
export const hoop = ([z, rx, ry, y = 0]) => ({ y, z, rx, rz: ry, tilt: PI / 2 });

/** The barrel of a body, from the chest back to the rump; patches need more faces. @param {number[][]} list of `[z, rx, ry, y]` */
export const barrel = (list, colour, around = 20, steps = 2) => loft(list.map(hoop), colour, { around, steps, least: 10 });

/** A point on that barrel: `a` round it from below (PI is the back), at `z`, `off` times as far out. */
export function onBarrel(list, a, z, off = 1.006) {
  let i = 0;
  while (i < list.length - 2 && list[i + 1][0] > z) i += 1;
  const [from, to] = [list[i], list[i + 1]];
  const k = max(0, min(1, (from[0] - z) / (from[0] - to[0])));
  const [rx, ry, y] = [1, 2, 3].map((n) => (from[n] ?? 0) + ((to[n] ?? 0) - (from[n] ?? 0)) * k);
  return [sin(a) * rx * off, y - cos(a) * ry * off, z];
}

/** An upright skin: a neck or a piece of a leg. @param {number[][]} list of `[y, rx, rz, z]`, from the top */
export const tube = (list, colour, around = 11) => loft(list.map(([y, rx, rz = rx, z = 0]) => ({ y, rx, rz, z })), colour, { around, steps: 2, least: 6 });

/** The barrel goes with the chest in front and with the rump behind. */
export const barrelFollows = (torso, rear, hipZ) => (_x, _y, z) => {
  const k = ramp(0.04, hipZ, z);
  return [[torso, 1 - k], [rear, k]];
};

/** A neck goes with the chest below, and into the head above. `top`: how high the head sits on it. */
export const neckFollows = (torso, neck, head, top) => (_x, y) => {
  if (y > top * 0.55) {
    const k = ramp(top * 0.55, top * 1.08, y);
    return [[neck, 1 - k], [head, k]];
  }
  const k = ramp(-top * 0.22, top * 0.38, y);
  return [[torso, 1 - k], [neck, k]];
};

/**
 * A leg goes with the body at its top, bends at the knee by halves, and goes with the shank below it.
 * @param {number} a the length of its upper piece
 */
export const legFollows = (body, upper, knee, lower, a) => (_x, y) => {
  const d = y + a;
  const wide = a * 0.24;
  if (d < wide) return [[upper, ramp(0, wide, d)], [knee, ramp(wide, 0, d) * ramp(-wide, 0, d)], [lower, ramp(0, -wide, d)]];
  const top = ramp(-a * 0.42, a * 0.12, y);
  return [[body, top], [upper, 1 - top]];
};

/** A tail goes with its pieces in turn, each `long`: `along` says how far down it a place is. */
export const tailFollows = (pieces, long, along) => (x, y, z) => {
  const u = along(x, y, z) / long;
  const next = floor(u + 0.5);
  if (next >= 1 && next < pieces.length) {
    const k = ramp(-0.5, 0.5, u - next);
    return [[pieces[next - 1], 1 - k], [pieces[next], k]];
  }
  return [[pieces[max(0, min(pieces.length - 1, floor(u)))], 1]];
};
