/**
 * @file The wolf's round tummy. It hangs on the middle of his back, so that it goes where he goes: sitting,
 * walking and climbing into bed. A seam shows only once it was cut, as in cloth, and is sewn with red thread.
 */

import { restJoints } from 'pips-engine/fox/rig.js';
import { ball, finely, merge } from './shapes.js';

const STITCHES = 6;
const MID = restJoints().mid;
/** Just under the middle of his back, in the figure's own numbers; its shapes are built at twice those. */
const AT = [0, MID[1] - 0.085, MID[2] + 0.01];
const [X, Y, Z] = AT.map((v) => v * 2);
/**
 * When he sits, his back stands almost upright: `OUT` is then towards who looks and `UP` is up. Standing, `OUT`
 * is under him. The pale patch and the seam are laid out along these two.
 */
const OUT = [-0.87, 0.48];
const UP = [0.48, 0.87];
const PALE = { out: 0.16, r: 0.25 };
/** A point of the pale patch, `up` the belly, a hair above it. */
function skin(up, lift) {
  const out = PALE.out + Math.sqrt(Math.max(0, PALE.r ** 2 - up ** 2)) + lift;
  return [X, Y + OUT[0] * out + UP[0] * up, Z + OUT[1] * out + UP[1] * up];
}
/** Turns a shape that stands upright so that it lies along `UP`. */
const LEAN = [1.06, 0, 0];
const high = (i) => 0.15 - i * 0.06;
/** It is the largest round thing in the picture: corners would show. */
const FINE = [34, 24];
const names = ['belly', 'gap', ...Array.from({ length: STITCHES }, (_, i) => `stitch${i}`)];

export const BELLY = {
  bones: names.map((name) => ({ name, parent: name === 'belly' ? 'mid' : 'belly', at: AT })),
  parts: () => {
    const shapes = {
      belly: [
        ball([X, Y, Z], [0.34, 0.31, 0.34], '#7f8c9d', null, null, finely(FINE)),
        ball([X, Y + OUT[0] * PALE.out, Z + OUT[1] * PALE.out], [PALE.r, PALE.r, PALE.r], '#eef0ee', null, null, finely(FINE)),
      ],
      gap: [ball(skin(0, -0.008), [0.035, 0.17, 0.02], '#5b6675', null, LEAN)],
    };
    for (let i = 0; i < STITCHES; i++) {
      shapes[`stitch${i}`] = [ball(skin(high(i), 0.012), [0.08, 0.017, 0.017], '#d8262f', null, [0, 0, 0.45])];
    }
    return names.map((name) => [name, merge(shapes[name])]);
  },
};

/** A bone that is left out has no size. */
const GONE = 0.00001;

/** What the tummy of this wolf does. @param {any} bones of the wolf */
export function tummy(bones) {
  let size = 0;
  let goal = 0;
  let open = false;
  let sewn = 0;
  let wiggle = 0;
  let t = 0;
  const paint = () => {
    bones.gap.scale.setScalar(open && !sewn ? 1 : GONE);
    for (let i = 0; i < STITCHES; i++) bones[`stitch${i}`].scale.setScalar(i < sewn ? 1 : GONE);
  };
  paint();
  return {
    get size() {
      return goal;
    },
    /** 0 none, 1 after one gulp, more after two. It swells, unless `at once`. */
    set(full, atOnce = false) {
      goal = full;
      if (atOnce || !full) size = full;
    },
    /** @param {boolean} cut @param {number} [stitched] */
    seam(cut, stitched = 0) {
      open = cut;
      sewn = stitched;
      paint();
    },
    sew() {
      sewn = Math.min(STITCHES, sewn + 1);
      paint();
    },
    /** Something moves in there. */
    wiggle(long = 1.6) {
      wiggle = long;
    },
    /** @param {number} dt @param {boolean} calm @param {boolean} [asleep] */
    update(dt, calm, asleep = false) {
      t += dt;
      size += (goal - size) * (1 - Math.exp(-dt * 6));
      wiggle = Math.max(0, wiggle - dt);
      const live = calm ? 0.3 : 1;
      // It breathes; what moves inside pushes it out of round.
      const breath = Math.sin(t * 1.8) * (asleep ? 0.05 : 0.02) * live;
      const push = wiggle > 0 ? Math.sin(t * 17) * 0.09 * Math.min(1, wiggle) * live : 0;
      const k = Math.max(GONE, size);
      bones.belly.scale.set(k * (1 + push), k * (1 + breath - push * 0.6), k * (1 + push * 0.4));
    },
  };
}
