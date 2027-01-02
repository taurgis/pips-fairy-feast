/**
 * @file Lay a spoon at each place: Pip has an armful, too many, and they slip. A finger sends one over the
 * cloth to a plate, it tinkles in a tune, and whoever gets it sits up straight. The small sister's is as big as
 * she is.
 */

import { shows, spot, timers } from '../../../render/stage/kit.js';
import { TABLE } from '../places/hall.js';
import { PLATE_AT } from '../sheets-end.js';
import { finger } from './finger.js';

const PLACES = PLATE_AT.length;
const TUNE = ['tick0', 'tick2', 'tick4', 'tick5', 'tick4', 'tick2', 'tick7'];
/** Who gets the spoon at each plate: three chairs wait for the stepmother and the sisters. */
const WHO = ['baker', 'king', 'prince', 'belle', 'stepmother', 'tall', 'small'];
/** Pip's armful, on the floor beside the table. */
const PILE = Object.freeze([-1.2, 0.1, 1.45]);
const BIG = 1.5;
/** The small sister's is this much larger than the others. */
const HUGE = 1.5;

/** @param {import('../set.js').Stage} stage */
export function spoonsAct({ theatre, cast, sound }) {
  const { pip } = cast.actors;
  const { items } = cast;
  const clock = timers();
  const hand = finger();
  const has = new Set();
  let after = -1;
  let t = 0;

  const place = (i) => [PLATE_AT[i][0] + 0.23, TABLE.y + 0.005, PLATE_AT[i][2]];
  const free = () => PLATE_AT.map((_, i) => i).filter((i) => !has.has(i));

  function heap() {
    for (let i = 0; i < items.spoons.length; i += 1) {
      const one = items.spoons[i];
      one.visible = true;
      one.position.set(PILE[0] + ((i % 3) - 1) * 0.09, 0.04 + i * 0.022, PILE[2] + (i % 2) * 0.06);
      one.rotation.set((i % 2 ? 0.2 : -0.15), i * 1.3, (i % 3 - 1) * 0.3);
      one.scale.setScalar(BIG);
    }
  }

  /** @param {number} i */
  function lay(i) {
    if (has.has(i)) return;
    // Off the top of the heap: what stays behind lies on the floor.
    const one = items.spoons[items.spoons.length - 1 - has.size];
    has.add(i);
    const to = place(i);
    const big = WHO[i] === 'small';
    sound('soft');
    cast.arc(one.position, { x: to[0], y: to[1], z: to[2] }, 0.6, 0.7, (k) => {
      one.rotation.set(0, (1 - k) * 5, 0);
      one.scale.setScalar(BIG * (1 + (big ? HUGE - 1 : 0) * k));
      if (k < 1) return;
      // A tinkle, all in one tune.
      sound(TUNE[has.size - 1] ?? 'clink');
      cast.spark([to[0], to[1] + 0.12, to[2]], 6, 0.5);
      const guest = cast.actors[WHO[i]];
      guest.do?.(big ? 'gasp' : 'nod');
      if (big) sound('giggle');
    });
    pip.look(to);
    pip.poke(0.6);
    // Too many in his arms: they slip.
    if (has.size === 2 || has.size === 4) {
      for (let k = items.spoons.length - 1 - has.size - 2; k >= 0; k -= 2) {
        const other = items.spoons[k];
        cast.arc(other.position, { x: other.position.x + (k % 3) * 0.14 - 0.1, y: 0.02, z: other.position.z + 0.2 + (k % 2) * 0.14 }, 0.5, 0.15);
      }
      clock.later(0.5, () => sound('clink'));
    }
    if (has.size === PLACES) {
      after = 0;
      // The last two lie flat, side by side.
      for (let k = 0; k < items.spoons.length - PLACES; k += 1) {
        const other = items.spoons[k];
        cast.arc(other.position, { x: PILE[0] - 0.08 + k * 0.2, y: 0.02, z: PILE[2] + 0.2 }, 0.4, 0.1, (u) => {
          other.rotation.set(0, 1 + k * 0.5 * u, 0);
        });
      }
      clock.later(0.9, () => {
        for (const who of WHO) cast.actors[who].do?.('nod');
        sound('yay');
      });
    }
  }

  const aimed = (px, py) => {
    const list = free().map((i) => ({ what: String(i), at: place(i), r: 0.9, run() {} }));
    const hit = theatre.nearest(list, px, py);
    return hit ? Number(hit.what) : null;
  };

  return {
    get steps() {
      return has.size;
    },
    get done() {
      return after >= 2.4;
    },
    start() {
      heap();
      theatre.box(-0.1, 1.15, 6.2, 3.5, [0, 1.15, 5.4, 5]);
      theatre.slant(0.34);
    },
    touch(px, py, down) {
      if (after >= 0) return false;
      if (down) {
        hand.down(px, py);
        return true;
      }
      return Boolean(hand.move(px, py));
    },
    lift() {
      const held = hand.up();
      if (!held) return;
      const i = aimed(held.lx, held.ly) ?? free()[0];
      if (i !== undefined) lay(i);
    },
    step() {
      const i = free()[0];
      if (i !== undefined) lay(i);
    },
    byItself() {
      this.step();
    },
    coach() {
      const i = free()[0];
      if (i === undefined || hand.held) return null;
      const from = spot(theatre, [PILE[0], 0.3, PILE[2]], 0.5);
      const to = spot(theatre, place(i), 0.4);
      return { kind: 'drag', at: [from], to: { x: to.x, y: to.y } };
    },
    help() {
      const i = free()[0];
      if (i === undefined) return;
      shows(pip, place(i), sound);
      cast.spark([place(i)[0], 1, place(i)[2]], 6);
    },
    update(dt) {
      t += dt;
      clock.update(dt);
      if (after >= 0) after += dt;
      // The empty places ask.
      for (const i of free()) if (t % 1.2 < dt) cast.fx.sparks.emit({ at: [place(i)[0], TABLE.y + 0.1, place(i)[2]], speed: [0, 0.25, 0], size: 0.8, long: 0.7 });
    },
    stop() {
      clock.clear();
      hand.up();
    },
  };
}
