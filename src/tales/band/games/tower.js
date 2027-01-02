/**
 * @file Stack the animals: the dog, the cat and the cock are lifted onto the donkey, one on another. They
 * hang from the finger, dangling; who is put up too soon slides off with a small laugh. When the tower
 * stands, Pip rolls his pumpkin forward and a face is cut into it.
 */

import { ease } from '../../../render/figures/shapes.js';
import { spot, TAP, timers, shows } from '../../../render/stage/kit.js';
import { TOWER } from '../places/yard.js';
import { CALLS, CARVE, PUMPKIN_AT, WAIT } from '../spots.js';
import { faceGame } from './face.js';

const CLIMB = /** @type {const} */ (['dog', 'cat', 'cock']);
const UP = { dog: 0.5, cat: 0.35, cock: 0.4 };
/** How high over their places they go, each so that the donkey's head is well under him, and how far they swing
 *  out to the child on the way. */
const ABOVE = Object.freeze({ dog: 1.15, cat: 0.9, cock: 0.7 });
const bow = (k) => Math.sin(Math.PI * Math.min(1, Math.max(0, k))) * 0.85;
/** How far before the donkey somebody hangs who is dragged, so that nobody goes through his neck. */
const HELD = 1.3;
/** Half the height of the pumpkin as it lies, and how far from Pip's middle its own is when his nose is on it. */
const ROUND = 0.28;
const NOSE = 1.05;

