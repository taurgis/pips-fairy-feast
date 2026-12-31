/**
 * @file Let him blow: a finger held on the wolf, and he draws breath, rounder and rounder. Let go, or wait,
 * and he blows. At the house of straw once, and the straw flies; at the house of stone as often as the child
 * likes, and it does not move: he gets red in the face and has to sit down.
 */

import { HOUSE } from './places/yard.js';

/** How long he can draw breath before he has to let it out, how short a hold counts, and how long he blows. */
const FULL = 2.6;
const SHORT = 0.55;
const BLOW = 1.2;
/** At the house of stone the game lasts about this long. */
const ENOUGH = 9;

/** @param {import('./set.js').Stage} stage */
export function blowAct({ theatre, cast, places, page, sound }) {
  const { wolf, pip } = cast.actors;
  const { tricks, fx } = cast;
  const stone = page !== 'straw';
  const house = stone ? places.yard.houses.brick : places.yard.houses.straw;
  const target = [HOUSE[0] + 0.5, 0.9, HOUSE[1] + 0.75];
  /** 'ready', 'breathing', 'blowing' or 'over'. */
  let state = 'ready';
  let time = 0;
  /** Since the first breath. */
  let since = null;
  let holding = false;
  let count = 0;
  let done = false;

  function breathe() {
    if (state !== 'ready' || done) return;
    state = 'breathing';
    time = 0;
    since ??= 0;
    wolf.setPose(null);
    tricks.breath(1);
    sound('inhale');
  }

  function blow() {
    state = 'blowing';
    time = 0;
    holding = false;
    count += 1;
    tricks.blow(true);
    sound(stone ? 'puff' : 'gust');
    for (const who of ['p1', 'p2', 'p3']) if (cast.actors[who].group.visible) cast.actors[who].do('shiver');
  }

  function over() {
    state = 'ready';
    tricks.blow(false);
    if (!stone) {
      finish();
      return;
    }
    tricks.red(Math.min(0.9, count * 0.3));
    // The house stands: the three think that very funny.
    for (const who of ['p1', 'p2', 'p3']) cast.actors[who].do('laugh');
    sound('giggle');
    if (since >= ENOUGH) finish();
    else pip.look(null);
  }

  function finish() {
    done = true;
    state = 'over';
    tricks.breath(0);
    tricks.blow(false);
    if (stone) {
      cast.sit('wolf');
      tricks.red(0.9);
      sound('pant');
      cast.party([HOUSE[0], 2.6, HOUSE[1] + 0.8]);
    }
  }

  return {
    get steps() {
      return count;
    },
    get done() {
      return done;
    },
    start() {
      // Upright, only the house and the wolf: they are the game.
      theatre.box(stone ? 0.5 : 0.4, 1.3, 7.3, 3.8, stone ? [0.35, 1.4, 5.5, 3.8] : [0.2, 1.2, 5.1, 3.4]);
      wolf.setPose(null);
    },
    /** @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (done) return false;
      if (!down) return holding;
      const p = wolf.group.position;
      const hit = theatre.nearest([{ what: 'wolf', at: [p.x, 1.2, p.z], r: 1.5, run() {} }], px, py);
      if (!hit) return false;
      holding = true;
      breathe();
      return true;
    },
    lift() {
      holding = false;
    },
    step: breathe,
    byItself: breathe,
    coach() {
      if (done || holding || state !== 'ready') return null;
      const p = wolf.group.position;
      const on = theatre.onScreen(p.x, 1.1, p.z);
      return { kind: 'hold', at: [{ x: on.x, y: on.y, r: Math.max(36, on.unit * 0.75) }] };
    },
    help() {
      wolf.perk();
      wolf.hop(0.08);
      pip.look([wolf.group.position.x, 1.3, wolf.group.position.z]);
      sound('soft');
    },
    update(dt) {
      if (since !== null) since += dt;
      time += dt;
      if (state === 'breathing') {
        fx.suck(tricks.mouth(), [Math.sin(wolf.group.rotation.y), 0, Math.cos(wolf.group.rotation.y)], Math.min(1, time));
        if ((!holding && time >= SHORT) || time >= FULL) blow();
      } else if (state === 'blowing') {
        fx.gust(tricks.mouth(), target, 1 - time / BLOW / 2);
        house.shake?.(Math.min(1, time * 2));
        if (!stone && time > 0.45 && !house.away) {
          house.blow(-1);
          sound('straw');
        }
        if (time >= BLOW + (stone ? 0 : 0.4)) over();
      } else if (state === 'ready' && stone && count > 0 && since >= ENOUGH) finish();
    },
    stop() {
      tricks.blow(false);
      tricks.breath(0);
    },
  };
}
