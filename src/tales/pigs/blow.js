/**
 * @file Let him blow: a finger held on the wolf, and he draws breath, rounder and rounder, until he floats.
 * Hats and a hen slide towards him, and the house trembles. Let go, or wait, and all goes the other way. At
 * the house of straw once; at the house of stone as often as the child likes, with something else each time.
 */

import { Euler, Quaternion, Vector3 } from 'three';
import { STRAW } from './houses/straw.js';
import { HOUSE } from './places/yard.js';
import { LOOSE } from './spots.js';

/** How long he can draw breath before he has to let it out, how short a hold counts, and how long he blows. */
const FULL = 2.6;
const SHORT = 0.55;
const BLOW = 1.2;
/** Full of air he waits this long before it goes: the moment that makes the blow a blow. */
const HELD = 0.32;
/** At the house of stone the game lasts about this long. */
const ENOUGH = 15;
const names = /** @type {(keyof typeof LOOSE)[]} */ (Object.keys(LOOSE));
/** A sock as a nightcap: open end down, leaning back, its foot hanging behind. */
const CAPPED = new Quaternion().setFromEuler(new Euler(0, 0, Math.PI + 0.45));
/** The cap sits a little askew. */
const ASKEW = new Quaternion().setFromEuler(new Euler(-0.08, 0, 0.18));
/** Where the sock comes flying from, and how long it is in the air. */
const LINE = new Vector3(-3.4, 1.8, 1);
const FLIGHT = 0.7;