/** @param {import('../set.js').Stage} stage */
export function towerAct(stage) {
  const { theatre, cast, sound } = stage;
  const { actors, items, fx } = cast;
  const { donkey, pip } = /** @type {any} */ (actors);
  const clock = timers();
  let placed = 0;
  /** Who is in the air on the way up or down. */
  let busy = null;
  /** @type {{ who: 'donkey'|'dog'|'cat'|'cock', x: number, y: number, moved: number, px?: number, py?: number } | null} */
  let held = null;
  let rolled = false;
  /** The pumpkin on its way: how long Pip has been pushing it, or -1. */
  let rolling = -1;
  /** The face game, once the tower stands. */
  let face = null;
  let time = 0;

  const waiting = () => CLIMB.slice(placed);
  const next = () => CLIMB[placed];
  /** Where the next one will stand: on the back of the topmost. */
  const landing = () => cast.backOf(placed ? CLIMB[placed - 1] : 'donkey');

  /** Tells its legs where it has been carried, so that they do not pull it back. */
  const carry = (who) => {
    const p = actors[who].group.position;
    cast.go[who].carried(p.x, p.y, p.z);
  };

  /** Brings somebody who is carried round to `to`, bit by bit: `part` goes from 0 to 1. */
  const turner = (who, to) => {
    const from = cast.go[who].me.turn;
    const by = Math.atan2(Math.sin(to - from), Math.cos(to - from));
    return (part) => {
      cast.go[who].me.turn = from + by * ease(part);
    };
  };

  /** Flies to the top of the tower and stays, or slides off again. @param {'dog'|'cat'|'cock'} who */
  function fly(who) {
    const actor = /** @type {any} */ (actors[who]);
    busy = who;
    const right = who === next();
    const top = landing();
    const to = { x: top[0], y: top[1], z: top[2] };
    actor.sit = false;
    sound('whoosh');
    const from = actor.group.position.clone();
    // It comes round once it is over the others' heads, or its tail would sweep them.
    const round = turner(who, TOWER.turn);
    cast.arc(actor.group.position, to, 0.75, 0, (k) => {
      // Up first, then over in a bow in front of the donkey's head, then down: so nobody goes through anybody.
      const over = ease((k - 0.25) / 0.6);
      const up = ease(k / 0.45);
      actor.group.position.set(from.x + (to.x - from.x) * over, from.y + (to.y + ABOVE[who] - from.y) * up - ABOVE[who] * ease((k - 0.75) / 0.25), from.z + (to.z - from.z) * over + bow(over));
      carry(who);
      round((k - 0.35) / 0.55);
      if (k < 1) return;
      actor.group.rotation.z = 0;
      if (right) stand(who, to);
      else slide(who);
    });
  }

  function stand(who) {
    busy = null;
    placed += 1;
    cast.stand(['donkey', ...CLIMB.slice(0, placed)]);
    donkey.do('nod');
    donkey.hop(0.04);
    sound(CALLS[who]);
    const up = /** @type {any} */ (actors[who]).group.position;
    fx.spark([up.x, up.y + 0.4, up.z + 0.3], 5);
    if (placed === CLIMB.length) {
      clock.later(0.3, () => {
        /** @type {any} */ (actors.cock).do('flap');
        pip.hop(0.14);
        pip.poke(1);
      });
      clock.later(2.4, roll);
    }
  }

  function slide(who) {
    const actor = /** @type {any} */ (actors[who]);
    sound('giggle');
    /** @type {any} */ (placed ? actors[CLIMB[placed - 1]] : donkey).do('shake');
    const home = { x: WAIT[who][0], y: 0, z: WAIT[who][1] };
    let round = null;
    clock.later(0.3, () => cast.arc(actor.group.position, home, 0.6, 0.4, (k) => {
      actor.group.position.z += bow(k);
      carry(who);
      round ??= turner(who, WAIT[who][2]);
      round((k - 0.3) / 0.6);
      if (k < 1) return;
      busy = null;
      cast.go[who].put(home.x, home.z, WAIT[who][2]);
      actor.sit = who !== 'cock';
    }));
  }

  /** Pip puts his nose against the pumpkin and walks behind it, and it goes round as it goes. */
  function roll() {
    rolled = true;
    pip.setPose(null);
    // The tower steps aside, whole, so that it is right out of the picture when a face is cut.
    donkey.want = {};
    cast.go.donkey.go([[4.4, -0.7]], TOWER.turn, 1.6);
    // He stops short of the stump, so that the hop clears its rim.
    cast.go.pip.go([[CARVE[0] - NOSE - 0.85, PUMPKIN_AT[1]]], 1.4, 0.85);
    rolling = 0;
    sound('rattle');
  }

  /** The pumpkin lies before Pip's nose and turns with the way it has come. */
  function trundles(dt) {
    rolling += dt;
    const thing = items.lantern;
    const x = Math.max(PUMPKIN_AT[0], pip.group.position.x + NOSE);
    const turn = -(x - PUMPKIN_AT[0]) / ROUND;
    thing.rotation.z = turn;
    thing.position.set(x + Math.sin(turn) * ROUND, ROUND - Math.cos(turn) * ROUND, PUMPKIN_AT[1]);
    if (rolling < 0.5 || cast.go.pip.going) return;
    rolling = -1;
    hops(turn);
  }

  /** The last turn is a hop, up onto its stump. */
  function hops(turn) {
    const upright = Math.floor(turn / (Math.PI * 2)) * Math.PI * 2;
    sound('whoosh');
    cast.arc(items.lantern.position, { x: CARVE[0], y: 0.46, z: CARVE[1] }, 0.5, 0.65, (k) => {
      items.lantern.rotation.z = turn + (upright - turn) * ease(k);
    });
    pip.hop(0.12);
    clock.later(0.9, () => {
      face = faceGame(stage);
      face.start();
    });
  }

  const under = (px, py) => theatre.nearest((placed ? waiting() : ['donkey', ...waiting()]).filter((who) => who !== busy).map((who) => {
    const p = actors[who].group.position;
    return { what: who, at: [p.x, p.y + (who === 'donkey' ? 0.9 : UP[who] * 0.8), p.z], r: who === 'donkey' ? 0.8 : 0.6, run() {} };
  }), px, py)?.what;

  /** The donkey on top of somebody: flat as a pancake, who pushes him off again. */
  function flattens(who) {
    const other = /** @type {any} */ (actors[who]);
    const tall = other.group.scale.y;
    busy = 'donkey';
    sound('squeak');
    other.group.scale.y = tall * 0.45;
    clock.later(0.6, () => {
      other.group.scale.y = tall;
      other.do('shake');
      other.hop(0.2);
      sound('giggle');
      cast.arc(donkey.group.position, { x: TOWER.x, y: 0, z: TOWER.z }, 0.5, 0.7, (k) => {
        if (k < 1) return;
        busy = null;
        cast.go.donkey.put(TOWER.x, TOWER.z, TOWER.turn);
      });
    });
  }

  /** The one who is waiting under this point of the screen, if any. */
  function onWhom(px, py) {
    return waiting().find((who) => {
      const s = spot(theatre, [WAIT[who][0], UP[who], WAIT[who][1]], 0.6);
      return Math.hypot(px - s.x, py - s.y) < s.r * 1.3;
    });
  }

  return {
    get steps() {
      return placed + (rolled ? 1 : 0);
    },
    get done() {
      return Boolean(face?.done);
    },
    start() {
      theatre.box(-0.6, 1.65, 7, 3.9, [-1, 1.6, 6.4, 4.8]);
      donkey.do('bow');
      /** @type {any} */ (actors.dog).do('paw');
    },
    /** @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (face) return face.touch(px, py, down);
      if (down) {
        if (busy || placed >= CLIMB.length) return false;
        const who = /** @type {'donkey'|'dog'|'cat'|'cock'} */ (under(px, py));
        // A finger beside everybody: whose turn it is comes by himself.
        if (!who) {
          fly(next());
          return true;
        }
        held = { who, x: px, y: py, moved: 0 };
        sound(CALLS[who]);
        /** @type {any} */ (actors[who]).sit = false;
        return true;
      }
      if (!held) return false;
      held.moved = Math.max(held.moved, Math.hypot(px - held.x, py - held.y));
      held.px = px;
      held.py = py;
      return true;
    },
    lift() {
      if (face) {
        face.lift();
        return;
      }
      if (!held) return;
      const { who, moved, px, py } = held;
      held = null;
      /** @type {any} */ (actors[who]).want = {};
      if (who === 'donkey') {
        const onto = moved < TAP ? null : onWhom(px, py);
        if (onto) flattens(onto);
        else {
          // He only bends his back: the others are to climb on.
          donkey.do('bow');
          cast.arc(donkey.group.position, { x: TOWER.x, y: 0, z: TOWER.z }, 0.4, 0.1, (k) => {
            if (k === 1) cast.go.donkey.put(TOWER.x, TOWER.z, TOWER.turn);
          });
        }
        return;
      }
      // A tap lifts him up by itself.
      if (moved < TAP) {
        fly(who);
        return;
      }
      const top = spot(theatre, landing(), 0.9);
      if (Math.hypot(px - top.x, py - top.y) < top.r * 1.4) fly(who);
      else {
        busy = who;
        const home = { x: WAIT[who][0], y: 0, z: WAIT[who][1] };
        cast.arc(/** @type {any} */ (actors[who]).group.position, home, 0.4, 0.1, (k) => {
          if (k < 1) return;
          busy = null;
          cast.go[who].put(home.x, home.z, WAIT[who][2]);
        });
      }
    },
    step() {
      if (face) face.step();
      else if (!busy && placed < CLIMB.length) {
        held = null;
        fly(next());
      }
    },
    byItself() {
      this.step();
    },
    coach() {
      if (face) return face.coach();
      if (busy || held || placed >= CLIMB.length) return null;
      const p = actors[next()].group.position;
      const from = spot(theatre, [p.x, p.y + UP[next()], p.z], 0.5);
      const top = landing();
      const to = theatre.onScreen(top[0], top[1] + 0.3, top[2]);
      return { kind: 'drag', at: [from], to: { x: to.x, y: to.y } };
    },
    help() {
      if (face) {
        face.help();
        return;
      }
      if (placed >= CLIMB.length) return;
      const top = landing();
      shows(pip, [top[0], top[1] + 0.3, top[2]], sound);
      /** @type {any} */ (actors[next()]).hop(0.1);
    },
    update(dt) {
      time += dt;
      clock.update(dt);
      face?.update(dt);
      if (held?.px !== undefined && held.moved >= TAP) {
        const actor = /** @type {any} */ (actors[held.who]);
        // In front of everybody, legs dangling; the donkey himself stays where he walks.
        const depth = TOWER.z + (held.who === 'donkey' ? 0 : HELD);
        const [x, y] = theatre.atDepth(held.px, held.py, depth);
        const p = actor.group.position;
        const k = Math.min(1, dt * 14);
        const swing = (x - p.x) * k;
        p.set(p.x + swing, p.y + (Math.max(0, y - (held.who === 'donkey' ? 0.9 : UP[held.who] * 0.8)) - p.y) * k, p.z + (depth - p.z) * k);
        if (held.who === 'dog' || held.who === 'cat') actor.want = { paw: 0.6, paw2: 0.6, kick: 0.2, tail: -0.6 };
        cast.go[held.who].carried(p.x, p.y, p.z);
        // Held by the middle, he swings after the finger; the donkey is too heavy for that.
        const big = held.who === 'donkey' ? 0.2 : 1;
        actor.group.rotation.z = big * (-swing * 2.5 + (theatre.calm ? 0 : Math.sin(time * 5) * 0.1));
      }
      // The tower sways like jelly.
      if (rolling >= 0) trundles(dt);
      if (placed && !theatre.calm && !rolled) donkey.want = { roll: Math.sin(time * 2.2) * 0.02 * placed };
      else donkey.want = {};
    },
    stop() {
      clock.clear();
      face?.stop();
      held = null;
      donkey.want = {};
    },
  };
}
