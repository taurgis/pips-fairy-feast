/**
 * @file Grandmother's cap is too small for a wolf. The child pushes the ear that sticks out: it folds under
 * like dough and the other one shoots out. He gets crosser each time: the cap slides over one eye, then over
 * the other, both ears come out, and at last he gives up. The cap stays on his head, its bow in front.
 */

import { Vector3 } from 'three';
import { spot } from './finger.js';

/** How long after a push a push on the other ear counts as two fingers at once. */
const TWICE = 0.45;
const TUCKED = 0.22;
const OUT = 1.2;
/** How far the cap rests above its place: any higher and it floats over his head. */
const SITS = 0.02;

/** @param {import('../set.js').Stage} stage */
export function capAct({ theatre, cast, sound }) {
  const { wolf, pip } = cast.actors;
  const { hat } = wolf;
  const ears = [wolf.bones.earL, wolf.bones.earR];
  /** Each ear: how far out, its speed and where it goes. */
  const ear = [{ at: OUT, speed: 0, to: OUT }, { at: TUCKED, speed: 0, to: TUCKED }];
  const jump = { at: SITS, speed: 0, to: SITS };
  let out = 0;
  let pushes = 0;
  let since = 9;
  let after = -1;
  let busy = 0;
  let steps = 0;
  let both = 0;
  let t = 0;
  const at = new Vector3();

  const tip = (i) => {
    ears[i].getWorldPosition(at);
    return [at.x, at.y + 0.28, at.z + 0.15];
  };
  const spring = (one, dt, k = 260, d = 11) => {
    one.speed += (k * (one.to - one.at) - d * one.speed) * dt;
    one.at += one.speed * dt;
  };

  function cross() {
    if (pushes === 2) {
      // Over one eye.
      hat.tip = out ? -0.55 : 0.55;
      hat.x = out ? -0.1 : 0.1;
      jump.to = -0.03;
      wolf.feel('sulk');
      // Half turned: seen from the front with his head down, his snout hangs like a trunk.
      Object.assign(wolf.turned, { headX: -0.28, headY: 0.38 });
      sound('growl');
    } else if (pushes === 3) {
      // Over the other eye.
      hat.tip = out ? -0.6 : 0.6;
      hat.x = out ? -0.12 : 0.12;
      jump.to = -0.03;
    } else if (pushes === 4) {
      // Both ears out, through the seams.
      hat.size = 0.92;
      ear[0].to = OUT;
      ear[1].to = OUT;
      wolf.feel('angry');
      wolf.flush(true);
      jump.to = SITS;
      sound('growl');
    } else if (pushes >= 5) {
      wolf.flush(false);
      wolf.feel('sulk');
      ear[0].to = OUT;
      ear[1].to = OUT;
      after = 0;
    }
  }

  /** @param {number} i @returns {boolean} */
  function push(i) {
    if (after >= 0) return false;
    if (since < TWICE && i === out && pushes > 0 && pushes < 4) {
      // Both at once: it holds for a moment, and then the cap flies.
      ear[0].to = TUCKED;
      ear[1].to = TUCKED;
      both = 1;
      pushes += 1;
      since = 9;
      sound('pop');
      return true;
    }
    if (busy > 0 || both > 0) return false;
    if (i !== out && pushes < 4) {
      ear[i].speed -= 2;
      return false;
    }
    pushes += 1;
    since = 0;
    busy = 0.25;
    steps = 1;
    sound('boing');
    ear[i].to = TUCKED;
    ear[i].speed -= 6;
    out = 1 - i;
    ear[out].to = OUT;
    ear[out].speed += 9;
    jump.speed += 2.6;
    wolf.hop(0.03);
    cross();
    return true;
  }

  return {
    get steps() {
      return steps;
    },
    get done() {
      return after >= 2.4;
    },
    start() {
      pip.setPose(null);
      hat.size = 0.78;
      theatre.box(-2.62, 2.7, 3.2, 2.8, [-2.66, 2.72, 2.5, 3]);
      sound('pop');
    },
    /** @param {number} x @param {number} y @param {boolean} down */
    touch(x, y, down) {
      if (!down) return false;
      const things = [0, 1].map((i) => ({ at: tip(i), r: 0.75, what: 'ear', run: () => push(i) }));
      const hit = theatre.nearest(things, x, y);
      hit?.run();
      return Boolean(hit);
    },
    step() {
      since = 9;
      push(out);
    },
    byItself() {
      since = 9;
      push(out);
    },
    coach() {
      if (after >= 0) return null;
      return { kind: 'tap', at: [spot(theatre, tip(out), 0.3)] };
    },
    help() {
      ear[out].speed += 5;
      sound('soft');
    },
    update(dt) {
      t += dt;
      since += dt;
      busy = Math.max(0, busy - dt);
      for (let left = Math.min(dt, 0.1); left > 0; left -= 0.008) {
        const d = Math.min(left, 0.008);
        for (const one of ear) spring(one, d);
        spring(jump, d, 190, 9);
      }
      if (both > 0) {
        both -= dt;
        if (both <= 0) {
          // Up it flies, and both ears with it.
          ear[0].to = OUT;
          ear[1].to = OUT;
          ear[0].speed += 8;
          ear[1].speed += 8;
          jump.speed += 6;
          wolf.hop(0.08);
          sound('boing');
          cross();
        }
      }
      hat.earL = Math.max(0.12, ear[0].at);
      hat.earR = Math.max(0.12, ear[1].at);
      hat.y = jump.at;
      // The ear that sticks out wags.
      const wag = theatre.calm || after >= 0 ? 0 : Math.sin(t * 7) * 0.22;
      wolf.turned.earL = out === 0 ? wag : 0;
      wolf.turned.earR = out === 1 ? wag : 0;
      if (after < 0) return;
      const was = after;
      after += dt;
      if (was === 0 || (was < 0.5 && after >= 0.5)) {
        sound('creak');
        // Chin up and half turned: seen from the front his snout hangs like a trunk.
        wolf.turned.headX = -0.28;
        wolf.turned.headY = 0.38;
      }
    },
    stop() {
      wolf.turned.earL = 0;
      wolf.turned.earR = 0;
    },
  };
}
