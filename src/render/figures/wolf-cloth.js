/**
 * @file Grandmother's handkerchief. Pip gives it to the wolf in the second tale, and from then on he wears it
 * knotted round his neck: in the later tales, and in the wood.
 */

import { Euler, Matrix4, Vector3 } from 'three';
import { restJoints } from 'pips-engine/fox/rig.js';
import { blob } from 'pips-engine/look/geo.js';
import { ball, loop, merge, plank, sparing } from './shapes.js';

const GONE = 0.00001;
const { neck } = restJoints();
/** Lean of his neck, and a quarter turn for a corner that points down. */
const LEAN = 0.55;

/** The rows of a ball from the middle out, and where they go instead: two lie close, where the hem begins. */
const ROWS = [0, 1, 2, 3, 4, 5].map((i) => Math.sin((i * Math.PI) / 10));
const OUT = [0, 0.3, 0.54, 0.73, 0.77, 1];
const row = (k) => {
  const i = Math.max(0, ROWS.findIndex((at) => k <= at + 1e-6) - 1);
  return OUT[i] + ((OUT[i + 1] - OUT[i]) * (k - ROWS[i])) / (ROWS[i + 1] - ROWS[i]);
};

/** The two shares of `a` and `b` that add up to the point `x, y`. */
const shares = (x, y, [ax, ay], [bx, by]) => [(x * by - y * bx) / (ax * by - ay * bx), (ax * y - ay * x) / (ax * by - ay * bx)];

/**
 * A white cloth with a red hem, out to the corners `hem`, anticlockwise round its middle, and `thick` to
 * either side. `fold` says where it stands out, from -1 at the bottom of a crease to 1 on top of a fold,
 * and `deep` how far. It is a ball pressed flat, with columns on every corner.
 */
function sheet({ hem, thick, fold, deep }) {
  const corner = (i) => hem[i % hem.length];
  const shape = (v, u) => {
    const at = ((Math.atan2(-u.z, u.x) / (2 * Math.PI) + 1) % 1) * hem.length;
    const [from, to] = [corner(Math.floor(at)), corner(Math.floor(at) + 1)];
    const out = row(Math.hypot(u.x, u.z));
    const x = (from[0] + (to[0] - from[0]) * (at % 1)) * out;
    const y = (from[1] + (to[1] - from[1]) * (at % 1)) * out;
    v.set(x, y, deep(x, y) + u.y * thick);
  };
  /** How far out a point lies: 1 on the edge. */
  const far = (x, y) => {
    for (let i = 0; i < hem.length; i += 1) {
      const [s, t] = shares(x, y, corner(i), corner(i + 1));
      if (s >= -1e-6 && t >= -1e-6) return s + t;
    }
    return 0;
  };
  // The creases are a shade darker: on a white cloth the light alone does not show them.
  const colour = (x, y, z, nx, ny, nz, out) => out.set(far(x, y) < 0.75 ? '#fffdf4' : '#e2455a').multiplyScalar(1 - 0.34 * Math.max(0, -fold(x, y)));
  return blob({ c: [0, 0, 0], r: [1, 1, 1], seg: [hem.length * (sparing() ? 1 : 3), sparing() ? 6 : 10], shape }, colour);
}

/** The cloth with a red flower with a yellow heart, at `flower` on its front, turned by `rot` and set at `c`. */
function hemmed(c, { hem, thick, fold, deep, rot, flower: [x, y], bloom }) {
  const turn = new Euler(...(rot ?? [0, 0, 0]));
  const to = new Matrix4().makeRotationFromEuler(turn).setPosition(...c);
  const on = (dx, dy, lift) => new Vector3(x + dx, y + dy, deep(x + dx, y + dy) + thick + lift).applyMatrix4(to).toArray();
  return [
    sheet({ hem, thick, fold, deep }).applyMatrix4(to),
    ball(on(0, 0, 0.007), 0.6 * bloom, '#ffd24d'),
    ...[0, 1, 2, 3, 4].map((i) => ball(on(Math.cos((i * 2 * Math.PI) / 5) * bloom, Math.sin((i * 2 * Math.PI) / 5) * bloom, 0.001), 0.58 * bloom, '#e2455a')),
  ];
}

