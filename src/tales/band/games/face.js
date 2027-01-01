/**
 * @file A face in the pumpkin: Pip cuts one eye, and every stroke of the child becomes the other eye or the
 * mouth, rounded off, so that it is always a friendly face. Light falls out of it at once, and it is kept.
 */

import { eyeCut, mouthCut, PLAIN_FACE, skin } from '../../../render/figures/pumpkin.js';
import { spot, timers } from '../../../render/stage/kit.js';
import { CARVE } from '../spots.js';

/** The size of the pumpkin on its stump, and how high it stands. */
const SIZE = 0.72;
const UP = 0.46;
/** What Pip pulls, by the kind of mouth. */
const MIRRORED = /** @type {const} */ (['cheer', 'oops', 'shake', 'oops']);

/** What a stroke is taken for, from its points on the front of the pumpkin. @param {number[][]} points */
export function reading(points) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const wide = Math.max(...xs) - Math.min(...xs);
  const high = Math.max(...ys) - Math.min(...ys);
  const x = xs.reduce((a, b) => a + b, 0) / xs.length;
  const y = ys.reduce((a, b) => a + b, 0) / ys.length;
  const long = points.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]) : 0), 0);
  const [first, last] = [points[0], points[points.length - 1]];
  const closed = long > 0.2 && Math.hypot(first[0] - last[0], first[1] - last[1]) < long * 0.25;
  // How often it turns from going up to going down.
  let turns = 0;
  let way = 0;
  for (let i = 1; i < points.length; i += 1) {
    const d = points[i][1] - points[i - 1][1];
    if (Math.abs(d) < 0.008) continue;
    const now = Math.sign(d);
    if (way && now !== way) turns += 1;
    way = now;
  }
  if (y > 0.38) {
    // An eye: a triangle has a point or two, happy eyes are flat, and a ring or a dab is round.
    const kind = closed && turns <= 2 ? 0 : high < wide * 0.55 ? 2 : turns >= 1 ? 1 : 0;
    return { part: x < 0 ? 0 : 1, kind };
  }
  const mouth = closed ? (high > wide * 0.6 ? 3 : 1) : turns >= 3 ? 2 : high > wide * 0.5 ? 1 : 0;
  return { part: 2, kind: mouth, wide: Math.round(Math.min(1, wide / 0.55) * 99) };
}

/** @param {import('../set.js').Stage} stage */
export function faceGame({ theatre, cast, sound, kept }) {
  const { pip } = /** @type {any} */ (cast.actors);
  const { fx, carved } = cast;
  const clock = timers();
  const face = [...PLAIN_FACE];
  /** Which of the three are cut: left eye, right eye, mouth. */
  const cuts = [null, null, null];
  let stroke = null;
  let done = -1;

  /** A finger on the front of the pumpkin, in its own measure. */
  function on(px, py) {
    const [x, y] = theatre.atDepth(px, py, CARVE[1] + skin(0, 0.36) * SIZE);
    return [(x - CARVE[0]) / SIZE, (y - UP) / SIZE];
  }

  const middle = () => [CARVE[0], UP + 0.36 * SIZE, CARVE[1] + 0.4];

  function put(part, kind, wide = face[3]) {
    const shape = part === 2 ? mouthCut(kind, wide) : eyeCut(part ? 1 : -1, kind);
    if (cuts[part]) carved.remove(cuts[part]);
    cuts[part] = shape;
    carved.add(shape);
    face[part] = kind;
    if (part === 2) face[3] = wide;
    sound('carve');
    const at = middle();
    fx.spark([at[0] + (part === 2 ? 0 : part ? 0.1 : -0.1), at[1] + (part === 2 ? -0.1 : 0.1), at[2] + 0.2], 6);
    if (cuts[1] && cuts[2] && done < 0) finish();
  }

  function finish() {
    done = 0;
    kept.keep([...face]);
    clock.later(0.5, () => {
      // He pulls the face of the pumpkin: round mouths surprise him, a crooked one shakes him.
      pip.setPose(MIRRORED[face[2]]);
      pip.hop(0.14);
      sound('chime');
      fx.spark([CARVE[0], UP + 0.5, CARVE[1] + 0.5], 10);
    });
  }

  return {
    get done() {
      return done >= 2;
    },
    start() {
      // Pip stays in the picture: he pulls the same face.
      theatre.box(CARVE[0] - 0.5, 0.95, 3.4, 2.3, [CARVE[0] - 0.55, 0.95, 2.7, 2.6]);
      pip.look(middle());
      clock.later(0.7, () => {
        pip.setPose('point');
        put(0, 1);
      });
      clock.later(1.5, () => pip.setPose(null));
    },
    /** @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (done >= 0 || !cuts[0]) return false;
      if (down) {
        const s = spot(theatre, middle(), 0.6);
        // Beside the pumpkin Pip cuts what is still missing.
        if (Math.hypot(px - s.x, py - s.y) > s.r * 1.5) {
          this.step();
          return true;
        }
        stroke = [on(px, py)];
        return true;
      }
      if (!stroke) return false;
      const p = on(px, py);
      const q = stroke[stroke.length - 1];
      if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.015) {
        stroke.push(p);
        const at = middle();
        fx.spark([CARVE[0] + p[0] * SIZE, UP + p[1] * SIZE, at[2] + 0.12], 1);
      }
      return true;
    },
    lift() {
      if (!stroke) return;
      const { part, kind, wide } = reading(stroke);
      const dab = stroke.length < 3;
      stroke = null;
      // A mere tap on what is cut already does not cut it anew: it finishes the face.
      if (dab && cuts[part]) this.step();
      else put(part, kind, wide);
    },
    step() {
      if (!cuts[0]) put(0, 1);
      else if (!cuts[1]) put(1, 1);
      else if (!cuts[2]) put(2, 0, 50);
    },
    coach() {
      if (done >= 0 || stroke || !cuts[0]) return null;
      const s = spot(theatre, middle(), 0.35);
      if (!cuts[1]) return { kind: 'tap', at: [{ ...s, x: s.x + s.unit * 0.11, y: s.y - s.unit * 0.08 }] };
      return { kind: 'drag', at: [{ ...s, x: s.x - s.unit * 0.15, y: s.y + s.unit * 0.1 }], to: { x: s.x + s.unit * 0.15, y: s.y + s.unit * 0.1 } };
    },
    help() {
      pip.setPose('point');
      pip.poke(1);
      sound('soft');
    },
    update(dt) {
      clock.update(dt);
      if (done >= 0) done += dt;
    },
    stop() {
      clock.clear();
      stroke = null;
      // Whatever was not drawn yet is as in the sketch.
      if (done < 0 && cuts[0]) kept.keep([...face]);
    },
  };
}
