/**
 * @file Whose foot? The feet walk in under the curtain, a pair each. The slipper hangs on the finger. By a
 * foot it goes on, and it does not fit: the heel stays out, the foot bulges, or the toes stick out. Then the
 * curtain falls, and there they all stand, looking at the ceiling.
 */

import { Group, Vector3 } from 'three';
import { clamp, shows, spot, timers } from '../../../render/stage/kit.js';
import { apart, foot, mate, owners } from '../feet.js';
import { CURTAIN, FEET_AT } from '../places/curtain.js';
import { bake } from '../../../render/figures/bake.js';
import { finger } from './finger.js';

/** Where the slipper waits for a finger. */
const REST = Object.freeze([0, 0.95, 1.15]);
/** Side on while it waits, it looks like a shoe. */
const SIDE = Math.PI / 2;
/** Turned this far, foot and slipper point the same way, and toes and heel are both seen. */
const ASIDE = 0.65;
const TRIES = 3;
/** The slipper grows no more than this; the feet are about the size of their owners'. */
const BIG = 1.3;
const LARGE = 1.15;
/** Where the feet come in from, behind the cloth, how fast they walk, and how long one pair waits for the next. */
const DOOR = Object.freeze([2.28, -0.24]);
const PACE = 2.2;
const AFTER = 0.3;
const OUT = CURTAIN.z + 0.18;