/** Its edge when one corner holds it up, from the bottom round: the side corners sag, and it is narrow above. */
const HELD = [[0.04, -0.62], [0.22, -0.43], [0.38, -0.22], [0.2, 0.15], [0.03, 0.58], [-0.19, 0.18], [-0.37, -0.14], [-0.19, -0.38]];

/**
 * The white handkerchief, `s` large, hanging at `c` by one corner, in folds. It is turned by `rot` as a
 * square would be: an eighth of a turn hangs it straight.
 */
export const kerchief = (c, s = 1, rot = [-0.3, 0, 0.78]) => {
  const a = 0.3 * s;
  // Folds that fan out below the corner that holds it, and side corners that curl back.
  const fold = (x, y) => Math.sin(Math.atan2(x, 0.72 * a - y) * 9 + 0.5);
  const deep = (x, y) => a * (0.15 * fold(x, y) * (0.6 - y / a) - 0.25 * (x / a) ** 2);
  const hem = HELD.map(([x, y]) => [x * a * 1.08, y * a * 1.08]);
  return hemmed(c, { hem, thick: 0.012 * s, fold, deep, rot: [rot[0], rot[1], rot[2] - Math.PI / 4], flower: [0.01 * a, -0.22 * a], bloom: 0.032 * s });
};

/** Knotted round his neck: a band, and the cloth that hangs from it in a point on his chest. */
export const knotted = () => [
  loop([0, 0.76, 0.09], 0.175, 0.03, '#e2455a', { rot: [Math.PI / 2 + LEAN, 0, 0], seg: [6, 24] }),
  ...hemmed([0, 0.625, 0.256], {
    hem: [[0, -0.12], [0.135, 0.062], [-0.135, 0.062]],
    thick: 0.01,
    // Round his neck at the sides, back with his chest below, and a fold or two.
    fold: (x) => Math.sin(x * 70),
    deep: (x, y) => -1.9 * x * x + 0.24 * y + 0.011 * Math.sin(x * 70) * (0.07 - y) * 7,
    flower: [0, 0],
    bloom: 0.028,
  }),
];

/** The same with the fewest faces: the wood on the lightest quality and the musicians have hardly any to spare. */
const sparse = () => {
  const turn = [0.3, 0, Math.PI / 4];
  return [
    loop([0, 0.76, 0.09], 0.175, 0.03, '#e2455a', { rot: [Math.PI / 2 + LEAN, 0, 0], seg: [3, 8] }),
    plank([0, 0.64, 0.245], [0.2, 0.2, 0.02], '#e2455a', 0, turn),
    plank([0, 0.643, 0.254], [0.155, 0.155, 0.018], '#fffdf4', 0, turn),
    plank([0, 0.648, 0.264], [0.055, 0.055, 0.016], '#e2455a', 0, turn),
  ];
};

/** For `createWolf({ more })`: he wears it. */
export const CLOTH = {
  bones: [{ name: 'cloth', parent: 'neck', at: [...neck] }],
  parts: () => [/** @type {[string, any]} */ (['cloth', merge(sparing() ? sparse() : knotted())])],
  move() {},
};

/** The same for where he is only seen from far. */
export const FAR_CLOTH = { ...CLOTH, parts: () => [/** @type {[string, any]} */ (['cloth', merge(sparse())])] };

/** Takes it off, or ties it on again. @param {any} wolf made with `CLOTH` @param {boolean} on @param {number} [size] */
export function tie(wolf, on, size = 1) {
  wolf.bones.cloth.scale.setScalar(on ? size : GONE);
}
