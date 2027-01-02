/**
 * @file Let each call: a finger on one of them and it calls for as long as the finger stays, with its whole
 * body. The cock runs out of breath and goes on anyway; Pip tries it too and squeaks. When the dog, the cat
 * and the cock have been heard, they look at each other: a band!
 */

import { shows, spot, timers } from '../../../render/stage/kit.js';
import { CALLS } from '../spots.js';

const WHO = /** @type {const} */ (['donkey', 'dog', 'cat', 'cock']);
const ASKED = /** @type {const} */ (['dog', 'cat', 'cock']);
const MOUTH = { donkey: 1.55, dog: 0.85, cat: 0.6, cock: 0.75, pip: 0.9 };
/** How long a call lasts at least, and how often a held one is heard again. */
const SHORT = 0.7;
const AGAIN = 1.25;
/** Once all three are heard, how long a child who goes on tapping has before the band begins. */
const ENOUGH = 3;

/** @param {import('../set.js').Stage} stage */
export function callsAct({ theatre, cast, sound }) {
  const { actors, fx } = cast;
  const clock = timers();
  const heard = new Set();
  /** Who is held, and for how long. @type {{ who: string, t: number, beat: number } | null} */
  let held = null;
  /** Calls that go on a moment after the finger left. */
  const ringing = new Map();
  let quiet = 0;
  let all = 0;
  let over = -1;

  const at = (who) => {
    const p = actors[who].group.position;
    return [p.x, p.y + MOUTH[who], p.z + 0.3];
  };

  const actor = (who) => /** @type {any} */ (actors[who]);

  function voice(who, long) {
    if (who === 'pip') {
      actor(who).hop(0.1);
      actor(who).say(0.4);
      sound('squeak');
    } else {
      actor(who).calling = long > 2.4 && who === 'cock' ? 0.45 : 1;
      sound(long > 2.4 && who === 'cock' ? 'wheeze' : CALLS[who]);
    }
    fx.wave(at(who), who === 'donkey' ? 0.95 : 0.6, Math.sign(Math.sin(actor(who).group.rotation.y)));
    fx.note(at(who));
  }

  function call(who) {
    voice(who, 0);
    quiet = 0;
    if (ASKED.includes(/** @type {any} */ (who))) heard.add(who);
    for (const other of WHO) if (other !== who) /** @type {any} */ (actors[other]).look(at(who));
    actors.pip.look(at(who));
  }

  const hush = (who) => {
    if (who !== 'pip') /** @type {any} */ (actors[who]).calling = 0;
  };

  function together() {
    over = 0;
    for (const who of WHO) {
      /** @type {any} */ (actors[who]).look([-0.4, 0.9, 1.5]);
      hush(who);
    }
    clock.later(0.4, () => {
      for (const who of WHO) /** @type {any} */ (actors[who]).do('nod');
      actors.pip.hop(0.14);
      actors.pip.poke(1);
      sound('chime');
    });
    clock.later(1.1, () => {
      /** @type {any} */ (actors.donkey).hop(0.12);
      /** @type {any} */ (actors.dog).do('joy');
      /** @type {any} */ (actors.cat).do('joy');
      /** @type {any} */ (actors.cock).do('flap');
    });
  }

  const under = (px, py) => theatre.nearest([...WHO, 'pip'].map((who) => {
    const p = actors[who].group.position;
    return { what: who, at: [p.x, p.y + MOUTH[who] * 0.7, p.z], r: who === 'donkey' ? 0.9 : 0.65, run() {} };
  }), px, py)?.what;

  const next = () => ASKED.find((who) => !heard.has(who)) ?? 'donkey';

  return {
    tune: true,
    get steps() {
      return 0;
    },
    get done() {
      return over >= 2.2;
    },
    start() {
      theatre.box(0.05, 1.1, 6.6, 3, [-0.2, 1.75, 6.6, 4]);
    },
    /** @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (over >= 0) return false;
      if (!down) return Boolean(held);
      const who = under(px, py);
      // A finger beside everybody lets the next one call: nobody has to aim.
      if (!who) {
        this.step();
        return true;
      }
      held = { who, t: 0, beat: AGAIN };
      call(who);
      return true;
    },
    lift() {
      if (!held) return;
      ringing.set(held.who, Math.max(0, SHORT - held.t));
      held = null;
    },
    step() {
      // All three have been heard: nothing more is needed but a moment of quiet.
      if (over >= 0 || heard.size === ASKED.length) return;
      const who = next();
      call(who);
      ringing.set(who, 0.9);
    },
    byItself() {
      this.step();
    },
    coach() {
      if (over >= 0 || held) return null;
      const who = next();
      const p = actors[who].group.position;
      return { kind: 'hold', at: [spot(theatre, [p.x, p.y + MOUTH[who] * 0.7, p.z], 0.55)] };
    },
    help() {
      shows(actors.pip, at(next()), sound);
      /** @type {any} */ (actors[next()]).do('nod');
    },
    update(dt) {
      clock.update(dt);
      if (over >= 0) {
        over += dt;
        return;
      }
      if (held) {
        held.t += dt;
        if (held.t >= held.beat) {
          held.beat += AGAIN;
          voice(held.who, held.t);
        }
      }
      for (const [who, left] of ringing) {
        if (left - dt > 0) ringing.set(who, left - dt);
        else {
          ringing.delete(who);
          if (held?.who !== who) hush(who);
        }
      }
      if (heard.size === ASKED.length && !held) {
        all += dt;
        quiet = ringing.size ? 0 : quiet + dt;
        if (quiet > 1.2 || all > ENOUGH) together();
      }
    },
    stop() {
      clock.clear();
      held = null;
    },
  };
}
