/**
 * @file The wolf's round tummy. It hangs on the middle of his back, so that it goes where he goes: sitting,
 * walking and climbing into bed. A seam shows only once it was cut, as in cloth, and is sewn with blue crosses.
 */

import { restJoints } from 'pips-engine/fox/rig.js';
import { ball, block, finely, loop, merge, sparing } from './shapes.js';

const STITCHES = 4;
/** Blue, never red: a red seam on a tummy looks like a wound. */
const THREAD = '#2f6fd0';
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
const high = (i) => 0.15 - i * 0.1;
/** It is the largest round thing in the picture: corners would show. */
const FINE = [34, 24];
/** Where the corners of each stone show through: how far up the belly, and how far to the side. */
const STONES = [[-0.08, -0.13, 0.8], [0.07, 0.13, 0.95], [0.12, -0.04, 1.1]];
const LUMPS = STONES.map((_, i) => `lump${i}`);
// No part here may carry the name of a bone of the fox ('mouth'): the later bone would take its place.
const names = ['belly', 'gap', 'pouch', ...LUMPS, ...Array.from({ length: STITCHES }, (_, i) => `stitch${i}`)];
/** Fur that sticks out round the edge of the tummy, as tufts. */
const tufts = () => Array.from({ length: sparing() ? 0 : 18 }, (_, i) => {
  const a = (i / 18) * Math.PI * 2;
  const [c, sn] = [Math.cos(a), Math.sin(a)];
  const at = [X + c * 0.335, Y + OUT[0] * sn * 0.27 + UP[0] * 0.02, Z + OUT[1] * sn * 0.27 + sn * 0.05];
  // So small that the fewest faces do.
  return ball(at, [0.048, 0.029, 0.029], '#8c99a8', null, [-sn * 0.9, 0, a], [6, 5]);
});

/** The tummy, with or without what only the stones of the tale show. */
const made = (all) => ({
  bones: all.map((name) => ({ name, parent: name === 'belly' ? 'mid' : 'belly', at: AT })),
  parts: () => {
    const shapes = {
      belly: [
        ball([X, Y, Z], [0.34, 0.31, 0.34], '#7f8c9d', null, null, finely(FINE)),
        ball([X, Y + OUT[0] * PALE.out, Z + OUT[1] * PALE.out], [PALE.r, PALE.r, PALE.r], '#eef0ee', null, null, finely(FINE)),
        ...tufts(),
      ],
      // Open like a bag: a dark way in with a soft rim, as of cloth.
      pouch: [
        ball(skin(0, -0.004), [0.13, 0.15, 0.025], '#4d5468', null, LEAN),
        loop(skin(0, 0.004), 0.14, 0.028, '#eef0ee', { rot: [LEAN[0], 0, 0] }),
      ],
      gap: [ball(skin(0, -0.008), [0.035, 0.17, 0.02], '#5b6675', null, LEAN)],
    };
    STONES.forEach(([up, side, big], i) => {
      const [x, y, z] = skin(up, -0.04);
      shapes[`lump${i}`] = [block([x + side, y, z], [0.19 * big, 0.17 * big, 0.17 * big], '#eef0ee', 0.04, [0.5 + i, i * 0.8, 0.4 - i * 0.5])];
    });
    for (let i = 0; i < STITCHES; i++) {
      shapes[`stitch${i}`] = [0.75, -0.75].map((lean) => ball(skin(high(i), 0.014), [0.058, 0.016, 0.016], THREAD, null, [0, 0, lean]));
    }
    return all.map((name) => [name, merge(shapes[name])]);
  },
});

export const BELLY = made(names);
/** For the wolf in the wood, whose tummy never opens: triangles that would not be seen. */
export const PLAIN_BELLY = made(names.filter((name) => name !== 'pouch' && !LUMPS.includes(name)));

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
  let gaping = false;
  let stones = 0;
  /** The wobble of something heavy and soft after a move: a spring of its own. */
  let sway = 0;
  let swayBy = 0;
  const paint = () => {
    bones.gap.scale.setScalar(open && !sewn && !gaping ? 1 : GONE);
    bones.pouch?.scale.setScalar(gaping ? 1 : GONE);
    LUMPS.forEach((name, i) => bones[name]?.scale.setScalar(i < stones ? 1 : GONE));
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
    /** Open like a bag, for stones to go in and come out. @param {boolean} on */
    gape(on) {
      gaping = on;
      paint();
    },
    /** How many stones are in it: their corners show through. @param {number} n */
    stones(n) {
      stones = n;
      paint();
    },
    /** A push from outside or a move: it wobbles and comes to rest. */
    bounce(much = 1) {
      swayBy += 2.4 * much;
    },
    sew() {
      sewn = Math.min(STITCHES, sewn + 1);
      paint();
    },
    /** Something moves in there. */
    wiggle(long = 1.6) {
      wiggle = long;
    },
    /** @param {number} dt @param {boolean} calm @param {boolean} [asleep] @param {number} [moved] how far he went */
    update(dt, calm, asleep = false, moved = 0) {
      t += dt;
      swayBy += Math.min(0.4, moved) * 9;
      for (let left = Math.min(dt, 0.1); left > 0; left -= 0.008) {
        const step = Math.min(left, 0.008);
        swayBy += (-160 * sway - 6 * swayBy) * step;
        sway += swayBy * step;
      }
      size += (goal - size) * (1 - Math.exp(-dt * 6));
      wiggle = Math.max(0, wiggle - dt);
      const live = calm ? 0.3 : 1;
      // It breathes; what moves inside pushes it out of round.
      const breath = Math.sin(t * 1.8) * (asleep ? 0.05 : 0.02) * live;
      const push = wiggle > 0 ? Math.sin(t * 17) * 0.09 * Math.min(1, wiggle) * live : 0;
      const k = Math.max(GONE, size);
      const wobble = calm ? 0 : Math.max(-0.14, Math.min(0.14, sway));
      bones.belly.scale.set(k * (1 + push + wobble * 0.5), k * (1 + breath - push * 0.6 - wobble), k * (1 + push * 0.4 + wobble * 0.4));
      // Heavy, it hangs a little to one side.
      const hang = Math.min(1.2, size) * 0.035;
      bones.belly.position.x = (bones.belly.userData.x ??= bones.belly.position.x) + hang * (1 + stones * 0.3) + wobble * 0.08;
    },
  };
}
