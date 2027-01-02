/**
 * @file Who did that? Bring each thing to whom it belongs: the bowls, and at last the chair in pieces. The
 * right bear takes it, looks in, turns it and says it. A wrong one gives it back, shaking his head.
 */

import { Euler, Quaternion } from 'three';
import { clamp, far, onHead, ring } from './kit.js';

/** What is brought, to whom, and the sentences that follow. */
const TURNS = /** @type {const} */ ([
  { thing: 'b1', owner: 'b1', say: [1, 2], how: 'rumble', noise: 'growl' },
  { thing: 'b2', owner: 'b2', say: [3, 4], how: 'mumble', noise: 'soft' },
  { thing: 'b3', owner: 'b3', say: [5, 7], how: 'empty', noise: 'squeak' },
  { thing: 'chair', owner: 'b3', say: [8, 14], how: 'peer', noise: 'soft' },
]);
const WHO = /** @type {const} */ (['b1', 'b2', 'b3']);
/** Where the thing hangs that waits to be brought. */
const SHOW = Object.freeze([-0.6, 1.25, 0.55]);
/** Where the chair in pieces is put down, near enough for one picture with all three. */
export const PIECES = Object.freeze([0.8, 0.5]);
/** How high the middle of the chair in pieces is above what moves it. */
const LIFT = 0.3;
/** The bowl as a hat: where its rim is on the head, how large it is then, and how far it sits back. */
const HAT = Object.freeze({ rim: 0.4, big: 1.15, back: -0.12 });
const TURN = new Quaternion();
const LEAN = new Euler();

