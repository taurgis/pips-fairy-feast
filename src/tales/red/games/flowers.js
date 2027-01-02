/**
 * @file Three flowers: the child pulls each one up. It stretches like elastic, comes loose with a plop and
 * hops into the basket, and bees go along. Each sits deeper, and at the third her hood slides over her eyes
 * and Pip sneezes from the pollen. Meanwhile the wolf slinks away, one trunk for each flower.
 */

import { TALL } from '../game-props.js';
import { ease, spot } from './finger.js';

/** Where the three tall flowers stand, and how far a finger has to pull each, in units. */
const SPOTS = [[-0.35, 0, 1.55], [0.7, 0, 1.35], [1.75, 0, 1.55]];
const NEEDS = [0.45, 0.65, 0.85];
/** Where the basket waits, open, beside her. */
const BASKET = [-1.0, 0.2, 1.85];
/** Two steps off the path, into the grass. */
const RED_AT = [-1.6, 1.65];
/** Where the wolf slinks to, one stretch for each flower: behind a trunk, further off, and gone. */
const AWAY = [[[3.05, -1.2], [2.75, -2.25]], [[3.9, -3.4], [4.75, -5]], [[6.8, -5.4], [9.5, -6.4], [13, -7.5]]];
/** How long a flower flies, and how long the end takes. */
const FLIGHT = 0.75;
const END = 4.2;

