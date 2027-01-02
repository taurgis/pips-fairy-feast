/**
 * @file Draw straws: three stick out of a fist that trembles, and each comes out along with the finger. The
 * first is long; the second does not stop, and out comes a sock; everybody looks at the last, and it is so
 * short that it is hardly seen. The other two push the small robber forward, very friendly.
 *
 * The thin one has the fist with the straws, and his own stays in it. Every arm comes up out of the leaves
 * under its owner's chin. The two long straws stay up to the end, so that the little one's can be compared
 * with them.
 */

import { Vector3 } from 'three';
import { clamp, shows, spot, timers } from '../../../render/stage/kit.js';
import { HIDERS } from '../places/bush.js';

/** Over the bush, just in front of the thin one, whose arm it is. */
const FIST = Object.freeze([0.05, 1.12, -0.12]);
/** Across the fist, from left to right, and how much of each shows before it is drawn. */
const ACROSS = [-0.11, 0, 0.11];
const OUT = 0.17;
/** How much more of each comes out, in the order in which they are drawn: the last is hardly anything. */
const LENGTHS = [0.4, 0.5, 0.06];
/** Where each holds the straw he drew: the big one and the small one, in front of the chest. */
const HELD = Object.freeze({ 0: [-1.08, 0.94, -0.2], 2: [1.2, 0.96, -0.2] });
const GRIP = Object.freeze({ 0: 0, 2: 1 });
/** The small one's arm, forward and bent, so that he holds his straw before his jacket. */
const SHOWS = Object.freeze({ upLx: 1.35, elL: 1.45, headY: -0.25 });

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
    if (n === 1) {
      // The thin one's own: it stands high in his fist, where the sock has left it.
      cast.arc(straw.position, { x: straw.position.x, y: FIST[1] + 0.15, z: straw.position.z }, 0.3, 0.1);
      cast.drop(items.sock, [FIST[0] + ACROSS[i], FIST[1] + 0.3, FIST[2]]);
      clock.later(0.1, () => {
        // It drops low, past nobody's face.
        cast.arc(items.sock.position, { x: 0.55, y: 0.08, z: 0.75 }, 0.6, 0.12);
        big.do('laugh');
        sound('giggle');
      });
    } else {
      const [hx, hy, hz] = HELD[n];
      cast.drop(items.grips[GRIP[n]], HELD[n].slice());
      clock.later(0.35, () => cast.arc(straw.position, { x: hx, y: hy + 0.08, z: hz + 0.05 }, 0.5, 0.25));
    }
    if (n === 2) end();
  }

  /** Keeps a straw in the small one's hand, standing straight up however he holds his arm. */
  function carries(straw) {
    const at = new Vector3();
    straw.scale.y = 0.3;
    straw.rotation.set(0, 0, 0);
    cast.posed(() => {
      small.hand.updateWorldMatrix(true, false);
      straw.parent?.worldToLocal(small.hand.getWorldPosition(at));
      straw.position.set(at.x, at.y, at.z + 0.06);
    });
  }

  function end() {
    after = 0;
    clock.later(0.5, () => {
      for (const one of [big, thin]) one.look([HIDERS[2][0], 1.2, HIDERS[2][1]]);
      small.do('shake');
    });
    clock.later(2.4, () => {
      // The little one takes his along, upright in his own hand; the long ones stay where all can see them.
      items.grips[GRIP[2]].visible = false;
      carries(items.straws[drawn[2]]);
      small.want = SHOWS;
      big.do('laugh');
      thin.do('laugh');
      // Up he gets, and round the end of the bush, not through it.
      cast.go.small.go([[2.95, -0.85], [2.85, -0.05], [HIDERS[2][0] + 0.75, 0.2]], -0.35, 1.6);
      small.sit = false;
      sound('soft');
    });
    clock.later(4.4, () => small.do('gasp'));
  }

  return {
    get steps() {
      return 0;
    },
    get done() {
      return after >= 5.2;
    },
    start() {
      theatre.box(0.2, 1.35, 5, 2.8, [0.45, 1.4, 5.4, 3.7]);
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
      // From his crouch onto his feet as he goes.
      const me = cast.go.small.me;
      if (after >= 2.4 && me.y < 0) me.y = Math.min(0, me.y + dt * 0.7);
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
