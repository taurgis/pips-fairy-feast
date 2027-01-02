/**
 * @file The duck across: she looks at the finger, tail wagging, and swims after it as a duck does, with a
 * wake; close to the finger she nips at it. First Gretel, then Hansel, whose pockets full of pearls make her
 * lie low, then Pip, standing on her back like a captain. On the other side she shakes, and all are wet.
 */

import { Quaternion, Vector3 } from 'three';
import { FAR, LEVEL, NEAR } from '../places/water.js';
import { CROSS } from '../sheets-home.js';
import { atGround, clamp, spot, timers, shows } from '../../../render/stage/kit.js';

const RIDERS = ['gretel', 'hans', 'pip'];
/** How fast she swims. With Pip no faster than what is told about him. */
const SPEED = [1.5, 1.95, 1.3];
/** Where the far side begins. */
const ACROSS = FAR + 0.8;
/** Where each piece of Pip's tail points when it is a flag: up from the rump, then straight up. */
const FLAG = [[-0.75, 0.66], [-0.45, 0.89], [-0.2, 1], [0, 1]].map(([z, y]) => new Vector3(0, y, z).normalize());
/** Where she waits at the end, beside the three and before none of them. */
const ASIDE = [-1.75, FAR + 0.85];

const here = new Vector3();
const seg = new Vector3();
const next = new Vector3();
const swing = new Quaternion();
const still = new Quaternion();

/**
 * Pip's tail up, the white tip on top. The fox poses its bones anew only when it moves, so this turns from
 * where each piece points now: put on twice, it changes nothing. @param {Record<string, any>} bones @param {number} k
 */
function flag(bones, k) {
  next.copy(bones.tail1.position);
  const was = Array.from({ length: 5 }, (_, i) => bones[`tail${i + 1}`].position.clone());
  swing.identity();
  for (let i = 0; i < 5; i += 1) {
    const bone = bones[`tail${i + 1}`];
    here.copy(next);
    if (i < 4) {
      seg.copy(was[i + 1]).sub(was[i]);
      const long = seg.length();
      swing.setFromUnitVectors(seg.normalize(), FLAG[i]).slerp(still.identity(), 1 - k);
      next.copy(seg.applyQuaternion(swing)).multiplyScalar(long).add(here);
    }
    bone.position.copy(here);
    bone.quaternion.premultiply(swing);
  }
}

