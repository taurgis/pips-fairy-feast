/**
 * @file Stones in the wolf: the child picks one up and drops it in. It hangs heavily from the finger and
 * falls: bonk, his tummy takes its shape and the bed creaks, each one deeper. At the last the legs of the bed
 * bend and Pip is bounced off.
 */

import { STONES } from '../game-props.js';
import { ease, spot } from './finger.js';

/** Where the stones lie beside the bed, small to huge. */
export const PILE = [[-1.25, 0.55], [-0.65, 0.8], [0.12, 0.7]];
/** Where the tummy is, and the depth of what is carried over it. */
const MOUTH = [-2.68, 1.78, -1.05];
/** How long a stone takes through the air, and the end. */
const FALL = 0.62;
const END = 1.8;

/** @param {import('../set.js').Stage} stage */
export function stonesAct({ theatre, cast, places, sound }) {
  const { wolf, pip, red } = cast.actors;
  const { stones } = cast.things;
  const { room } = places;
  const inside = [false, false, false];
  const home = (i) => [PILE[i][0], STONES[i] * 0.75, PILE[i][1]];
  /** Where each is, and how fast it goes while carried. */
  const at = [0, 1, 2].map(home);
  let held = null;
  let flight = null;
  let steps = 0;
  let after = -1;

  const next = () => inside.findIndex((one) => !one);
  const put = (i) => stones.bones[i].position.set(at[i][0], at[i][1], at[i][2]);

  function drop(i) {
    if (i < 0 || inside[i] || flight) return;
    inside[i] = true;
    held = null;
    flight = { i, t: 0, from: [...at[i]] };
    pip.look(MOUTH);
    red.look(MOUTH);
  }

  function bonk(i) {
    stones.bones[i].scale.setScalar(0.00001);
    steps += 1;
    wolf.belly.stones(steps);
    wolf.belly.bounce(1 + steps * 0.3);
    room.dip(0.55 + steps * 0.2, steps === 3 ? 0.55 : steps * 0.08);
    room.cover(cast.lumps.lying(steps), 0);
    sound('thud');
    sound(steps === 3 ? 'planks' : 'creak');
    // He smacks his lips in his sleep.
    wolf.say(0.5 + steps * 0.15);
    red.do(steps === 3 ? 'laugh' : 'nod');
    if (steps === 3) {
      // The bed gives so much that Pip is bounced off it.
      cast.go.pip.leap(0.85, 1.35, 0, -1.5, 1.2, 0.8);
      after = 0;
    }
  }

  return {
    get steps() {
      return steps;
    },
    get done() {
      return after >= END;
    },
    start() {
      stones.object.visible = true;
      [0, 1, 2].forEach((i) => {
        stones.bones[i].scale.setScalar(1);
        put(i);
      });
      theatre.box(-1.3, 1.45, 5, 3.6, [-1.35, 1.45, 3.6, 3.6]);
      sound('thud');
    },
    /** @param {number} x @param {number} y @param {boolean} down */
    touch(x, y, down) {
      if (down) {
        held = null;
        const things = [0, 1, 2].map((i) => ({ at: at[i], r: 0.75, what: 'stone', run: () => {
          held = { i, x, y, moved: false, to: [...at[i]] };
          sound('pop');
        } })).filter((_, i) => !inside[i]);
        // A tap on his tummy is as good: the next stone flies in.
        things.push({ at: MOUTH, r: 1.3, what: 'tummy', run: () => drop(next()) });
        if (flight) return false;
        theatre.nearest(things, x, y)?.run();
        return Boolean(held || flight);
      }
      if (!held) return false;
      if (Math.hypot(x - held.x, y - held.y) > 14) held.moved = true;
      const [wx, wy] = theatre.atDepth(x, y, MOUTH[2] + 0.7);
      held.to = [wx, Math.max(STONES[held.i] * 0.75, wy), MOUTH[2] + 0.7];
      return true;
    },
    lift() {
      if (!held) return;
      // Let go anywhere after carrying it, or just tapped: it goes in. A finger never has to aim.
      drop(held.i);
    },
    step() {
      drop(next());
    },
    byItself() {
      drop(next());
    },
    coach() {
      const i = next();
      if (held || flight || after >= 0 || i < 0) return null;
      const from = spot(theatre, at[i], 0.35);
      const to = spot(theatre, MOUTH, 0.4);
      return { kind: 'drag', at: [from], to: { x: to.x, y: to.y }, via: { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - 60 } };
    },
    help() {
      const i = next();
      if (i < 0) return;
      red.look(at[i]);
      red.do('point', { lift: 0.9 });
      sound('soft');
    },
    update(dt) {
      if (held) {
        // Heavy: it trails behind the finger, and swings.
        const k = 1 - Math.exp(-dt * (9 - held.i * 2));
        for (let c = 0; c < 3; c += 1) at[held.i][c] += (held.to[c] - at[held.i][c]) * k;
        put(held.i);
        stones.bones[held.i].rotation.z = theatre.calm ? 0 : (held.to[0] - at[held.i][0]) * 0.8;
      }
      if (flight) {
        flight.t += dt;
        const u = Math.min(1, flight.t / FALL);
        const { i, from } = flight;
        // Up and over, then it falls ever faster.
        const rise = Math.max(from[1], MOUTH[1] + 0.9) - from[1];
        at[i][0] = from[0] + (MOUTH[0] - from[0]) * ease(u * 1.15);
        at[i][2] = from[2] + (MOUTH[2] - from[2]) * ease(u * 1.15);
        at[i][1] = from[1] + (u < 0.55 ? rise * ease(u / 0.55) : rise - (rise + from[1] - MOUTH[1]) * ((u - 0.55) / 0.45) ** 2);
        put(i);
        stones.bones[i].rotation.z = u * 2.2;
        if (u >= 1) {
          flight = null;
          bonk(i);
        }
      }
      if (after >= 0) {
        const was = after;
        after += dt;
        if (was < 0.9 && after >= 0.9) {
          pip.setPose('cheer');
          red.do('laugh');
        }
        if (was < END && after >= END) pip.setPose(null);
      }
    },
    stop() {
      stones.object.visible = false;
    },
  };
}