/** @param {import('../set.js').Stage} stage */
export function flowersAct({ theatre, cast, sound }) {
  const { red, pip, wolf } = cast.actors;
  const { tall, bees } = cast.things;
  const up = [false, false, false];
  /** The stretch of each, its speed, and its lean. */
  const sway = SPOTS.map(() => ({ at: 0, speed: 0, to: 0, lean: 0, leanTo: 0, tugs: 0, grown: 0 }));
  let steps = 0;
  let held = null;
  let flying = null;
  let after = -1;
  let t = 0;
  let hint = 0;

  const next = () => up.findIndex((one) => !one);
  const top = (i) => [SPOTS[i][0], TALL * (1 + sway[i].at * 0.3), SPOTS[i][2]];

  function pluck(i) {
    if (i < 0 || up[i] || flying) return false;
    up[i] = true;
    held = null;
    hint = 0;
    pip.setPose(null);
    pip.look(null);
    sound('pop');
    red.look(top(i));
    red.hop(0.06);
    flying = { i, t: 0, from: [SPOTS[i][0], 0, SPOTS[i][2]] };
    bees.round(() => tall.head(i));
    steps += 1;
    // The wolf slinks off while nobody looks: low, ears flat, one trunk further.
    wolf.feel('sulk');
    // The last stretch quicker: he is gone before Pip asks where he is.
    cast.go.wolf.go(AWAY[steps - 1], 2.2, steps < 3 ? 1.35 : 2.4);
    return true;
  }

  function land(i) {
    tall.show(i, false);
    cast.basket.flower(i);
    sound('soft');
    bees.round(() => [BASKET[0], BASKET[1] + 0.35, BASKET[2]]);
    if (steps === 3) after = 0;
  }

  return {
    get steps() {
      return steps;
    },
    get done() {
      return after >= END;
    },
    start() {
      cast.go.pip.go([[-2.95, 0.85]], 0.7, 1.6);
      cast.go.red.go([[RED_AT[0], RED_AT[1]]], 0.35, 1.5);
      // The basket down beside her, open.
      red.held = null;
      cast.basket.removeFromParent();
      red.group.parent.add(cast.basket);
      cast.basket.position.set(...BASKET);
      cast.basket.rotation.set(0, 0.4, 0);
      cast.basket.visible = true;
      tall.object.visible = true;
      SPOTS.forEach((s, i) => {
        tall.show(i, true);
        tall.set(i, s, 0.01, 0);
      });
      theatre.box(-0.3, 1.02, 6, 3.3, [-0.65, 1, 5.8, 3.4]);
      sound('boing');
    },
    /** @param {number} x @param {number} y @param {boolean} down */
    touch(x, y, down) {
      if (down) {
        held = null;
        const things = SPOTS.map((_, i) => ({ at: [SPOTS[i][0], TALL * 0.75, SPOTS[i][2]], r: 0.85, what: 'flower', run: () => {
          // How large a unit is here, taken once: the flower moves while it is pulled.
          held = { i, x, y, moved: false, unit: spot(theatre, top(i)).unit };
        } })).filter((_, i) => !up[i]);
        theatre.nearest(things, x, y)?.run();
        return Boolean(held);
      }
      if (!held) return false;
      const { unit } = held;
      const pull = Math.max(0, (held.y - y) / unit) / NEEDS[held.i];
      if (Math.hypot(x - held.x, y - held.y) > 10) held.moved = true;
      const one = sway[held.i];
      one.to = Math.min(1.15, pull);
      one.leanTo = Math.max(-0.35, Math.min(0.35, -(x - held.x) / unit * 0.35));
      // A little short of where the hand went is far enough.
      if (pull >= 0.8) pluck(held.i);
      return true;
    },
    lift() {
      if (!held) return;
      const one = sway[held.i];
      // A tap or a pull that was too short is a tug: it springs back. After a few it comes loose.
      one.tugs += 1;
      if (!held.moved) one.speed += 7;
      sound('creak');
      if (one.tugs >= 3) pluck(held.i);
      one.to = 0;
      one.leanTo = 0;
      held = null;
    },
    step() {
      pluck(next());
    },
    byItself() {
      pluck(next());
    },
    coach() {
      if (flying || steps >= 3) return null;
      const i = next();
      const at = up.map((gone, k) => (gone ? null : spot(theatre, top(k), 0.3))).filter(Boolean);
      const first = spot(theatre, top(i), 0.3);
      return { kind: 'drag', at, to: { x: first.x, y: first.y - first.unit * NEEDS[i] } };
    },
    help() {
      const i = next();
      if (i < 0) return;
      pip.look(top(i));
      pip.setPose('point');
      sway[i].speed += 5;
      sound('soft');
      hint = 1.6;
    },
    update(dt) {
      t += dt;
      hint = Math.max(0, hint - dt);
      sway.forEach((one, i) => {
        if (up[i]) return;
        one.grown = Math.min(1, one.grown + dt * 1.6);
        const to = held?.i === i ? one.to : 0;
        for (let s = 0; s < 4; s += 1) {
          const d = Math.min(dt, 0.1) / 4;
          one.speed += (200 * (to - one.at) - 9 * one.speed) * d;
          one.at += one.speed * d;
        }
        one.lean += ((held?.i === i ? one.leanTo : Math.sin(t * 1.3 + i * 2) * 0.05) - one.lean) * Math.min(1, dt * 12);
        const grow = theatre.calm ? 1 : 1 - (1 - ease(one.grown)) ** 2 + Math.sin(one.grown * Math.PI) * 0.14;
        tall.set(i, SPOTS[i], Math.max(0.01, grow) * (1 + one.at * 0.3), one.lean);
      });
      if (flying) {
        flying.t += dt;
        const k = ease(flying.t / FLIGHT);
        const { i, from } = flying;
        const x = from[0] + (BASKET[0] - from[0]) * k;
        const y = from[1] + (BASKET[1] - TALL * 0.45 * k - from[1]) * k + Math.sin(k * Math.PI) * 1.2;
        const z = from[2] + (BASKET[2] - from[2]) * k;
        tall.set(i, [x, y, z], 1 - 0.55 * k, k * 2.6);
        tall.show(i, true, 1 - 0.55 * k);
        if (flying.t >= FLIGHT) {
          flying = null;
          land(i);
        }
      }
      bees.update(dt);
      if (after < 0) return;
      const was = after;
      after += dt;
      const at = (when) => was < when && after >= when;
      if (at(0.3)) {
        // The pollen: her hood slides over her eyes and Pip has to sneeze.
        red.over = 1;
        pip.look([RED_AT[0] + 1, 1.5, 3]);
        sound('soft');
      }
      if (at(0.9)) pip.setPose('think');
      if (at(1.4)) {
        cast.sneeze();
        red.hop(0.12);
      }
      if (at(2.1)) {
        red.over = 0;
        red.do('gasp');
        pip.setPose(null);
      }
      if (at(2.9)) {
        bees.round(null);
        cast.held(red);
        red.do('smell');
        pip.look(null);
        wolf.feel('calm');
      }
    },
    stop() {
      bees.round(null);
      tall.object.visible = false;
      red.over = 0;
    },
  };
}
