/**
 * @file Wake them: in the dark the robber creeps about with his match. Whoever is touched or stroked wakes;
 * he creeps up to it and is dealt with: the cat scratches him and his match goes out, the dog has a piece of
 * his trousers, the donkey kicks him onto the seat of them. The cock comes last, and very loud, and off he
 * runs, straight through the hedge.
 */

import { spot, timers, shows } from '../../../render/stage/kit.js';
import { DOOR_X, MAT, STRAW } from '../places/inside.js';

const WHO = /** @type {const} */ (['cat', 'dog', 'donkey', 'cock']);
/** The sentences that belong to each. */
const SAID = { cat: [4, 4], dog: [5, 5], donkey: [6, 6], cock: [7, 8] };
/** Where he creeps to, to find out what is there. The others stay out of his way. */
const NEAR = { cat: [-0.9, 0.4], dog: [1.5, 0.6], donkey: [-0.1, 0.12] };
/** Where the cat and the dog stop: the one before his nose, the other by his trousers. */
const CAT_AT = [-2.05, 0.38];
const DOG_AT = [2.45, 0.66];
/** How far from him the donkey wants to be, with its hind legs his way. */
const HEELS = 1.25;
/** A man who creeps: bent, knees soft. And one who bends right down to see. */
const CREEP = Object.freeze({ pitch: 0.18, hipY: -0.04 });
const PEER = Object.freeze({ pitch: 0.38, hipY: -0.08, headP: -0.12 });

