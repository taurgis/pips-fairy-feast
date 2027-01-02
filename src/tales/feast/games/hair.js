/**
 * @file Higher and bigger: the finger pulls a sister's hair up, and the other's bow wide. They grow along like
 * dough and wobble on. A comb goes into the hair and is not seen again, then a candlestick, and in the end a
 * bird moves in with its nest.
 */

import { shows, spot, timers } from '../../../render/stage/kit.js';
import { MIRROR } from '../places/chamber.js';
import { AT_MIRROR } from '../sheets.js';
import { finger } from './finger.js';

const LEVELS = 3;
/** How far a finger pulls for one level, in pixels. */
const PULL = 70;
const HAIR = [1, 1.32, 1.65, 2];
const BOW = [1, 1.45, 1.95, 2.5];

/** @param {import('../set.js').Stage} stage */
export function hairAct({ theatre, cast, places, sound }) {
  const { tall, small, pip } = cast.actors;
  const { items } = cast;
  const clock = timers();
  const hand = finger();
  /** How far each has been pulled, 0 to LEVELS, and how fast it still wobbles. */
  const sister = { tall: { v: 0, level: 0, wobble: 0 }, small: { v: 0, level: 0, wobble: 0 } };
  let t = 0;
  let after = -1;
  /** Who of the two has the mirror now, and since when. */
  let turn = 0;

  /** Where the finger pulls: the top of her hair, or her bow. */
  const handle = (who) => {
    const [x, z] = AT_MIRROR[who];
    return who === 'tall' ? [x, 1.75 + sister.tall.v * 0.18, z] : [x, 1.45, z + 0.1];
  };
  const stepsDone = () => sister.tall.level + sister.small.level;

  /**
   * What goes into the hair with each level of it: it flies in, and from then on goes where the hair goes.
   * Where each ends, on which turn of the hair, is in that turn's own measure.
   */
  const INTO = [
    { item: items.comb, on: tall.tower1, at: [0.13, 0.1, 0.17] },
    { item: items.candle, on: tall.tower2, at: [-0.14, 0.02, 0.1] },
    { item: items.nest.group, on: tall.tower3, at: [0.01, 0.17, 0.02] },
  ];
  function inHair(level) {
    const { item, on, at } = INTO[level - 1];
    const place = cast.stuck.on(item, on, [at[0] - 1, at[1] + 0.6, at[2] + 0.4]);
    item.visible = true;
    sound('soft');
    cast.arc(place, { x: at[0], y: at[1], z: at[2] }, 0.55, 0.25, (k) => {
      if (k < 1) return;
      sound(level === 3 ? 'chirp' : 'pop');
      cast.spark(on.localToWorld(place.clone()).toArray(), 6, 0.7);
      // The comb sinks in and is gone.
      if (level === 1) cast.arc(place, { x: 0, y: 0.06, z: 0 }, 0.8, 0, (u) => {
        if (u < 1) return;
        cast.stuck.off(item);
        item.visible = false;
      });
    });
  }

  /** One of them grows by a level. */
  function grow(who) {
    const one = sister[who];
    if (one.level >= LEVELS) return;
    one.level += 1;
    one.wobble = 1;
    sound(one.level === LEVELS ? 'boing' : 'pop');
    cast.spark([handle(who)[0], handle(who)[1] + 0.2, handle(who)[2] + 0.2], 7, 0.8);
    pip.look(handle(who));
    if (who === 'tall') {
      inHair(one.level);
      tall.do('big');
    } else small.do(one.level === LEVELS ? 'twirl' : 'nod');
    if (stepsDone() === LEVELS * 2) {
      after = 0;
      clock.later(0.9, () => {
        tall.do('laugh');
        small.do('laugh');
        sound('giggle');
      });
    }
  }

  /** The sister a finger came down by. */
  const near = (px, py) => theatre.nearest(['tall', 'small'].map((who) => ({ what: who, at: handle(who), r: 1, run() {} })), px, py)?.what ?? null;

  return {
    get steps() {
      return stepsDone();
    },
    get done() {
      return after >= 2.4;
    },
    start() {
      theatre.box(0, 1.55, 5.8, 3.4, [0, 1.6, 3.7, 4.4]);
      cast.actors.cinders.want = { upRx: 0.7, elR: 1 };
    },
    touch(px, py, down) {
      if (after >= 0) return false;
      if (down) {
        const who = near(px, py);
        hand.down(px, py, { who, from: who ? sister[who].level : 0 });
        return Boolean(who);
      }
      const held = hand.held;
      const step = hand.move(px, py);
      if (!held?.who || !step) return false;
      const one = sister[held.who];
      // Hair goes up, a bow goes to either side.
      const pulled = held.who === 'tall' ? held.y - py : Math.abs(px - held.x);
      const want = Math.min(LEVELS, held.from + Math.max(0, pulled) / PULL);
      one.v = Math.max(one.level, want);
      if (want >= one.level + 1) grow(held.who);
      return true;
    },
    lift() {
      const held = hand.up();
      if (held?.who && held.tap && after < 0) grow(held.who);
    },
    step() {
      grow(sister.tall.level <= sister.small.level ? 'tall' : 'small');
    },
    byItself() {
      this.step();
    },
    coach() {
      if (after >= 0 || hand.held) return null;
      const who = sister.tall.level <= sister.small.level ? 'tall' : 'small';
      if (sister[who].level >= LEVELS) return null;
      const from = spot(theatre, handle(who), 0.55);
      const to = who === 'tall' ? { x: from.x, y: from.y - PULL * 1.4 } : { x: from.x + PULL * 1.4, y: from.y };
      return { kind: 'drag', at: [from], to };
    },
    help() {
      const who = sister.tall.level <= sister.small.level ? 'tall' : 'small';
      shows(pip, handle(who), sound);
      cast.spark(handle(who), 6);
      sister[who].wobble = 0.7;
    },
    update(dt) {
      t += dt;
      clock.update(dt);
      if (after >= 0) after += dt;
      // They have the mirror in turns, and who has it not looks at who looks.
      else if (t >= turn) {
        turn = t + 2.6;
        const mine = Math.round(t / 2.6) % 2 ? small : tall;
        mine.look([MIRROR.x, MIRROR.y, MIRROR.z]);
        (mine === tall ? small : tall).look(null);
      }
      const sizes = {};
      for (const [who, one] of Object.entries(sister)) {
        one.wobble = Math.max(0, one.wobble - dt * 0.8);
        if (!hand.held || hand.held.who !== who) one.v += (one.level - one.v) * Math.min(1, dt * 7);
        const low = Math.floor(one.v);
        const table = who === 'tall' ? HAIR : BOW;
        const size = table[low] + (table[Math.min(LEVELS, low + 1)] - table[low]) * (one.v - low);
        sizes[who] = size;
        const jelly = theatre.calm ? 0 : Math.sin(t * 13) * 0.09 * one.wobble + (one.level < LEVELS ? Math.sin(t * 2.4) * 0.015 : 0);
        if (who === 'tall') {
          tall.tower1.scale.set(1 + (size - 1) * 0.08 - jelly * 0.5, size * (1 + jelly * 0.5), 1 + (size - 1) * 0.08);
          tall.tower2.rotation.z = jelly;
          tall.tower3.rotation.z = jelly * 1.6;
        } else small.bow.scale.set(size * (1 + jelly), 1 + (size - 1) * 0.6 - jelly * 0.6, 1);
      }
      places.chamber.reflect(sizes.tall, sizes.small);
      // The bird looks about.
      items.nest.head.rotation.y = Math.sin(t * 1.9) * 0.9;
    },
    stop() {
      clock.clear();
      hand.up();
      tall.look(null);
      small.look(null);
    },
  };
}
