/** @file Small helpers that make things from the shapes of pips-engine: a part with its ink line, a soft shadow. */

import { Group, Mesh, Quaternion, Vector3 } from 'three';
import { contactShade } from 'pips-engine/look/contact.js';
import { blob, box, cyl, merge, ring, slab, soft, tube } from 'pips-engine/look/geo.js';
import { actorInk, plainMaterial } from 'pips-engine/look/materials.js';

export { cyl, merge };

/** How finely round things are made: fewer faces on the lighter qualities, which have fewer to spare. */
/** `far`: for what stands small in the wood. */
const FINE = { high: 0.84, balanced: 0.66, saver: 0.45, far: 0.34 };
let fine = FINE.high;
/** How often the edge of a block is cut to round it. */
let round = 2;
/** An edge that is hardly rounded is left sharp on the lightest quality. */
let barely = 0;
/** So much fewer than the least, for what is a few dozen pixels high. */
let fewer = 0;

/** Set before places and figures are built. @param {'high'|'balanced'|'saver'|'far'} preset */
export function setDetail(preset) {
  fine = FINE[preset];
  round = preset === 'high' ? 2 : 1;
  barely = preset === 'saver' || preset === 'far' ? 0.05 : 0;
  fewer = preset === 'far' ? 2 : 0;
}
/** Whether the lightest quality draws: it goes without what is only for the look. */
export const sparing = () => fine < FINE.balanced;
/** The faces of something round that stands large in the picture; the lightest quality has none to spare. */
export const finely = (seg) => (fine >= FINE.balanced ? seg : undefined);
const faces_ = (n, least) => Math.max(least - fewer, Math.round(n * fine));

/** `n` faces for what is made by hand, fewer on the lighter qualities, and never under `least`. */
export const faces = faces_;

/** How many faces round a ball, by its size. */
const BIG = [22, 15];
const MID = [14, 10];
const SMALL = [10, 8];

/** A ball or egg at `c` with radius `r` (one number or three). `shape` may push its points about. */
export function ball(c, r, colour, shape = null, rot = null, seg) {
  const radius = typeof r === 'number' ? [r, r, r] : r;
  const largest = Math.max(...radius);
  const [around, high] = seg ?? (largest > 0.3 ? BIG : largest > 0.1 ? MID : SMALL);
  const spec = typeof colour === 'string' ? soft(colour) : colour;
  return blob({ c, r: radius, seg: [faces_(around, 6), faces_(high, 4)], shape, rot }, spec);
}

/** A ball of one colour, without the soft shading: eyes, cheeks. */
export const flat = (c, r, colour, rot = null) =>
  blob({ c, r, seg: [faces_(SMALL[0], 6), faces_(SMALL[1], 4)], rot }, colour);

export const block = (c, size, colour, radius = 0.05, rot = null) =>
  box({ c, size, radius, rot, detail: { box: round } }, typeof colour === 'string' ? soft(colour) : colour);

/** A block for what is small on the picture: rounded with one cut when it is large, else sharp. */
export const plank = (c, size, colour, radius = 0.05, rot = null) =>
  Math.min(...size) < 0.13 || radius <= barely ? slab({ c, size, rot }, soft(colour)) : box({ c, size, radius, rot, detail: { box: 1 } }, soft(colour));

export const rod = (c, r, len, colour, more = {}) =>
  cyl({ c, r, len, ...more, sides: faces_(more.sides ?? 14, 5) }, soft(colour));

export function loop(c, radius, thick, colour, more = {}) {
  const [across, around] = more.seg ?? [6, 22];
  return ring({ c, radius, tube: thick, ...more, seg: [faces_(across, 3), faces_(around, 8)] }, soft(colour));
}

export function rope(path, r, colour, steps = 10) {
  return tube({
    path,
    steps: faces_(steps, 3),
    sides: faces_(8, 4),
    radius: typeof r === 'function' ? r : () => r,
    color: (t, a, out) => out.set(colour).multiplyScalar(0.82 + 0.18 * Math.sin(a)),
  });
}

const UP = new Vector3(0, 1, 0);
/**
 * A patch that lies on a ball or an egg and may stand out from it: a smudge, a full cheek. `at` is where
 * its middle is, seen from the middle of `on`; `wide` is an angle; `lift` says how far out a point is,
 * from 1 on the skin, by how near the edge it is (0 to 1); `edge` makes the outline uneven.
 * @param {{ c: number[], r: number[] }} on @param {number[]} at @param {number} wide
 * @param {(k: number) => number} lift @param {any} spec see `paint` @param {(round: number) => number} [edge]
 */
export function swell({ c, r }, [x, y, z], wide, lift, spec, edge = () => 1) {
  const turn = new Quaternion().setFromUnitVectors(UP, new Vector3(x / r[0], y / r[1], z / r[2]).normalize());
  return blob(
    {
      c,
      r,
      seg: [20, 6],
      shape: (v, u) => {
        const about = Math.atan2(u.z, u.x);
        // The last row of a ball has half its faces: the one before lies on the edge already.
        const k = Math.min(1, (Math.acos(u.y) / Math.PI) * 1.2);
        const out = k * wide * edge(about);
        v.set(Math.sin(out) * Math.cos(about), Math.cos(out), Math.sin(out) * Math.sin(about)).applyQuaternion(turn);
        v.set(v.x * r[0], v.y * r[1], v.z * r[2]).multiplyScalar(lift(k));
      },
    },
    spec,
  );
}

/** The shapes in `inked` get an ink line, those in `plain` do not. */
export function solid(inked, plain = []) {
  const group = new Group();
  if (inked.length) {
    const shape = merge(inked);
    group.add(new Mesh(shape, plainMaterial), new Mesh(shape, actorInk));
  }
  if (plain.length) group.add(new Mesh(merge(plain), plainMaterial));
  return group;
}

/** What lies on something that has a line already: the lightest quality draws it without a line of its own. */
export const laid = (shapes, plain = []) => (sparing() ? solid([], [...shapes, ...plain]) : solid(shapes, plain));

export function placed(object, x, y, z) {
  object.position.set(x, y, z);
  return object;
}

/** A soft dark patch on the ground under a figure. */
export function shadow(rx, rz = rx) {
  // Twelve sides: a soft rim hides them, and Battery saver has no triangles to spare.
  const patch = contactShade({ around: 12 });
  // Its rim fades to nothing, so it reaches well beyond the foot.
  patch.scale.set(rx * 2, 1, rz * 1.82);
  patch.position.y = 0.025;
  patch.renderOrder = 1;
  return patch;
}

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function ease(k) {
  const t = clamp(k);
  return t * t * (3 - 2 * t);
}

/** Rises from `a` to `b`, holds, and falls from `c` to `d`. */
export const during = (t, a, b, c, d) => ease((t - a) / (b - a)) * (1 - ease((t - c) / (d - c)));