/** @param {import('./set.js').Stage} stage */
export function whoAct({ theatre, cast, sound }) {
  const { actors, things, fx } = cast;
  const chair = things.chairs.b3;
  let turn = 0;
  let held = false;
  /** The thing on its way or in somebody's paws. */
  let trip = null;
  let done = false;
  let time = 0;
  let after = 0;
  let say = null;
  /** The bowl on the small one's head. @type {{ on: any, thing: any, t: number }|null} */
  let hat = null;

  const now = () => TURNS[Math.min(turn, 3)];
  const object = () => (now().thing === 'chair' ? chair : things.bowls[now().thing]);
  const home = () => (now().thing === 'chair' ? [PIECES[0], 0.45, PIECES[1] + 0.15] : SHOW);
  const grip = () => [object().position.x, object().position.y + (now().thing === 'chair' ? LIFT : 0.1), object().position.z];
  const chest = (who) => {
    const g = actors[who].group.position;
    const s = actors[who].group.scale.x;
    // At their tummy, well under the chin: a bowl any higher hides the face.
    return [g.x, 0.66 * s, g.z + 0.54 * s];
  };

  function bring(who) {
    if (done || trip || turn > 3) return;
    held = false;
    const o = object();
    trip = { who, t: 0, from: [o.position.x, o.position.y, o.position.z], right: who === now().owner };
    for (const w of WHO) actors[w].look([o.position.x, o.position.y, o.position.z]);
    sound('soft');
  }

  /**
   * The bowl upside down on a head, over the ears and above the eyes, turned with it. `flip` 0 to 1 turns it
   * over; `tip` rocks it.
   * @param {any} bear @param {any} thing
   */
  function wear(bear, thing, flip, tip = 0) {
    const grown = bear.group.scale.x;
    // The bowl stands on its foot; upside down that is its top, as high above the rim as it is deep.
    const deep = thing.userData.high * HAT.big;
    thing.position.set(...onHead(bear, [0, HAT.rim + deep / grown, 0]));
    bear.head.getWorldQuaternion(thing.quaternion);
    thing.quaternion.multiply(TURN.setFromEuler(LEAN.set((HAT.back - Math.PI) * flip + 0.42 * (1 - flip), 0, tip)));
    thing.scale.setScalar(1 + (HAT.big - 1) * flip);
  }

  function step(dt) {
    const o = object();
    const t = trip;
    t.t += dt;
    const to = chest(t.who);
    if (now().thing === 'chair') {
      // Held well out in front, clear of the table and of his own tummy.
      to[0] += 0.52;
      to[1] -= LIFT;
      to[2] += 0.55;
    }
    const fly = clamp(t.t / 0.45);
    if (!t.right) {
      // Not mine: a shake of the head, and it goes back.
      const back = home();
      const k = t.t < 1.1 ? fly : 1 - clamp((t.t - 1.1) / 0.5);
      o.position.set(t.from[0] + (to[0] - t.from[0]) * k, t.from[1] + (to[1] - t.from[1]) * k + Math.sin(Math.PI * k) * 0.3, t.from[2] + (to[2] - t.from[2]) * k);
      if (t.t > 0.45 && !t.shook) {
        t.shook = true;
        actors[t.who].do('no');
        sound('grunt');
      }
      if (t.t > 1.6) {
        o.position.set(back[0], back[1], back[2]);
        trip = null;
      }
      return;
    }
    if (t.t < 0.45) {
      o.position.set(t.from[0] + (to[0] - t.from[0]) * fly, t.from[1] + (to[1] - t.from[1]) * fly + Math.sin(Math.PI * fly) * 0.3, t.from[2] + (to[2] - t.from[2]) * fly);
      return;
    }
    const b = actors[t.who];
    if (!t.took) {
      t.took = true;
      say = [...now().say];
      turn += 1;
      t.spec = TURNS[turn - 1];
      b.look([to[0], to[1], to[2]]);
      b.do(t.spec.how);
      sound(t.spec.noise);
      if (t.spec.owner === 'b3') sound('clink');
    }
    const u = t.t - 0.45;
    const thing = t.spec.thing === 'chair' ? chair : things.bowls[t.spec.thing];
    if (t.spec.thing === 'b3' && u > 0.7) {
      // On his head, to see whether there is really nothing left in it: there it stays, as a hat.
      const k = clamp((u - 0.7) / 0.4);
      wear(b, thing, k);
      thing.position.y += Math.sin(Math.PI * k) * 0.35;
      thing.position.x += (to[0] - thing.position.x) * (1 - k);
      thing.position.y += (to[1] - thing.position.y) * (1 - k);
      thing.position.z += (to[2] - thing.position.z) * (1 - k);
      if (k >= 1) hat = { on: b, thing, t: 0 };
    } else if (t.spec.thing !== 'chair') {
      thing.position.set(to[0], to[1], to[2]);
      // Looks in, and turns it over.
      thing.rotation.x = u < 0.4 ? u * 1.8 : Math.max(0, 0.72 - (u - 0.4));
      if (u > 0.9) thing.rotation.z = Math.min(Math.PI, (u - 0.9) * 6);
    } else thing.position.set(to[0], to[1] + Math.sin(u * 9) * 0.04, to[2]);
    if (u > 1.7) {
      // The chair is put down before them; a bowl goes back on the table, so that the next can be shown.
      if (t.spec.thing === 'chair') cast.arc(chair.position, { x: PIECES[0], y: 0, z: PIECES[1] }, 0.5, 0.3);
      if (t.spec.thing === 'b1' || t.spec.thing === 'b2') {
        const g = actors[t.who].group.position;
        thing.position.set(clamp(g.x, -2.15, -0.35), 0.77, -0.5);
        thing.rotation.set(0, 0, 0);
      }
      trip = null;
      for (const w of WHO) actors[w].look(null);
      // The hat goes where his head goes from now on (update).
      // The chair lies over at the right: it is fetched, and the camera moves to see it arrive.
      if (turn === 3) theatre.box(-0.7, 1.25, 5.6, 3.1, [-0.45, 1.15, 5.5, 3.3]);
      if (turn < 4) {
        const at = home();
        const nextOne = object();
        cast.arc(nextOne.position, { x: at[0], y: at[1], z: at[2] }, 0.4, 0.2);
        if (now().thing !== 'chair') nextOne.rotation.set(0.35, 0, 0);
      }
    }
  }

  return {
    get steps() {
      return turn;
    },
    get done() {
      return done;
    },
    get say() {
      return say;
    },
    start() {
      // Whoever is still on the way walks on to the table while the first bowl is shown.
      const at = home();
      for (const who of WHO) actors[who].group.visible = true;
      cast.arc(object().position, { x: at[0], y: at[1], z: at[2] }, 0.5, 0.25);
      object().rotation.set(0.35, 0, 0);
      theatre.box(-0.7, 1.3, 5.2, 3, [-1.05, 1.2, 4.3, 3.2]);
    },
    touch(px, py, first) {
      if (done || trip) return false;
      if (first) {
        if (far(theatre, grip(), px, py) < 70) {
          held = { px, py, moved: false };
          return true;
        }
        // A tap on a bear gives it to that bear; a tap beside them all finds the right one: nobody has to aim.
        bring(WHO.find((w) => far(theatre, chest(w), px, py) < 70) ?? now().owner);
        return true;
      }
      if (!held) return false;
      if (Math.hypot(px - held.px, py - held.py) > 8) held.moved = true;
      const p = theatre.atDepth(px, py, 0.2);
      object().position.set(p[0], clamp(p[1], 0.5, 2.4) - (now().thing === 'chair' ? LIFT : 0.1), 0.2);
      return true;
    },
    lift() {
      if (!held || trip) return;
      const at = theatre.onScreen(...grip());
      const who = WHO.reduce((a, b) => (far(theatre, chest(a), at.x, at.y) < far(theatre, chest(b), at.x, at.y) ? a : b));
      // A tap on the thing itself hands it to its owner.
      if (!held.moved) bring(now().owner);
      else if (far(theatre, chest(who), at.x, at.y) < 110) bring(who);
      held = false;
    },
    step: () => bring(now().owner),
    byItself: () => bring(now().owner),
    help() {
      actors[now().owner].do('point');
      sound('soft');
    },
    coach() {
      if (done || trip || held || turn > 3) return null;
      const goal = theatre.onScreen(...chest(now().owner));
      return { kind: 'drag', at: [ring(theatre, grip(), 0.3)], to: { x: goal.x, y: goal.y } };
    },
    update(dt) {
      time += dt;
      if (hat) {
        // It rocks as it settles.
        hat.t += dt;
        wear(hat.on, hat.thing, 1, theatre.calm ? 0.1 : Math.sin(hat.t * 11) * 0.28 * Math.max(0, 1 - hat.t));
      }
      if (trip) step(dt);
      else if (!held && turn < 4 && !theatre.calm) object().rotation.z = Math.sin(time * 3) * 0.09;
      if (turn >= 4 && !trip && !done) {
        after += dt;
        if (after > 0.4) {
          done = true;
          fx.stars([0, 2.2, 0.3], 8);
        }
      }
    },
    stop() {
      hat?.thing.scale.setScalar(1);
      hat = null;
    },
  };
}
