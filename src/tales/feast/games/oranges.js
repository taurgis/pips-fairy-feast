/**
 * @file Share out the oranges: a stroke from the dish toward somebody, and an orange rolls over the table to
 * them, along the glasses, in a bend. One knocks a glass, and juice squirts, and only the ladies are hit.
 */

import { shows, spot, timers } from '../../../render/stage/kit.js';
import { SEATS, TABLE } from '../places/hall.js';
import { sit } from '../seats.js';
import { finger } from './finger.js';

/** Where the dish stands, between her and a sister so that it hides no face, and who gets an orange: the chairs but hers. */
const DISH = Object.freeze([0.52, TABLE.y, TABLE.z + 0.34]);
const CHAIRS = [0, 1, 2, 4, 5, 6];
const WHO = ['hatter', 'baker', 'tall', 'small', 'king', 'prince'];
const LADIES = ['tall', 'small'];
const HEAP = [[0, 0.23, 0], [0.2, 0.2, 0.05], [-0.2, 0.2, 0.05], [0.08, 0.2, -0.17], [-0.12, 0.2, -0.16], [0.1, 0.2, 0.19], [-0.1, 0.2, 0.19], [0, 0.36, 0], [0.13, 0.34, -0.05], [-0.13, 0.34, -0.03], [0.02, 0.34, 0.12], [0, 0.34, -0.14], [0.03, 0.44, 0], [-0.08, 0.42, 0.02]];

/** @param {import('../set.js').Stage} stage */
export function orangesAct({ theatre, cast, sound }) {
  const { pip, belle } = cast.actors;
  const { items } = cast;
  const clock = timers();
  const hand = finger();
  /** Which chairs have theirs. */
  const has = new Set();
  let thrown = 0;
  let after = -1;
  let busy = 0;

  const plateAt = (seat) => [SEATS[seat][0] - 0.16, TABLE.y, TABLE.z + 0.02];
  const holder = (seat) => [SEATS[seat][0], 1.2, SEATS[seat][1]];
  const free = () => CHAIRS.filter((seat) => !has.has(seat));

  function laid() {
    items.dish.visible = true;
    items.dish.position.set(...DISH);
    items.dish.scale.setScalar(0.8);
    items.oranges.forEach((one, i) => {
      one.visible = true;
      one.position.set(DISH[0] + HEAP[i][0], DISH[1] + HEAP[i][1] - 0.04, DISH[2] + HEAP[i][2]);
      one.rotation.set(0, i * 1.7, 0);
    });
  }

  /** @param {number} seat */
  function give(seat) {
    if (has.has(seat) || busy > 0) return;
    has.add(seat);
    busy = 0.3;
    thrown += 1;
    const i = CHAIRS.indexOf(seat);
    const who = WHO[i];
    const actor = cast.actors[who];
    const one = items.oranges[items.oranges.length - thrown];
    const to = plateAt(seat);
    const from = { x: one.position.x, z: one.position.z };
    const way = Math.sign(to[0] - from.x) || 1;
    sound('tick');
    // Off the heap, along the glasses, in a bend, and to a stop on the plate.
    const track = { k: 0 };
    let at = 0;
    cast.arc(one.position, { x: to[0], y: TABLE.y, z: to[2] }, 1.1, 0, (k) => {
      track.k = k;
      const bend = Math.sin(k * Math.PI);
      one.position.z += bend * 0.32;
      one.position.y = TABLE.y + Math.max(0, (1 - k * 3)) * 0.2 + Math.abs(Math.sin(k * 14)) * 0.015 * (1 - k);
      one.rotation.z = -way * k * 11;
      const d = Math.abs(to[0] - from.x);
      if (k > 0.35 && at === 0 && d > 1.3) {
        at = 1;
        sound('clink');
        const gx = from.x + way * d * 0.5;
        for (let n = 0; n < 7; n += 1) cast.fx.drops.emit({ at: [gx, TABLE.y + 0.25, TABLE.z - 0.05], speed: [way * (0.2 + n * 0.12), 1.2 - (n % 3) * 0.2, -0.3], long: 0.9, gravity: 3.4 });
        clock.later(0.45, () => LADIES.forEach((lady) => {
          cast.actors[lady].do?.('gasp');
          sound('squeak');
        }));
      }
    });
    actor.do?.('take');
    clock.later(1.15, () => {
      sound('pop');
      actor.do?.(LADIES.includes(who) ? 'cut' : 'eat');
      actor.look?.(null);
      cast.spark([to[0], TABLE.y + 0.4, to[2]], 5, 0.5);
    });
    pip.look(holder(seat));
    belle.do('give');
    if (has.size === CHAIRS.length) {
      after = 0;
      clock.later(1.3, () => {
        for (const name of WHO) cast.actors[name].do?.('nod');
        sound('yay');
      });
    }
  }

  /** The chair a finger pointed at, going from where it came down to where it is. */
  function aimed(px, py) {
    const list = free().map((seat) => ({ what: String(seat), at: holder(seat), r: 1.2, run() {} }));
    const hit = theatre.nearest(list, px, py);
    return hit ? Number(hit.what) : null;
  }

  return {
    get steps() {
      return has.size;
    },
    get done() {
      return after >= 2.6;
    },
    start() {
      laid();
      // She is on her chair between her sisters, and the prince has stepped aside.
      theatre.cut();
      sit(cast, 'belle', 3);
      // He and Pip stand wholly in the picture on a tablet, or wholly out of it on a phone.
      cast.go.prince.put(2.2, 1.1, -0.7);
      cast.go.pip.put(-2.2, 1.25, 1.4);
      theatre.box(0, 1.15, 6, 3.4, [0, 1.15, 5.4, 5]);
      // Seen more from above: a new shot, and the oranges are seen on the table.
      theatre.slant(0.4);
      for (const name of WHO) cast.actors[name].look?.([0, TABLE.y, TABLE.z + 0.3]);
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
      // A stroke goes on past where the finger left: to whom it points.
      const dish = spot(theatre, DISH, 0.6);
      let [px, py] = [held.lx, held.ly];
      if (!held.tap) {
        const dx = held.lx - held.x;
        const dy = held.ly - held.y;
        const long = Math.hypot(dx, dy) || 1;
        const far = Math.max(long, 2.6 * dish.unit);
        [px, py] = [held.x + (dx / long) * far, held.y + (dy / long) * far];
      }
      const seat = aimed(px, py) ?? free()[0];
      if (seat !== undefined) give(seat);
    },
    step() {
      const seat = free()[0];
      if (seat !== undefined) give(seat);
    },
    byItself() {
      this.step();
    },
    coach() {
      const seat = free()[0];
      if (seat === undefined || hand.held || busy > 0) return null;
      const from = spot(theatre, [DISH[0], DISH[1] + 0.1, DISH[2]], 0.5);
      const to = spot(theatre, holder(seat), 0.4);
      return { kind: 'drag', at: [from], to: { x: to.x, y: to.y } };
    },
    help() {
      const seat = free()[0];
      if (seat === undefined) return;
      shows(pip, holder(seat), sound);
      cast.spark(holder(seat), 7);
    },
    update(dt) {
      clock.update(dt);
      busy = Math.max(0, busy - dt);
      if (after >= 0) after += dt;
    },
    stop() {
      clock.clear();
      hand.up();
    },
  };
}