/** @param {import('../set.js').Stage} stage */
export function slipperAct({ theatre, cast, places, sound }) {
  const { pip, prince } = cast.actors;
  const { slipper, cushion } = cast.items;
  const curtain = places.curtain;
  const clock = timers();
  const hand = finger();
  const six = owners(cast.actors);
  const feet = six.map((who, i) => {
    const pair = new Group();
    const one = foot(who);
    const other = mate(who);
    one.group.position.x = apart(who);
    other.position.x = -apart(who);
    pair.add(one.group, other);
    // One picture for the pair, or twelve feet are too much to draw.
    const baked = bake(pair);
    const group = new Group();
    group.add(baked.object);
    group.scale.setScalar(LARGE);
    group.visible = false;
    theatre.scene.add(group);
    const x = FEET_AT[i];
    const long = Math.max(0.4, (DOOR[0] - x) / PACE);
    return { group, one: baked.bone(one.group), other: baked.bone(other), toes: baked.bone(one.toes), who, x, at: x + apart(who) * LARGE, k: -i * AFTER, long, shake: 0, tried: false };
  });
  let tries = 0;
  let busy = true;
  let after = -1;
  let t = 0;

  /** In an arc to `to`, turning to face `face`, and `spin` more on the way. */
  const fly = (to, long, up, face = SIDE, spin = 0) => {
    const from = slipper.rotation.y;
    cast.arc(slipper.position, { x: to[0], y: to[1], z: to[2] }, long, up, (k) => {
      slipper.rotation.y = from + k * (face - from + spin);
    });
  };
  const waiting = () => feet.find((one) => !one.tried);
  /** A point `far` along the way the tried foot points. */
  const along = (one, far, y = 0.08) => [one.at + Math.sin(ASIDE) * far * LARGE, y, OUT + Math.cos(ASIDE) * far * LARGE];
  const grow = (x, y, z, long = 0.3) => cast.arc(slipper.scale, { x, y, z }, long, 0);

  function home() {
    slipper.rotation.x = 0;
    slipper.rotation.z = 0;
    grow(BIG, BIG, BIG);
    fly(REST, 0.6, 0.35);
    clock.later(0.65, () => {
      busy = false;
    });
  }

  /** What goes wrong, each time in its own way: too small, too narrow, too many toes. */
  const WRONG = [
    {
      // On the toes and no further: the heel stays out.
      put: (one) => ({ to: along(one, 0.17, 0.1), size: [1, 1, 1] }),
      then(one) {
        clock.later(0.3, () => {
          sound('creak');
          const [x, y, z] = along(one, 0.13);
          cast.arc(slipper.position, { x, y, z }, 0.25, 0.05);
        });
        clock.later(1.3, () => {
          sound('boing');
          fly([one.x * 0.5, 0.1, 1.5], 0.9, 1.5, SIDE, Math.PI * 6);
          clock.later(0.9, home);
        });
      },
    },
    {
      // It goes on, and the foot bulges out over both sides.
      put: (one) => ({ to: along(one, 0.04, 0.12), size: [1.05, 1.3, 1.3] }),
      then(one) {
        sound('creak');
        cast.arc(one.one.scale, { x: 1.65, y: 1.05, z: 1 }, 0.35, 0);
        clock.later(0.6, () => sound('creak'));
        clock.later(1.4, () => {
          sound('pop');
          cast.arc(one.one.scale, { x: 1, y: 1, z: 1 }, 0.4, 0);
          fly([one.at, 0.15, 1.35], 0.5, 0.8, SIDE, Math.PI * 2);
          clock.later(0.5, home);
        });
      },
    },
    {
      // Out go the toes in front, every which way.
      put: (one) => ({ to: along(one, -0.03, 0.12), size: [1.2, 1.2, 1.2] }),
      then(one) {
        sound('pop');
        cast.arc(one.toes.position, { x: 0, y: 0, z: 0.11 }, 0.3, 0);
        cast.arc(one.toes.scale, { x: 1.45, y: 1.1, z: 1.1 }, 0.3, 0);
        clock.later(1.2, () => {
          sound('clink');
          slipper.rotation.z = 1.4;
          fly([one.at + 0.35, 0.09, 0.8], 0.5, 0.1, SIDE);
          cast.arc(one.toes.position, { x: 0, y: 0, z: 0 }, 0.5, 0);
          cast.arc(one.toes.scale, { x: 1, y: 1, z: 1 }, 0.5, 0);
        });
        clock.later(2.1, home);
      },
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
    const { to, size } = WRONG[n].put(one);
    cast.arc(one.one.rotation, { x: 0, y: ASIDE, z: 0 }, 0.3, 0);
    grow(size[0], size[1], size[2], 0.4);
    fly(to, 0.4, 0.25, ASIDE);
    clock.later(0.45, () => {
      WRONG[n].then(one);
      curtain.giggle(one.x);
      cast.spark([one.at, 0.3, 0.6], 8, 0.7);
      prince.do('shake');
      clock.later(0.3, () => sound('giggle'));
      tries += 1;
      if (tries === TRIES) after = -0.6;
    });
  }

  /** Back into the prince's hands, on its cushion. */
  function back() {
    const to = cushion.localToWorld(new Vector3(0, 0.06, 0));
    slipper.rotation.z = 0;
    grow(BIG, BIG, BIG);
    fly([to.x, to.y, to.z], 0.6, 0.5, SIDE);
    clock.later(0.65, () => {
      cushion.add(slipper);
      slipper.position.set(0, 0.06, 0);
      slipper.rotation.set(0, 0, 0);
    });
  }

  function reveal() {
    curtain.fall();
    sound('yay');
    // Back and up: they stand higher than their feet.
    theatre.box(-0.45, 1.15, 6.4, 3.4, [-0.45, 1.65, 6.4, 5]);
    back();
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
      // Every second one a step back: they are broader than their feet.
      cast.go[who].put(FEET_AT[i], CURTAIN.z - 0.45 - ((i + 1) % 2) * 0.4, 0);
      // There is nothing to see up there.
      actor.look([FEET_AT[i] + (i % 2 ? 0.8 : -0.8), 5, 2]);
    }));
    clock.later(0.9, () => {
      pip.setPose('oops');
      prince.do('gasp');
    });
  }

  /** The pairs walk in under the cloth, one after the other, foot by foot, and step forward in their place. */
  function walkIn(dt) {
    let coming = false;
    for (const one of feet) {
      if (one.k >= one.long) continue;
      coming = true;
      const before = one.k;
      one.k = Math.min(one.long, one.k + dt * (theatre.calm ? 2 : 1));
      if (one.k < 0) continue;
      const k = one.k / one.long;
      const forward = clamp((k - 0.7) / 0.3, 0, 1);
      one.group.visible = true;
      one.group.position.set(DOOR[0] + (one.x - DOOR[0]) * k, 0, DOOR[1] + (OUT - DOOR[1]) * forward);
      const step = k < 1 && !theatre.calm ? Math.sin(one.k * 17) : 0;
      one.one.position.y = Math.max(0, step) * 0.07;
      one.other.position.y = Math.max(0, -step) * 0.07;
      if (before < 0 || Math.floor(before / 0.4) !== Math.floor(one.k / 0.4)) curtain.giggle(one.group.position.x);
      if (k === 1) sound('click');
    }
    if (!coming && after < 0 && tries === 0 && feet.every((one) => !one.tried)) busy = false;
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
      theatre.box(-0.45, 0.8, 6.3, 3, [-0.45, 1.2, 6.3, 4.4]);
      // Off the cushion in his hands.
      const from = slipper.getWorldPosition(new Vector3());
      cast.drop(slipper, [from.x, from.y, from.z]);
      slipper.scale.setScalar(BIG);
      slipper.rotation.set(0, SIDE, 0);
      fly(REST, 0.9, 0.5, SIDE, Math.PI * 2);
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
      walkIn(dt);
      // The last try is seen to its end, and then the curtain goes.
      if (after > -1) {
        const before = after;
        after += dt;
        if (before < 1.9 && after >= 1.9) reveal();
      }
      feet.forEach((one, i) => {
        one.shake = Math.max(0, one.shake - dt * 1.2);
        if (after >= 1.9) one.group.position.z -= dt * 2;
        // Now and then one toe beckons.
        const idle = !one.tried && Math.floor(t / 1.6) % 6 === i ? Math.abs(Math.sin(t * 7)) : 0;
        one.group.rotation.y = Math.sin(t * 16 + i) * 0.35 * one.shake;
        if (!one.tried) one.toes.position.y = idle * 0.035;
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
