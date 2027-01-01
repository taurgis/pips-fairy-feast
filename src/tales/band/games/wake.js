/**
 * @file Wake them: in the dark the robber creeps about with his match. Whoever is touched or stroked wakes,
 * and gives him a hiss, a snap or a kick; he flies through the room and loses something each time. The cock
 * comes last, and very loud, and off he goes straight through the hedge.
 */

import { ease } from '../../../render/figures/shapes.js';
import { spot, timers, shows } from '../../../render/stage/kit.js';
import { DOOR_X, MAT, STRAW } from '../places/inside.js';

const WHO = /** @type {const} */ (['cat', 'dog', 'donkey', 'cock']);
/** The sentences that belong to each. */
const SAID = { cat: [4, 4], dog: [5, 5], donkey: [6, 6], cock: [7, 8] };
/** Where he stumbles to before each of them deals with him. */
// Each far enough from the others that he hits nobody on the way.
const NEAR = { cat: [-1.9, 0.2], dog: [1.6, 0.5], donkey: [0.05, 0.4] };
const MIDDLE = Object.freeze([0.8, 0.8]);
/** How high his middle is: he tumbles about it. */
const MIDDLE_OF_HIM = 0.5;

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

  const heads = () => ({
    cat: [cat.group.position.x, 0.45, cat.group.position.z],
    dog: [MAT[0], 0.55, MAT[1]],
    donkey: [STRAW[0] + 0.3, 1, STRAW[1]],
    cock: [cock.group.position.x, cock.group.position.y + 0.35, cock.group.position.z],
  });
  const left = () => WHO.filter((who) => !woken.includes(who));
  /** The cock waits until the other three have had their turn. */
  const can = () => (left().length > 1 ? left().filter((who) => who !== 'cock') : left());

  /** He flies, tumbling over sideways. */
  function flies(to, long, up, then) {
    const p = small.group.position;
    const from = p.x;
    cast.arc(p, { x: to[0], y: to[1], z: to[2] }, long, up, (k) => {
      // Up first, then over, about his middle and not about his feet: or he sweeps through the room.
      // He comes into the tumble and out of it, not all at once.
      const turn = ease((k - 0.2) / 0.7);
      const a = theatre.calm || turn >= 1 ? 0 : turn * Math.PI * 2 * (to[0] > from ? -1 : 1);
      small.group.rotation.z = a;
      p.x += Math.sin(a) * MIDDLE_OF_HIM;
      p.y += MIDDLE_OF_HIM * (1 - Math.cos(a));
      if (k < 1) return;
      small.group.rotation.z = 0;
      go.small.put(to[0], to[2], go.small.me.turn, to[1]);
      then?.();
    });
    go.small.carried(p.x, p.y, p.z);
  }

  /** What he loses on the way, one thing each time: his match first, which goes out. */
  function loses(i) {
    const thing = [items.match.object, items.sack, items.scrap][i];
    if (!thing) return;
    const p = small.group.position;
    if (!i) items.match.flame.visible = false;
    cast.drop(thing, [p.x, 1.1, p.z]);
    cast.arc(thing.position, { x: p.x + (i === 1 ? 0.7 : -0.7), y: 0.06, z: 1.05 }, 0.7, 0.8);
    cast.arc(thing.rotation, { x: 0, y: 5, z: 6.28 }, 0.7, 0.2);
  }

  function act(who) {
    const one = /** @type {any} */ (actors[who]);
    const p = small.group.position;
    const turn = Math.atan2(p.x - one.group.position.x, p.z - one.group.position.z);
    if (who === 'cat') {
      cast.gleamAt(null);
      go.cat.face(turn);
      one.do('hiss');
      one.hop(0.25);
      sound('miaow');
    } else if (who === 'dog') {
      go.dog.face(turn);
      one.do('snap');
      one.hop(0.15);
      sound('woof');
    } else {
      // Its hind legs are what he gets.
      go.donkey.face(turn + Math.PI);
      clock.later(0.25, () => {
        one.do('kick');
        sound('bray');
      });
    }
  }

  function wake(who) {
    if (busy || after >= 0 || !can().includes(who)) {
      /** @type {any} */ (actors[who])?.hop(0.08);
      sound('soft');
      return;
    }
    const n = woken.length;
    woken.push(who);
    said = SAID[who];
    busy = true;
    const one = /** @type {any} */ (actors[who]);
    Object.assign(one, { asleep: false, sit: false, want: {} });
    if (who === 'cock') {
      last();
      return;
    }
    const near = NEAR[who];
    flies([near[0], 0, near[1]], 0.45, 0.3, () => {
      act(who);
      clock.later(who === 'donkey' ? 0.6 : 0.4, () => {
        sound('bonk');
        small.do('gasp');
        fx.spark([near[0], 0.8, near[1] + 0.3], 8);
        loses(n);
        flies([MIDDLE[0] + (n - 1) * 0.25, 0, MIDDLE[1]], 0.75, 1.35, () => {
          busy = false;
        });
      });
    });
  }

  function last() {
    after = 0;
    cock.calling = 1;
    cock.do('flap');
    cry('crow');
    fx.wave([cock.group.position.x, cock.group.position.y + 0.75, cock.group.position.z + 0.5], 1.4);
    clock.later(0.5, () => {
      small.do('jump');
      // The door flies open, and he is through it.
      places.inside.door();
      sound('creak');
      flies([DOOR_X, 0.1, -1.35], 0.55, 1.3, () => flies([DOOR_X, 0, -3.5], 0.3, 0.1));
    });
    clock.later(1.7, () => {
      cock.calling = 0;
      cut('bush', [0.1, 1.1, 5.4, 2.8], [0.1, 1.15, 4.2, 3.6]);
      places.bush.reset();
      dim(0.35);
      for (const other of [cat, dog, donkey, cock]) other.group.visible = false;
      for (const thing of [items.match.object, items.sack, items.scrap]) thing.visible = false;
      // Straight through the bush and towards us, and then away.
      go.small.put(1.7, -3.6, -0.5, 0.5);
      flies([-0.75, 0, 1.2], 0.8, 0.4, () => go.small.go([[-2.4, 1.3], [-6.5, 0.9]], -1.6, 3.2));
      sound('whoosh');
    });
    clock.later(2.2, () => {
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
      return after >= 4.4;
    },
    get say() {
      return said;
    },
    start() {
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
      if (after >= 0) {
        after += dt;
        return;
      }
      // He gropes about with his match.
      if (!busy && !theatre.calm) {
        go.small.me.turn = -1.75 + Math.sin(time * 1.3) * 1.1;
        small.want = { headP: 0.1, lean: 0.2 };
      }
    },
    stop() {
      clock.clear();
      small.group.rotation.z = 0;
    },
  };
}
