/**
 * @file Six mice: a crumb falls where the finger is, and a mouse runs to it and sits up. The fifth brings her
 * own plate. The sixth is asleep and is carried by two others. Then they stand in a row and lift their knees
 * like horses already.
 */

import { atGround, clamp, shows, spot, timers } from '../../../render/stage/kit.js';
import { HOLE, ROW } from '../sheets.js';
import { finger } from './finger.js';

/** Where crumbs may fall: in front of the table, clear of her and the fairy. */
const FIELD = Object.freeze({ x: [-1.2, 2.1], z: [0.25, 1.15] });
/** Where the finger is asked to tap first, and where a crumb falls that nobody chose. */
const HINTS = [[0.2, 0.8], [2.05, 0.95], [-0.7, 0.9], [0.9, 1.15], [-0.1, 0.35], [0.5, 1]];

/** @param {import('../set.js').Stage} stage */
export function crumbsAct({ theatre, cast, sound }) {
  const { pip, fairy } = cast.actors;
  const { mice, items } = cast;
  const clock = timers();
  const hand = finger();
  /** How many crumbs fell, and how many mice have come to theirs. */
  let fallen = 0;
  let came = 0;
  let after = -1;
  /** The two that carry the sleeper, and where her crumb fell while she waits for them. */
  let carrying = null;
  let asleep = null;

  function arrive(i) {
    came += 1;
    // Every crumb is eaten: the sleeper's too, which the two who bring her share.
    clock.later(0.5, () => {
      items.crumbs[i].visible = false;
      sound('tick');
    });
    if (i !== 5) {
      mice[i].set({ up: 1, lookY: 0.2 });
      sound('chirp');
    }
    if (came === 6) {
      after = 0;
      clock.later(1.1, inRow);
    }
  }

  function inRow() {
    carrying = null;
    mice[5].at.y = 0;
    mice.forEach((mouse, i) => {
      mouse.set({ up: 0, sit: 0, sleep: i === 5 ? 1 : 0, lookY: 0 });
      mouse.go([ROW[i]], { speed: 0.9, turn: 0, done: () => i < 5 && mouse.set({ prance: 1 }) });
    });
    items.plates[0].visible = false;
    fairy.do('big');
    sound('yay');
  }

  /** The sixth lies asleep in the hole: two go back and bring her between them. @param {number[]} to */
  function carried(to) {
    const [a, b, sleeper] = [mice[0], mice[1], mice[5]];
    cast.seen(sleeper, true);
    sleeper.place(HOLE[0], HOLE[1], -0.7);
    sleeper.set({ sleep: 1 });
    sound('snore');
    a.set({ up: 0 });
    b.set({ up: 0 });
    a.go([[HOLE[0] - 0.22, HOLE[1] + 0.15]], { speed: 1.4 });
    b.go([[HOLE[0] + 0.22, HOLE[1] + 0.15]], { speed: 1.4, done: () => {
      carrying = [a, b, sleeper];
      a.go([[to[0] - 0.22, to[2]]], { speed: 1.1, turn: 0.4 });
      b.go([[to[0] + 0.22, to[2]]], { speed: 1.1, turn: -0.4, done: () => {
        carrying = null;
        sleeper.at.y = 0;
        arrive(5);
        a.set({ up: 1 });
        b.set({ up: 1 });
      } });
    } });
  }

  /** @param {number[] | null} where */
  function drop(where) {
    if (fallen >= 6) return;
    const i = fallen;
    fallen += 1;
    const hint = HINTS[i];
    const to = where ? [clamp(where[0], ...FIELD.x), 0, clamp(where[2], ...FIELD.z)] : [hint[0], 0, hint[1]];
    const crumb = items.crumbs[i];
    crumb.visible = true;
    crumb.position.set(to[0], 1.5, to[2]);
    cast.arc(crumb.position, { x: to[0], y: 0, z: to[2] }, 0.4, 0.1, (k) => {
      if (k < 1) return;
      sound('click');
      cast.spark([to[0], 0.1, to[2]], 5, 0.5);
    });
    fairy.do('give');
    pip.look(to);
    pip.setPose(null);
    const mouse = mice[i];
    if (i === 5) {
      asleep = to;
      return;
    }
    clock.later(0.35, () => {
      cast.seen(mouse, true);
      mouse.set({ lookX: 0, up: 0 });
      mouse.place(HOLE[0], HOLE[1], -0.7);
      sound('squeak');
      // Beside her crumb, so that it is still seen.
      mouse.go([[(HOLE[0] + to[0]) / 2, (HOLE[1] + to[2]) / 2 - 0.2], [to[0] + 0.16, to[2] - 0.1]], { speed: 1.7, turn: -0.5, done: () => arrive(i) });
      if (i === 4) {
        // She brings her own plate.
        const plate = items.plates[0];
        plate.visible = true;
        plate.scale.setScalar(0.6);
        cast.posed(() => {
          if (plate.visible) plate.position.set(mouse.at.x + Math.sin(mouse.at.turn) * 0.24, 0.07, mouse.at.z + Math.cos(mouse.at.turn) * 0.24);
        });
      }
    });
  }

  /** The place the next crumb is asked for. */
  const next = () => {
    const [x, z] = HINTS[Math.min(fallen, 5)];
    return [x, 0.05, z];
  };

  return {
    get steps() {
      return came;
    },
    get done() {
      return came === 6 && after >= 3.4;
    },
    start() {
      theatre.box(0.7, 0.55, 4, 2.4, [0.45, 0.65, 4.2, 4.2]);
      theatre.slant(0.46);
      mice[0].set({ lookX: 0 });
    },
    touch(px, py, down) {
      if (fallen >= 6) return false;
      if (down) {
        hand.down(px, py);
        return true;
      }
      return Boolean(hand.move(px, py));
    },
    lift() {
      const held = hand.up();
      // One crumb for one touch, where the finger left the floor.
      if (held) drop(atGround(theatre, held.lx, held.ly, 0));
    },
    step() {
      drop(null);
    },
    byItself() {
      drop(null);
    },
    coach() {
      if (fallen >= 6 || hand.held || clock.waiting) return null;
      return { kind: 'tap', at: [spot(theatre, next(), 0.45)] };
    },
    help() {
      shows(pip, next(), sound);
      cast.spark([next()[0], 0.2, next()[2]], 6);
    },
    update(dt) {
      clock.update(dt);
      if (after >= 0) after += dt;
      // The two can only fetch her when all five have reached their own crumbs, however fast they fell.
      if (asleep && came === 5) {
        const to = asleep;
        asleep = null;
        clock.later(0.3, () => carried(to));
      }
      if (carrying) {
        const [a, b, sleeper] = carrying;
        sleeper.place((a.at.x + b.at.x) / 2, (a.at.z + b.at.z) / 2, 0);
        sleeper.at.y = 0.16 + Math.sin(a.at.x * 22) * 0.012;
        sleeper.set({ sleep: 1 });
      }
    },
    stop() {
      clock.clear();
      hand.up();
      cast.posed(null);
    },
  };
}