/** @param {import('./set.js').Stage} stage */
export function blowAct({ theatre, cast, places, page, sound }) {
  const { wolf, pip, p1 } = cast.actors;
  const { tricks, fx, things, parts } = cast;
  const stone = page !== 'straw';
  const house = stone ? places.yard.houses.brick : places.yard.houses.straw;
  const target = [HOUSE[0] + 0.5, 0.9, HOUSE[1] + 0.75];
  /** 'ready', 'breathing', 'held', 'blowing' or 'over'. */
  let state = 'ready';
  let time = 0;
  /** Since the first breath. */
  let since = null;
  let holding = false;
  let count = 0;
  let done = false;
  /** How full of air he is, 0 to 1, and how long the door has been about. */
  let full = 0;
  /** How far the sock is on its way to the hen, 0 to 1; below nought it has not set off. */
  let sockWay = -1;
  const spot = new Vector3();
  let doorTime = -1;
  let fell = false;

  function breathe() {
    if (state !== 'ready' || done) return;
    state = 'breathing';
    time = 0;
    since ??= 0;
    wolf.setPose(null);
    sound('inhale');
    // The second time a sock comes along off somebody's washing line, and lands on the hen.
    if (stone && count === 1) {
      things.sock.visible = true;
      things.sock.scale.setScalar(1.15);
      sockWay = 0;
    }
  }

  /** On his head between the ears, turning with it. */
  function capOn() {
    const { head, nightcap } = wolf.bones;
    head.updateWorldMatrix(true, false);
    head.localToWorld(things.cap.position.copy(nightcap.position));
    head.getWorldQuaternion(things.cap.quaternion).multiply(ASKEW);
  }

  /** The sock sails to the hen's head, wherever she is by then, and stays on it. */
  function sock(dt) {
    if (sockWay < 0) return;
    const before = sockWay;
    sockWay = Math.min(1, sockWay + dt / FLIGHT);
    const { head } = parts.bird;
    head.updateWorldMatrix(true, false);
    head.localToWorld(spot.set(0.02, 0.11, 0));
    head.getWorldQuaternion(things.sock.quaternion).multiply(CAPPED);
    things.sock.position.lerpVectors(LINE, spot, sockWay);
    things.sock.position.y += Math.sin(sockWay * Math.PI) * 0.9;
    // Turning over and over on the way.
    things.sock.rotateZ((1 - sockWay) * 9);
    if (before < 1 && sockWay >= 1) {
      sound('pop');
      sound('cluck');
    }
  }

  /** What he sends flying goes up and lands where it lay. */
  function scatter() {
    for (const [i, name] of names.entries()) {
      const thing = things[name];
      const [x, y, z] = LOOSE[name];
      cast.arc(thing.position, { x, y, z }, 0.8 + i * 0.15, 0.6 + i * 0.2, (k) => {
        thing.rotation.x = 0;
        thing.rotation.z = Math.sin(k * Math.PI) * (i + 2);
        thing.rotation.y = name === 'hen' ? Math.PI : k * Math.PI * 2;
      });
    }
    sound('cluck');
  }

  function blow() {
    state = 'blowing';
    time = 0;
    holding = false;
    count += 1;
    tricks.blow(true);
    sound(stone ? 'puff' : 'gust');
    scatter();
    for (const who of ['p1', 'p2', 'p3']) if (cast.actors[who].group.visible) cast.actors[who].do('shiver');
    if (!stone) return;
    // Each time something else: the third the hat of the third pig, the fourth he blows himself backwards.
    if (count === 3) {
      things.cap.position.set(HOUSE[0], 2.2, HOUSE[1] + 0.5);
      const head = wolf.bones.nightcap.getWorldPosition(things.hen.position.clone());
      cast.arc(things.cap.position, head, 0.9, 0.9, (k) => {
        things.cap.rotation.x = 0;
        things.cap.rotation.z = (1 - k) * 7;
      });
    }
    if (count === 4) {
      const me = cast.go.wolf.me;
      cast.arc(me, { x: me.x + 0.15, y: 0, z: me.z - 0.4 }, 0.5, 0.45, (k) => {
        if (k >= 1) {
          sound('thud');
          cast.dust(me.x + 0.3, me.z, 1.2);
        }
      });
    }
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
    if (since >= ENOUGH || count >= 4) finish();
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
      tricks.tongue(true);
      sound('pant');
      cast.party([HOUSE[0], 2.6, HOUSE[1] + 0.8]);
    } else {
      cast.go.wolf.hold(null);
      // Still holding the door: he shuts it, as if that helps.
      p1.do('push');
      doorTime = 0;
    }
  }

  /** The door that is left when the straw has gone: open, shut with a push, and over when he runs. */
  function door(dt) {
    if (stone || !things.door.visible) return;
    if (doorTime >= 0) {
      const before = doorTime;
      doorTime += dt;
      parts.leaf.rotation.y = -1.2 * (1 - Math.min(1, Math.max(0, doorTime - 0.5) / 0.3));
      if (before < 0.8 && doorTime >= 0.8) sound('door');
    }
    if (p1.rush || fell) {
      if (!fell) sound('plank');
      fell = true;
      parts.leaf.rotation.x = Math.min(Math.PI / 2, parts.leaf.rotation.x + dt * 5);
    }
  }

  /** The hen and the hats come sliding while he fills, and the hen does not like it. */
  function slide(dt) {
    const mouth = tricks.mouth();
    for (const [i, name] of names.entries()) {
      const thing = things[name];
      const [x, , z] = LOOSE[name];
      const near = Math.min(mouth[0] - 0.55 - i * 0.12, x + 1.5);
      const k = full ** 1.3;
      thing.position.x = x + (near - x) * k;
      thing.position.y = Math.abs(Math.sin(since * 23 + i)) * 0.035 * full;
      thing.position.z = z;
      thing.rotation.z = full * (name === 'hen' ? 0.35 : -0.25);
    }
    parts.bird.wings.forEach((wing, i) => {
      wing.rotation.x = (i ? 1 : -1) * Math.abs(Math.sin(since * 18)) * full;
    });
    if (full > 0.5 && full - dt < 0.5) sound('cluck');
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
      // On his four legs: one cannot blow a house down sitting.
      cast.go.wolf.hold('go');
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
      const me = cast.go.wolf.me;
      if (state === 'breathing') {
        full = Math.min(1, 0.25 + time / 2.2);
        tricks.breath(full);
        // So round that he floats.
        me.y = Math.max(0, full - 0.45) * 0.55 * (theatre.calm ? 0.3 : 1);
        house.shake?.(full * 0.7);
        slide(dt);
        fx.suck(tricks.mouth(), [Math.sin(wolf.group.rotation.y), 0, Math.cos(wolf.group.rotation.y)], Math.min(1, time));
        if ((!holding && time >= SHORT) || time >= FULL) {
          state = 'held';
          time = 0;
          // Even a short breath is a good one by the time it goes.
          tricks.breath(Math.max(full, 0.85));
          tricks.hold(true);
        }
      } else if (state === 'held') {
        house.shake?.(full * 0.7);
        if (time >= HELD) blow();
      } else {
        full = 0;
        if (me.y > 0 && count !== 4) me.y = Math.max(0, me.y - dt * 2);
      }
      if (state === 'blowing') {
        fx.gust(tricks.mouth(), target, 1 - time / BLOW / 2);
        house.shake?.(Math.min(1, time * 2));
        if (!stone && time > 0.45 && !house.away) {
          house.blow(-1);
          sound('straw');
          things.door.visible = true;
          things.door.position.set(HOUSE[0] + 0.1, 0, HOUSE[1] + STRAW.d + 0.03);
          parts.leaf.rotation.set(0, -1.2, 0);
        }
        if (time >= BLOW + (stone ? 0 : 0.4)) over();
      } else if (state === 'ready' && stone && count > 0 && since >= ENOUGH) finish();
      sock(dt);
      if (things.cap.visible && count === 3 && state !== 'blowing') capOn();
      door(dt);
    },
    stop() {
      tricks.blow(false);
      tricks.breath(0);
      tricks.hold(false);
      cast.go.wolf.hold(null);
    },
  };
}
