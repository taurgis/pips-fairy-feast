/**
 * @file Draw straws: three stick out of a fist that trembles, and each comes out along with the finger. The
 * first is long; the second does not stop, and out comes a sock; everybody looks at the last, and it is so
 * short that it is hardly seen. The other two push the small robber forward, very friendly.
 */

import { clamp, shows, spot, timers } from '../../../render/stage/kit.js';
import { HIDERS } from '../places/bush.js';

const FIST = Object.freeze([0.05, 1.05, 0.6]);
/** Across the fist, from left to right, and how much of each shows before it is drawn. */
const ACROSS = [-0.16, 0, 0.16];
const OUT = 0.24;
/** How long each comes out, in the order in which they are drawn. */
const LENGTHS = [0.85, 1.25, 0.02];

/** @param {import('../set.js').Stage} stage */
export function strawsAct({ theatre, cast, sound }) {
  const { actors, items } = cast;
  const { big, thin, small, pip } = /** @type {any} */ (actors);
  const clock = timers();
  /** Which place each drawn straw had, and how far each is out. */
  const drawn = [];
  const pull = [0, 0, 0];
  let finger = null;
  let time = 0;
  let after = -1;

  const top = (i) => [FIST[0] + ACROSS[i], FIST[1] + 0.2 + OUT, FIST[2]];
  const length = () => LENGTHS[drawn.length];

  /** The straw in this place comes free. */
  function free(i) {
    const n = drawn.length;
    const straw = items.straws[i];
    straw.scale.y = OUT + length();
    drawn.push(i);
    finger = null;
    sound(n === 2 ? 'squeak' : 'whoosh');
    const to = [{ x: -1.5, y: 0.9, z: 0.1 }, { x: 0.9, y: 0.9, z: 0.15 }, { x: 1.35, y: 1.15, z: -0.3 }][n];
    clock.later(0.35, () => cast.arc(straw.position, to, 0.5, 0.4));
    if (n === 1) {
      cast.drop(items.sock, [FIST[0] + ACROSS[i], FIST[1] + 0.3, FIST[2]]);
      clock.later(0.1, () => {
        cast.arc(items.sock.position, { x: 0.6, y: 0.1, z: 1.1 }, 0.7, 0.9);
        big.do('laugh');
        sound('giggle');
      });
    }
    if (n === 2) end();
  }

  function end() {
    after = 0;
    clock.later(0.5, () => {
      for (const one of [big, thin]) one.look([HIDERS[2][0], 1.2, HIDERS[2][1]]);
      small.do('shake');
    });
    clock.later(1.4, () => {
      big.do('wave');
      thin.do('wave');
      cast.go.small.go([[HIDERS[2][0] + 0.75, 0.15]], 0.25, 0.9);
      small.sit = false;
      sound('soft');
    });
    clock.later(2.2, () => small.do('gasp'));
  }

  return {
    get steps() {
      return 0;
    },
    get done() {
      return after >= 3;
    },
    start() {
      theatre.box(0.2, 1.35, 5, 2.8, [0.35, 1.4, 4.2, 3.4]);
      cast.drop(items.fist, FIST.slice());
      cast.arc(items.fist.position, { x: FIST[0], y: FIST[1], z: FIST[2] }, 0.01, 0);
    },
    /** @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (after >= 0) return false;
      if (down) {
        const hit = theatre.nearest([0, 1, 2].filter((i) => !drawn.includes(i)).map((i) => ({ what: String(i), at: top(i), r: 0.5, run() {} })), px, py);
        // A finger beside the straws draws one too.
        if (!hit) {
          this.step();
          return true;
        }
        finger = { i: Number(hit.what), y: py };
        sound('creak');
        return true;
      }
      if (!finger) return false;
      const { unit } = spot(theatre, top(finger.i));
      pull[finger.i] = clamp(pull[finger.i] + (finger.y - py) / unit, 0, length());
      finger.y = py;
      if (pull[finger.i] >= length() * 0.92) free(finger.i);
      return true;
    },
    lift() {
      // A tap draws it too, so that nobody has to manage two ways.
      if (finger && pull[finger.i] < 0.1) {
        const { i } = finger;
        pull[i] = length();
        free(i);
      }
      finger = null;
    },
    step() {
      const i = [0, 1, 2].find((n) => !drawn.includes(n));
      if (i === undefined) return;
      pull[i] = length();
      free(i);
    },
    byItself() {
      this.step();
    },
    coach() {
      if (after >= 0 || finger) return null;
      const i = [1, 0, 2].find((n) => !drawn.includes(n)) ?? 1;
      const at = spot(theatre, top(i), 0.35);
      return { kind: 'drag', at: [at], to: { x: at.x, y: at.y - at.unit * 0.9 } };
    },
    help() {
      shows(pip, [FIST[0], FIST[1] + 0.4, FIST[2]], sound);
    },
    update(dt) {
      time += dt;
      clock.update(dt);
      if (after >= 0) after += dt;
      const shake = theatre.calm || after >= 0 ? 0 : Math.sin(time * 27) * 0.012;
      items.fist.position.x = FIST[0] + shake;
      items.straws.forEach((straw, i) => {
        // A drawn one has flown off; the others show their tip and what has been pulled out.
        if (drawn.includes(i)) return;
        straw.visible = true;
        straw.position.set(FIST[0] + ACROSS[i] + shake, FIST[1] + 0.13, FIST[2] - 0.02);
        straw.scale.set(1, OUT + pull[i], 1);
      });
    },
    stop() {
      clock.clear();
      finger = null;
    },
  };
}
