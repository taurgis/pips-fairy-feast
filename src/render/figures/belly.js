/**
 * @file The wolf's round tummy. It hangs on the middle of his back, so that it goes where he goes: sitting,
 * walking and climbing into bed. A seam shows only once it was cut, as in cloth, and is sewn with blue crosses.
 */

import { restJoints } from 'pips-engine/fox/rig.js';
import { ball, ease, finely, merge, rope, sparing } from './shapes.js';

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
/** A flat shape that bends round the patch, its ends drawn together by `point`. */
const lens = (point) => (v, u) => {
  v.x *= 1 - point * u.y ** 2;
  v.z -= (v.x ** 2 + v.y ** 2) / (2 * PALE.r);
};
/** Turns a shape that stands upright so that it lies along `UP`. */
const LEAN = [1.06, 0, 0];
const high = (i) => 0.15 - i * 0.1;
/** It is the largest round thing in the picture: corners would show. */
const FINE = [34, 24];
/** Where each stone shows as a round bulge: how far up the belly, how far to the side, and how large. */
const STONES = [[-0.1, -0.14, 0.9], [0.06, 0.15, 1], [0.14, -0.05, 1.1]];
const LUMPS = STONES.map((_, i) => `lump${i}`);
/** What moves in there pushes it out, to one side and then to the other. */
const BUMPS = ['bumpL', 'bumpR'];
// No part here may carry the name of a bone of the fox ('mouth'): the later bone would take its place.
const names = ['belly', 'gap', 'pouch', ...BUMPS, ...LUMPS, ...Array.from({ length: STITCHES }, (_, i) => `stitch${i}`)];
/** A point of the tummy's own: to the side, up the belly and out of it. */
const spot = (side, up, out) => [X + side, Y + UP[0] * up + OUT[0] * out, Z + UP[1] * up + OUT[1] * out];
/** Where fur sticks out along the sides: which side, how far up and out, and how long. Uneven, never a row. */
const TUFTS = [[1, 0.09, 0.06, 1], [1, -0.07, 0.13, 0.75], [1, -0.18, -0.03, 1.15], [-1, 0.03, 0.11, 0.9], [-1, -0.15, 0.02, 1.1]];
/** Pointed tufts that lie back along the fur. The lightest quality goes without. */
const tufts = () => (sparing() ? [] : TUFTS).map(([s, up, out, long]) => {
  const x = s * 0.34 * Math.sqrt(1 - (up ** 2 + out ** 2) / 0.33 ** 2);
  const from = spot(x * 0.94, up, out * 0.94);
  const bend = spot(x * 1.07, up - 0.03 * long, out * 1.04);
  const tip = spot(x * 1.09, up - 0.095 * long, out * 1.05);
  return rope([from, bend, tip], (t) => 0.036 * long * (1 - t) + 0.003, '#8c99a8', 4);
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
      // Open like a coat of cloth: a flat dark way in, pointed at both ends, between two soft folded edges.
      pouch: [
        ball(skin(0, 0.001), [0.125, 0.22, 0.012], '#cdd4dd', lens(0.85), LEAN),
        ball(skin(0, 0.012), [0.066, 0.18, 0.008], '#4d5468', lens(0.85), LEAN),
      ],
      gap: [ball(skin(0, -0.008), [0.035, 0.17, 0.02], '#5b6675', null, LEAN)],
    };
    STONES.forEach(([up, side, big], i) => {
      const [x, y, z] = skin(up, -0.072);
      // Round as a pebble, and no two alike.
      shapes[`lump${i}`] = [ball([x + side, y, z], [0.12 * big, 0.1 * big, 0.105 * big], '#e2e5e8', (v, u) => {
        v.multiplyScalar(1 + 0.012 * Math.sin(u.x * 4 + i * 2) * Math.cos(u.y * 3));
      }, [LEAN[0], 0, (i - 1) * 0.5])];
    });
    [-1, 1].forEach((s, i) => {
      // A head or a hand inside: the same fur, drawn tight over it.
      shapes[BUMPS[i]] = [ball(spot(s * 0.34, 0.04, 0.17), [0.18, 0.16, 0.15], '#b9c1cb')];
    });
    for (let i = 0; i < STITCHES; i++) {
      shapes[`stitch${i}`] = [0.75, -0.75].map((lean) => ball(skin(high(i), 0.014), [0.058, 0.016, 0.016], THREAD, null, [0, 0, lean]));
    }
    return all.map((name) => [name, merge(shapes[name])]);
  },
});

export const BELLY = made(names);
/** For the wolf in the wood, whose tummy never opens: triangles that would not be seen. */
export const PLAIN_BELLY = made(names.filter((name) => name !== 'pouch' && !LUMPS.includes(name) && !BUMPS.includes(name)));

/** A bone that is left out has no size. */
const GONE = 0.00001;
/** How much fuller each stone makes him. */
const HEAVY = 0.17;
/** About how long one bump takes, out and back. */
const PUSH = 1.15;

/** What the tummy of this wolf does. @param {any} bones of the wolf */
export function tummy(bones) {
  let size = 0;
  let goal = 0;
  let open = false;
  let sewn = 0;
  let wiggle = 0;
  /** How long the whole of this stirring takes, how far the bump is out now, and to which side. */
  let stirs = 0;
  let out = 0;
  let side = -1;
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
  /** How round he is to be: the stones count too. */
  const full = () => (goal ? goal + stones * HEAVY : 0);
  return {
    get size() {
      return goal;
    },
    /** Which way a bump pushes, from -1 to 1: his head rocks along. */
    get rock() {
      return side * out;
    },
    /** 0 none, 1 after one gulp, more after two. It swells, unless `at once`. */
    set(much, atOnce = false) {
      goal = much;
      if (atOnce || !much) size = full();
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
    /** How many stones are in it: each makes it fuller and shows as a round bulge. @param {number} n */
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
      stirs = long;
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
      size += (full() - size) * (1 - Math.exp(-dt * 6));
      wiggle = Math.max(0, wiggle - dt);
      const live = calm ? 0.3 : 1;
      // It breathes; what moves inside pushes it out, slowly, on one side and then on the other.
      const breath = Math.sin(t * 1.8) * (asleep ? 0.05 : 0.02) * live;
      out = 0;
      if (wiggle > 0) {
        const times = Math.max(1, Math.round(stirs / PUSH));
        const at = ((stirs - wiggle) / stirs) * times;
        side = Math.floor(at) % 2 ? 1 : -1;
        out = ease(Math.sin((at % 1) * Math.PI)) * (calm ? 0.65 : 1);
      }
      BUMPS.forEach((name, i) => {
        const bone = bones[name];
        if (!bone) return;
        const here = (i ? 1 : -1) === side ? out : 0;
        // It comes from within, so it is drawn back into him as it goes.
        bone.scale.setScalar(here > 0.02 ? 1 : GONE);
        bone.userData.x ??= bone.position.x;
        bone.position.x = bone.userData.x - (i ? 1 : -1) * (1 - here) * 0.11;
      });
      const k = Math.max(GONE, size);
      const wobble = calm ? 0 : Math.max(-0.14, Math.min(0.14, sway));
      bones.belly.scale.set(k * (1 + out * 0.1 + wobble * 0.5), k * (1 + breath - out * 0.06 - wobble), k * (1 + wobble * 0.4));
      // Heavy, it hangs a little to one side.
      const hang = Math.min(1.2, size) * 0.035;
      bones.belly.position.x = (bones.belly.userData.x ??= bones.belly.position.x) + hang * (1 + stones * 0.3) + wobble * 0.08 + side * out * 0.04;
    },
  };
}