/** @param {import('../set.js').Stage} stage */
export function duckAct({ theatre, cast, sound }) {
  const { pip } = cast.actors;
  const { go, duck, fx } = cast;
  const clock = timers();
  let over = 0;
  /** How many have got on: each one is told as they do. */
  let aboard = 0;
  /** How far up the flag of Pip's tail is. */
  let up = 0;
  /** 'boarding', 'ready', 'away' (with somebody), 'landing', 'back' (on her own), 'done'. */
  let state = 'boarding';
  let target = null;
  let finger = false;
  let after = -1;
  let time = 0;
  let wake = 0;
  let nipped = 0;

  const bank = () => [CROSS.bank[0], LEVEL, CROSS.bank[1]];
  const there = () => [CROSS.there[0], LEVEL, CROSS.there[1]];
  const back = () => [duck.group.position.x, LEVEL + 0.55, duck.group.position.z];
  const water = ([x, , z]) => [clamp(x, -3.4, 3.4), LEVEL, clamp(z, FAR + 0.5, NEAR - 0.3)];

  /** The next one gets on. */
  function boards() {
    state = 'boarding';
    const who = RIDERS[over];
    const actor = cast.actors[who];
    const w = go[who];
    const to = { x: CROSS.bank[0], y: who === 'pip' ? 0.55 : 0.3, z: CROSS.bank[1] };
    if (who === 'pip') {
      w.leap(to.x, to.z, to.y, duck.group.rotation.y, 0.8, 0.6);
      cast.posed(() => flag(pip.bones, up));
      clock.later(1.05, rides);
    } else {
      cast.arc(w.me, to, 0.55, 0.6);
      sound('boing');
      clock.later(0.6, rides);
    }
    duck.look([actor.group.position.x, 1, actor.group.position.z]);
  }

  function rides() {
    const who = RIDERS[over];
    cast.ride(who, who === 'pip' ? -0.02 : 0);
    aboard += 1;
    // His pockets are full: she lies low in the water.
    duck.group.position.y = who === 'hans' ? LEVEL - 0.09 : LEVEL;
    sound('splash');
    fx.splash([duck.group.position.x, LEVEL + 0.1, duck.group.position.z + 0.2], who === 'hans' ? 16 : 8);
    duck.quack(0.5);
    sound('quack');
    if (who === 'pip') sound('yip');
    duck.look(null);
    state = 'ready';
    target = null;
  }

  function lands() {
    const who = RIDERS[over];
    state = 'landing';
    target = null;
    finger = false;
    cast.posed(null);
    up = 0;
    cast.unride(who);
    const spotAt = CROSS.landed[who];
    const to = { x: spotAt[0], y: 0, z: spotAt[1] };
    if (who === 'pip') go.pip.leap(to.x, to.z, 0, 0, 0.9, 0.7);
    else {
      cast.arc(go[who].me, to, 0.6, 0.75);
      sound('boing');
    }
    clock.later(0.75, () => {
      go[who].face(who === 'pip' ? -0.4 : 0.1);
      over += 1;
      sound('soft');
      if (over < 3) {
        state = 'back';
        target = bank();
      } else finishes();
    });
  }

  function finishes() {
    state = 'done';
    after = 0;
    // Close to the three on their bank.
    theatre.box(0.45, 2, 5.4, 2.9, [0.35, 2, 5, 3.6]);
    clock.later(0.3, () => {
      duck.shake();
      sound('splash');
    });
    for (let i = 0; i < 6; i += 1) clock.later(0.9 + i * 0.16, () => fx.splash([duck.group.position.x, 0.8, duck.group.position.z], 8));
    clock.later(1.5, () => {
      for (const who of ['gretel', 'hans']) {
        cast.actors[who].do('shake');
        const p = cast.actors[who].group.position;
        fx.splash([p.x, 1.1, p.z], 8);
      }
      pip.setPose('shake');
      sound('giggle');
    });
    // She paddles aside, and they wave to her.
    clock.later(2.4, () => {
      pip.setPose(null);
      state = 'aside';
      target = [ASIDE[0], LEVEL, ASIDE[1]];
    });
    clock.later(2.9, () => {
      for (const who of ['gretel', 'hans']) {
        go[who].face(0);
        cast.actors[who].do('wave');
        cast.actors[who].look([ASIDE[0], 0.6, ASIDE[1]]);
      }
      go.pip.face(-0.3);
      pip.setPose('wave');
      duck.quack(0.5);
      sound('quack');
    });
  }

  /** Swims towards the target. @param {number} dt */
  function swims(dt) {
    const p = duck.group.position;
    const dx = target[0] - p.x;
    const dz = target[2] - p.z;
    const far = Math.hypot(dx, dz);
    const most = state === 'back' ? 3.2 : SPEED[over] ?? 1.5;
    const v = Math.min(most, far * 3);
    if (far > 0.05) {
      let turn = Math.atan2(dx, dz) - duck.group.rotation.y;
      turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      duck.group.rotation.y += clamp(turn, -dt * 5, dt * 5);
      // She turns first and then goes.
      const go2 = v * Math.max(0.15, Math.cos(clamp(turn, -1.5, 1.5)));
      p.x += (dx / far) * go2 * dt;
      p.z += (dz / far) * go2 * dt;
      duck.speed = go2;
    } else duck.speed = 0;
    if (duck.speed > 0.4) {
      wake -= dt;
      if (wake <= 0) {
        wake = 0.14;
        fx.splash([p.x - Math.sin(duck.group.rotation.y) * 0.75, LEVEL + 0.03, p.z - Math.cos(duck.group.rotation.y) * 0.75], 2);
      }
    }
  }

  return {
    get steps() {
      return aboard;
    },
    get done() {
      return after >= 4.4;
    },
    start() {
      theatre.box(-0.3, 0.7, 7, 4.4, [-0.6, 1.1, 6.4, 4.4]);
      boards();
    },
    /** @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (state === 'done') return false;
      if (down) finger = true;
      if (!finger) return false;
      const to = water(atGround(theatre, px, py, LEVEL));
      if (state === 'ready' || state === 'away') {
        state = 'away';
        // A finger over the far bank, or a tap there, is the whole way.
        target = to[2] < ACROSS ? there() : to;
        duck.look([to[0], 0.3, to[2]]);
        // Close to the finger, she nips at it.
        if (Math.hypot(to[0] - duck.group.position.x, to[2] - duck.group.position.z) < 0.75 && time - nipped > 1.2) {
          nipped = time;
          duck.quack(0.4);
          sound('quack');
          fx.splash([to[0], LEVEL + 0.2, to[2]], 4);
        }
      }
      return true;
    },
    lift() {
      finger = false;
    },
    step() {
      if (state === 'ready' || state === 'away') {
        state = 'away';
        target = there();
      }
    },
    byItself() {
      this.step();
    },
    coach() {
      if (finger || (state !== 'ready' && state !== 'away')) return null;
      const from = spot(theatre, back(), 0.5);
      const to = theatre.onScreen(CROSS.there[0], 0.3, CROSS.there[1]);
      return { kind: 'drag', at: [from], to: { x: to.x, y: to.y } };
    },
    help() {
      if (!cast.riding.includes('pip')) shows(pip, there(), sound);
      duck.wag(1.5);
      sound('quack');
    },
    update(dt) {
      time += dt;
      clock.update(dt);
      if (after >= 0) after += dt;
      if (cast.riding.includes('pip')) up = Math.min(1, up + dt * 2.5);
      if (state === 'ready' && time % 2.2 < dt) duck.wag(0.9);
      if (target && (state === 'away' || state === 'back')) {
        swims(dt);
        const p = duck.group.position;
        if (state === 'away' && p.z <= ACROSS && p.x > 0) lands();
        else if (state === 'back' && Math.hypot(p.x - target[0], p.z - target[2]) < 0.15) {
          duck.speed = 0;
          target = null;
          duck.group.rotation.y = 1.9;
          boards();
        }
      } else if (target && state === 'aside') {
        swims(dt);
        const p = duck.group.position;
        if (Math.hypot(p.x - target[0], p.z - target[2]) < 0.15) {
          target = null;
          duck.speed = 0;
          // Side-on, her bill towards them.
          cast.arc(duck.group.rotation, { x: 0, y: 1.65, z: 0 }, 0.5, 0, undefined, true);
        }
      } else duck.speed = 0;
    },
    stop() {
      clock.clear();
      finger = false;
    },
  };
}
