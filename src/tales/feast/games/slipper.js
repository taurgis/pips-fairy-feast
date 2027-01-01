/**
 * @file Whose foot? The slipper hangs on the finger. By a foot it goes on, and it does not fit: it shoots
 * off, sticks, or drops. Then the curtain falls, and there they all stand, looking at the ceiling.
 */

import { clamp, shows, spot, timers } from '../../../render/stage/kit.js';
import { foot, owners } from '../feet.js';
import { CURTAIN, FEET_AT } from '../places/curtain.js';
import { finger } from './finger.js';

/** Where the slipper waits for a finger. */
const REST = Object.freeze([0, 0.5, 1.15]);
const TOE = 0.45;
/** Side on, it looks like a shoe. */
const SIDE = Math.PI / 2;
const TRIES = 3;
/** Feet and slipper stand large, so that they are seen on a phone. */
const BIG = 1.8;
const LARGE = 1.6;

/** @param {import('../set.js').Stage} stage */
export function slipperAct({ theatre, cast, places, sound }) {
  const { pip, prince } = cast.actors;
  const slipper = cast.items.slipper;
  const curtain = places.curtain;
  const clock = timers();
  const hand = finger();
  const six = owners(cast.actors);
  const feet = six.map((who, i) => {
    const one = foot(who);
    one.group.position.set(FEET_AT[i], 0, CURTAIN.z + 0.18);
    one.group.scale.setScalar(LARGE);
    theatre.scene.add(one.group);
    return { ...one, who, x: FEET_AT[i], shake: 0, tried: false };
  });
  let tries = 0;
  let busy = false;
  let after = -1;
  let t = 0;

  const fly = (to, long, up, turn = 0) => {
    const from = slipper.rotation.y;
    cast.arc(slipper.position, { x: to[0], y: to[1], z: to[2] }, long, up, (k) => {
      slipper.rotation.y = from + k * turn;
    });
  };
  const waiting = () => feet.find((one) => !one.tried);

  function home() {
    slipper.scale.setScalar(BIG);
    slipper.rotation.set(0, SIDE, 0);
    fly(REST, 0.6, 0.35);
    clock.later(0.65, () => {
      busy = false;
    });
  }

  /** What goes wrong, each time in its own way: too small, too narrow, too many toes. */
  const WRONG = [
    (one) => {
      sound('boing');
      fly([one.x * 0.5, 0.1, 1.5], 0.9, 1.5, Math.PI * 6);
      clock.later(0.9, home);
    },
    (one) => {
      sound('creak');
      // It sticks on the toes, is pulled thin, and pops off.
      cast.arc(slipper.scale, { x: BIG * 0.7, y: BIG, z: BIG * 1.45 }, 0.9, 0);
      clock.later(0.35, () => sound('creak'));
      clock.later(1.15, () => {
        sound('pop');
        slipper.scale.setScalar(BIG);
        fly([one.x, 0.15, 1.35], 0.5, 0.8, Math.PI * 2);
        clock.later(0.5, home);
      });
    },
    (one) => {
      // Out go the toes, every which way, and off it slides.
      cast.arc(one.toes.scale, { x: 1.7, y: 1.15, z: 1.2 }, 0.3, 0);
      sound('pop');
      clock.later(0.7, () => {
        sound('clink');
        slipper.rotation.z = 1.4;
        fly([one.x + 0.3, 0.09, 0.75], 0.5, 0.1);
        cast.arc(one.toes.scale, { x: 1, y: 1, z: 1 }, 0.5, 0);
      });
      clock.later(1.6, home);
    },
  ];

  function tryOn(one) {
    if (busy || after >= 0) return;
    if (one.tried) {
      one.shake = 1;
      curtain.giggle(one.x);
      sound('giggle');
      home();
      return;
    }
    busy = true;
    one.tried = true;
    const n = tries;
    fly([one.x, 0.06, CURTAIN.z + TOE], 0.4, 0.25);
    clock.later(0.45, () => {
      one.shake = 1;
      WRONG[n](one);
      curtain.giggle(one.x);
      cast.spark([one.x, 0.3, 0.6], 8, 0.7);
      prince.do('shake');
      clock.later(0.3, () => sound('giggle'));
      tries += 1;
      if (tries === TRIES) after = 0;
    });
  }

  function reveal() {
    curtain.fall();
    sound('yay');
    // Back and up: they stand higher than their feet.
    theatre.box(0, 1.15, 5.8, 3.4, [0, 1.65, 6.2, 5]);
    // Back into the prince's hand.
    slipper.scale.set(1, 1, 1);
    slipper.rotation.z = 0;
    cast.hold('prince', slipper, [0, 0, 0.1]);
    // The feet are pulled in, and at that moment their owners are there, behind the falling cloth.
    clock.later(0.15, () => six.forEach((who, i) => {
      feet[i].group.visible = false;
      if (who === 'mouse') {
        const mouse = cast.mice[0];
        cast.seen(mouse, true);
        mouse.place(FEET_AT[i], CURTAIN.z - 0.2, 0);
        mouse.set({ up: 1, lookY: 0.3 });
        return;
      }
      const actor = cast.actors[who];
      cast.go[who].put(FEET_AT[i], CURTAIN.z - 0.45, 0);
      // There is nothing to see up there.
      actor.look([FEET_AT[i] + (i % 2 ? 0.8 : -0.8), 5, 2]);
    }));
    clock.later(0.9, () => {
      pip.setPose('oops');
      prince.do('gasp');
    });
  }

  const nearest = (px, py) => theatre.nearest(feet.map((one) => ({ what: one.who, at: [one.x, 0.15, CURTAIN.z + 0.3], r: 0.55, run: () => tryOn(one) })), px, py);

  /** The slipper hangs under the finger. */
  function follow(px, py) {
    const at = theatre.atDepth(px, py, 0.75);
    slipper.position.set(clamp(at[0], -3, 3), clamp(at[1], 0.06, 1.8), 0.75);
  }

  return {
    get steps() {
      return tries;
    },
    get done() {
      return after >= 3.6;
    },
    start() {
      theatre.box(0, 0.75, 5.4, 2.8, [0, 1.2, 5.8, 4.2]);
      cast.drop(slipper, [-2.4, 0.9, 1.2]);
      slipper.scale.setScalar(BIG);
      slipper.rotation.y = SIDE;
      fly(REST, 0.8, 0.5, Math.PI * 2);
    },
    touch(px, py, down) {
      if (after >= 0 || busy) return false;
      if (down) {
        const on = spot(theatre, [slipper.position.x, slipper.position.y + 0.1, slipper.position.z], 0.45);
        hand.down(px, py, { has: Math.hypot(px - on.x, py - on.y) < on.r * 1.4 });
        return true;
      }
      if (!hand.held || !hand.move(px, py)) return false;
      follow(px, py);
      return true;
    },
    lift() {
      const held = hand.up();
      if (!held || busy || after >= 0) return;
      // A tap on a foot brings the slipper to it; so does letting go near one.
      const hit = nearest(held.lx, held.ly);
      if (hit) hit.run();
      else if (!held.tap) home();
    },
    step() {
      const one = waiting();
      if (one) tryOn(one);
    },
    byItself() {
      this.step();
    },
    coach() {
      const one = waiting();
      if (!one || busy || after >= 0 || hand.held) return null;
      const from = spot(theatre, [REST[0], REST[1] + 0.1, REST[2]], 0.5);
      const to = spot(theatre, [one.x, 0.15, CURTAIN.z + 0.3], 0.4);
      return { kind: 'drag', at: [from], to: { x: to.x, y: to.y } };
    },
    help() {
      const one = waiting();
      if (!one) return;
      one.shake = 1;
      curtain.giggle(one.x);
      shows(pip, [one.x, 0.15, 0.4], sound);
    },
    update(dt) {
      t += dt;
      clock.update(dt);
      if (after >= 0) {
        const before = after;
        after += dt;
        if (before < 1.9 && after >= 1.9) reveal();
      }
      feet.forEach((one, i) => {
        one.shake = Math.max(0, one.shake - dt * 1.2);
        // Now and then one toe beckons.
        if (after >= 1.9) one.group.position.z -= dt * 2;
        const idle = !one.tried && Math.floor(t / 1.6) % 6 === i ? Math.abs(Math.sin(t * 7)) : 0;
        one.group.rotation.y = Math.sin(t * 16 + i) * 0.35 * one.shake;
        one.toes.position.y = idle * 0.035;
      });
      // The slipper blinks and asks to be taken.
      if (!busy && after < 0 && !hand.held && t % 0.7 < dt) cast.spark([slipper.position.x, slipper.position.y + 0.15, slipper.position.z], 4, 0.4);
    },
    stop() {
      clock.clear();
      hand.up();
      for (const one of feet) theatre.scene.remove(one.group);
    },
  };
}