/** @param {import('../set.js').Stage} stage */
export function wakeAct({ theatre, cast, places, sound, cry, cut, dim }) {
  const { actors, items, go, fx } = cast;
  const { cat, dog, donkey, cock, small } = /** @type {any} */ (actors);
  const clock = timers();
  const woken = [];
  let busy = false;
  let said = null;
  let time = 0;
  let after = -1;
  /** What happens when somebody on the way has got there. @type {{ who: string, run(): void }[]} */
  let arrivals = [];

  const heads = () => ({
    cat: [cat.group.position.x, 0.45, cat.group.position.z],
    dog: [MAT[0], 0.55, MAT[1]],
    donkey: [STRAW[0] + 0.3, 1, STRAW[1]],
    cock: [cock.group.position.x, cock.group.position.y + 0.35, cock.group.position.z],
  });
  const left = () => WHO.filter((who) => !woken.includes(who));
  /** The cock waits until the other three have had their turn. */
  const can = () => (left().length > 1 ? left().filter((who) => who !== 'cock') : left());

  /** Which way one looks from here to see that. */
  const towards = (from, to) => Math.atan2(to[0] - from[0], to[1] - from[1]);
  const where = (who) => [actors[who].group.position.x, actors[who].group.position.z];

  /** Walks there, and then. */
  function walks(who, points, turn, speed, run) {
    go[who].go(points, turn, speed);
    arrivals.push({ who, run });
  }

  /** Somebody leaves the ground and comes down somewhere else. `lean`: how far backward on the way. */
  function thrown(who, to, long, up, lean, then) {
    const one = /** @type {any} */ (actors[who]);
    const p = one.group.position;
    go[who].carried(p.x, p.y, p.z);
    one.flying = true;
    cast.arc(p, { x: to[0], y: 0, z: to[1] }, long, theatre.calm ? up * 0.3 : up, (k) => {
      go[who].carried(p.x, p.y, p.z);
      one.group.rotation.x = theatre.calm || k >= 1 ? 0 : -lean * Math.sin(Math.PI * k);
      if (k < 1) return;
      one.flying = false;
      go[who].put(to[0], to[1], go[who].me.turn);
      fx.puff(to[0], 0, to[1]);
      then?.();
    });
  }

  /** What is left behind flies off and lands. */
  function loses(thing, from, to) {
    cast.drop(thing, from);
    cast.arc(thing.position, { x: to[0], y: 0.06, z: to[1] }, 0.6, 0.7);
    cast.arc(thing.rotation, { x: 0, y: 5, z: 6.28 }, 0.6, 0.2);
  }

  const free = () => {
    busy = false;
  };

  /** He creeps to two little lights, which come to meet him, and scratch. */
  function meetsCat() {
    const home = where('cat');
    const me = NEAR.cat;
    const up = [me[0] - 0.7, me[1]];
    small.want = { ...CREEP, upLx: 1.1, elL: 0.3 };
    walks('small', [me], towards(me, CAT_AT), 1.6, () => {
      small.want = { ...PEER, upLx: 1.25, elL: 0.2 };
    });
    // Out of the dark by the fire, where he can see what it is: side by side, the two of them.
    walks('cat', [CAT_AT], towards(CAT_AT, me), 1.4, () => {
      clock.later(0.45, () => {
        cast.gleamAt(null);
        cat.do('hiss');
        sound('miaow');
      });
      // Up at his nose, claws first.
      clock.later(1.3, () => {
        cat.do('paw');
        thrown('cat', up, 0.4, 0.7, 0.75, () => thrown('cat', CAT_AT, 0.32, 0.2, 0));
      });
      clock.later(1.56, () => {
        const hand = items.match.object.position.clone();
        items.match.object.getWorldPosition(hand);
        items.match.flame.visible = false;
        loses(items.match.object, hand.toArray(), [me[0] + 0.2, 1.05]);
        small.want = {};
        small.do('ouch');
        sound('bonk');
        fx.spark([me[0] - 0.2, 1, me[1] + 0.3], 8);
        thrown('small', [me[0] + 0.65, me[1] + 0.2], 0.5, 0.35, 0.25);
      });
      clock.later(2.7, () => {
        go.cat.go([home], 0.35, 1.2);
        free();
      });
    });
  }

  /** The dog gets up, comes over, and has him by the trousers. */
  function meetsDog() {
    const me = NEAR.dog;
    const home = [MAT[0], MAT[1]];
    small.want = { ...CREEP };
    walks('small', [me], towards(me, DOG_AT), 1.6, () => {
      small.want = { ...CREEP, headP: 0.1 };
    });
    walks('dog', [[2.5, 0], DOG_AT], towards(DOG_AT, me), 1.5, () => {
      // Up he comes, and sees what it is.
      small.want = {};
      small.do('gasp');
      clock.later(0.25, () => {
        dog.do('snap');
        sound('woof');
      });
      clock.later(0.45, () => {
        // A piece of his trousers, in its mouth.
        dog.head.add(items.scrap);
        items.scrap.position.set(0, 0.005, 0.27);
        items.scrap.rotation.set(0.5, 0, 0);
        items.scrap.scale.setScalar(0.8);
        items.scrap.visible = true;
        small.want = {};
        small.do('hopfoot');
        sound('bonk');
        fx.bits([me[0] + 0.2, 0.4, me[1] + 0.2], 8, 1.2);
        // Two hops on one leg, away from it.
        thrown('small', [me[0] - 0.45, me[1] + 0.05], 0.34, 0.28, 0, () => {
          small.hop(0.14);
          thrown('small', [me[0] - 0.85, me[1] + 0.15], 0.34, 0.16, 0);
        });
      });
      clock.later(1.3, () => dog.do('shake'));
      clock.later(1.9, () => {
        go.dog.go([[2.5, 0.05], home], -0.9, 1.3);
        free();
      });
    });
  }

  /** He creeps up to something big, which turns round. */
  function meetsDonkey() {
    const me = NEAR.donkey;
    const home = [STRAW[0], STRAW[1]];
    small.want = { ...CREEP };
    walks('small', [me], towards(me, home), 1.5, () => {
      small.want = { ...PEER };
      // Round it comes, until its hind legs are where its nose was.
      clock.later(0.2, () => go.donkey.face(towards(home, me) + Math.PI));
      clock.later(1, () => {
        const k = HEELS / Math.hypot(home[0] - me[0], home[1] - me[1]);
        thrown('donkey', [me[0] + (home[0] - me[0]) * k, me[1] + (home[1] - me[1]) * k], 0.3, 0.16, 0);
      });
      clock.later(1.35, () => {
        donkey.do('kick');
        small.want = {};
        small.do('gasp');
      });
      clock.later(1.75, () => {
        sound('bray');
        sound('bonk');
        fx.spark([me[0] + 0.1, 0.6, me[1] + 0.25], 10);
        loses(items.sack, [me[0], 0.9, me[1]], [1.55, 1.25]);
        small.do('flail');
        // Off his feet and down on the seat of his trousers.
        small.want = { flop: 1 };
        thrown('small', [0.75, 0.75], 0.75, 0.85, 0.35, () => {
          sound('bonk');
          small.do('dizzy');
          fx.spark([0.75, 0.95, 1], 6);
          clock.later(0.5, () => fx.spark([0.75, 0.95, 1], 5));
          go.small.face(0.15);
        });
      });
      clock.later(3.6, () => {
        small.want = {};
        thrown('donkey', home, 0.35, 0.14, 0, () => go.donkey.face(0.75));
      });
      clock.later(4.4, free);
    });
  }

  const MEETS = { cat: meetsCat, dog: meetsDog, donkey: meetsDonkey };

  function wake(who) {
    if (busy || after >= 0 || !can().includes(who)) {
      /** @type {any} */ (actors[who])?.hop(0.08);
      sound('soft');
      return;
    }
    woken.push(who);
    said = SAID[who];
    busy = true;
    const one = /** @type {any} */ (actors[who]);
    Object.assign(one, { asleep: false, sit: false, want: {} });
    if (who === 'cock') last();
    else MEETS[who]();
  }

  /** Runs for his life: long strides, arms in the air. */
  function runs(points, turn) {
    small.longer = 1.7;
    small.want = { pitch: 0.2 };
    small.do('panic');
    go.small.go(points, turn, 3);
  }

  function last() {
    after = 0;
    cock.calling = 1;
    cock.do('flap');
    cry('crow');
    fx.wave([cock.group.position.x, cock.group.position.y + 0.75, cock.group.position.z + 0.5], 1.4);
    clock.later(0.4, () => {
      small.want = {};
      small.do('jump');
    });
    clock.later(1.25, () => {
      // The door flies open, and he is through it.
      places.inside.door();
      sound('creak');
      runs([[2.5, 0.05], [DOOR_X, -0.9], [DOOR_X, -3.6]], Math.PI);
    });
    clock.later(2.9, () => {
      cock.calling = 0;
      cut('bush', [0.1, 1.1, 5.4, 2.8], [0.1, 1.15, 4.2, 3.6]);
      places.bush.reset();
      dim(0.35);
      for (const other of [cat, dog, donkey, cock]) other.group.visible = false;
      for (const thing of [items.match.object, items.sack, items.scrap]) thing.visible = false;
      // Straight through the bush and towards us, and then away.
      go.small.put(1.7, -3.6, -0.5);
      runs([[0.5, -1.5], [-0.2, 0.1], [-1.4, 1.2], [-6.5, 0.9]], -1.6);
      sound('whoosh');
    });
    clock.later(3.8, () => {
      small.hop(0.2);
      places.bush.gap();
      places.bush.shiver(2);
      for (let i = 0; i < 14; i += 1) fx.leaf([0.1, 0.8, -0.2], i % 2 ? 1 : -1);
      fx.bits([0.1, 0.9, 0.05], 8, 1.4);
      sound('rattle');
    });
  }

  const under = (px, py) => {
    const at = heads();
    return theatre.nearest(left().map((who) => ({ what: who, at: at[who], r: 0.7, run() {} })), px, py)?.what;
  };

  return {
    get steps() {
      return woken.length;
    },
    get done() {
      return after >= 5.8;
    },
    get say() {
      return said;
    },
    start() {
      // Who is thrown or leaps tips about its own length, whichever way it faces.
      for (const one of [small, cat]) one.group.rotation.order = 'YXZ';
      // The cock on his beam is in the picture too.
      theatre.box(0.1, 1.75, 6.8, 4, [0.35, 1.8, 5.7, 5.4]);
      cat.asleep = false;
      cat.want = { lie: 1, lids: 0 };
    },
    /** @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (after >= 0) return false;
      const who = under(px, py);
      if (!who) {
        // A finger beside everybody wakes whose turn it is: nobody has to aim.
        if (down) this.step();
        return true;
      }
      // A finger that only passes does not keep poking.
      if (down || (!busy && can().includes(/** @type {any} */ (who)))) wake(who);
      return true;
    },
    step() {
      const who = can()[0];
      if (who && !busy && after < 0) wake(who);
    },
    byItself() {
      this.step();
    },
    coach() {
      const who = can()[0];
      if (after >= 0 || busy || !who) return null;
      return { kind: 'tap', at: [spot(theatre, heads()[who], 0.5)] };
    },
    help() {
      const who = can()[0];
      if (!who) return;
      shows(/** @type {any} */ (actors.pip), heads()[who], sound);
      /** @type {any} */ (actors[who]).hop(0.06);
    },
    update(dt) {
      time += dt;
      clock.update(dt);
      for (const one of arrivals.filter((a) => !go[a.who].going)) {
        arrivals = arrivals.filter((a) => a !== one);
        one.run();
      }
      if (after >= 0) {
        after += dt;
        return;
      }
      // He feels his way about with his match, and looks left and right without a sound.
      if (!busy) {
        const look = theatre.calm ? 0 : Math.sin(time * 1.1);
        small.want = { ...CREEP, upLx: 1.05, elL: 0.35, headY: look * 0.5, twist: look * 0.22 };
      }
    },
    stop() {
      clock.clear();
      arrivals = [];
      Object.assign(small, { flying: false, longer: 1 });
      for (const one of [small, cat]) {
        one.group.rotation.x = 0;
        one.group.rotation.order = 'XYZ';
      }
    },
  };
}
