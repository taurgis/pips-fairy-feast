/**
 * @file Who and what plays in this tale: the five figures, how they walk, what mother's basket and the
 * cake do, and the flowers that fly into the basket.
 */

import { Mesh, MeshBasicMaterial, SphereGeometry, Vector3 } from 'three';
import { createPip } from 'pips-engine/fox/Pip.js';
import { TRAVEL } from 'pips-engine/fox/travel-moves.js';
import { show } from '../../render/figures/bake.js';
import { grandmother, mother, redHood } from '../../render/figures/people.js';
import { ease, shadow } from '../../render/figures/shapes.js';
import { JAW } from '../../render/figures/jaw.js';
import { createWolf } from '../../render/figures/wolf.js';
import { puffs, walker } from '../../render/stage/walk.js';
import { basket as makeBasket } from './places/parts.js';
import { cakeProps, RADIUS } from './cake-props.js';
import { flutter } from './flutter.js';
import { bees, hungHood, knife, slipper, stones, tallFlowers } from './game-props.js';
import { rugBump } from './rug-bump.js';
import { bottle, capShapes, fallingCap, hanky, hunter as makeHunter, needle, posy, scissors } from './props.js';
import { scentTrail } from './scent-trail.js';

/** How the quilt lies over who is in the bed: each bump x, z, how wide, how long, how high. */
const LUMPS = {
  sitting: [[-2.7, -1.05, 0.75, 0.55, 0.12]],
  lying: (n = 0) => [[-2.7, -0.35, 0.8, 0.7, -0.05 - n * 0.03], [-2.7, 0, 0.6, 0.3, 0.05]],
  red: [[-2.7, -1.25, 0.45, 0.9, 0.24]],
};

/** When each of the two bites is taken, in seconds from when the piece sets off. */
const CHEWS = [1, 2.1];
/** How fast each of them walks. */
const PACE = { pip: 1.8, wolf: 1.9, red: 1.4, mother: 1.4, grandma: 1.1, hunter: 1.6 };

/**
 * @param {import('three').Scene} scene
 * @param {{ preset: 'saver'|'balanced'|'high', sound(name: string): void, calm(): boolean }} world
 */
export function createCast(scene, { preset, sound, calm }) {
  const pip = createPip({ preset, steady: true, travel: TRAVEL });
  pip.group.scale.setScalar(1.12);
  pip.group.add(shadow(0.42, 0.5));
  const wolf = createWolf({ preset, more: JAW });
  wolf.group.add(shadow(0.42, 0.5));
  const red = redHood();
  const mam = mother();
  const grandma = grandmother({ cap: capShapes() });
  const hunter = makeHunter();
  const people = [red, mam, grandma, hunter];
  const actors = { pip, wolf, red, mother: mam, grandma, hunter };
  for (const actor of Object.values(actors)) scene.add(actor.group);

  const basket = makeBasket();
  const cakeSet = cakeProps();
  const plate = cakeSet.object;
  plate.visible = false;
  scene.add(plate);
  let bites = [];
  const inPaw = new Vector3();
  const ahead = new Vector3();

  const go = Object.fromEntries(
    Object.entries(actors).map(([who, actor]) => [
      who,
      walker(actor, { fox: who === 'pip' || who === 'wolf', speed: PACE[who] }),
    ]),
  );
  const cloud = puffs(scene, () => {
    const puff = new MeshBasicMaterial({ color: '#fff6e0', transparent: true, opacity: 0.85 });
    return new Mesh(new SphereGeometry(1, 12, 9), puff);
  });
  for (const [who, w] of Object.entries(go)) {
    actors[who].onLand = () => {
      if (!calm()) cloud.at(w.me.x, w.me.z, 5, who === 'wolf' ? 1.5 : 0.9, w.me.y);
    };
  }
  const landed = new Map();

  const things = {
    cap: fallingCap(),
    hanky: hanky(),
    scissors: scissors(),
    needle: needle(),
    bottle: bottle(),
    cake: cakeSet,
    knife: knife(),
    tall: tallFlowers(),
    bees: bees(),
    flutter: flutter(),
    stones: stones(),
    scent: scentTrail(),
    slipper: slipper(),
    rug: rugBump(),
    hood: hungHood(),
    posy: posy(),
  };
  // In her other hand: the basket is in the first.
  red.arms[1].hand.add(things.posy);
  things.posy.position.set(red.arms[1].s * 0.08, 0.03, 0.15);
  things.posy.scale.setScalar(1.2);
  scene.add(
    things.cap, things.hanky, things.knife, things.tall.object, things.bees.object, things.flutter.object,
    things.stones.object, things.scent.object, things.slipper, things.rug.object, things.hood,
  );
  /** What flies or hops in an arc. */
  let arcs = [];

  /**
   * Takes `at` (anything with x, y and z) to `to` in an arc.
   * @param {any} at @param {{ x: number, y: number, z: number }} to @param {number} long seconds
   * @param {number} up how high the arc goes @param {(k: number) => void} [also] with every step, 0 to 1
   */
  function arc(at, to, long, up, also) {
    arcs.push({ at, from: { x: at.x, y: at.y, z: at.z }, to, long, up, also, t: 0 });
  }

  /** A cloud of dust, big enough to hide what happens. */
  function poof(x, z, y) {
    // A thick cloud in the middle and a ring of smaller puffs round it.
    if (!calm()) {
      cloud.at(x, z + 0.2, 5, 4.6, y - 0.2, 0.9);
      cloud.at(x, z + 0.3, 8, 2.4, y, 2.6);
    }
    sound('gulp');
  }

  /** The little cloud at a mouth that snaps shut. */
  function puff(x, z, y) {
    if (!calm()) cloud.at(x, z, 5, 1.1, y, 1.3);
    sound('gulp');
  }

  /** Puts a thing in somebody's hand. */
  function give(who, thing) {
    who.hand.add(thing);
    thing.position.set(0, -0.04, 0.05);
    thing.visible = true;
  }

  /** Somebody comes out of somewhere: small at first, in an arc to where they stand. */
  function hopOut(who, from, to, turn) {
    const person = actors[who];
    const w = go[who];
    w.put(from[0], from[2], turn, from[1]);
    person.group.scale.setScalar(person.height * 0.3);
    arc(w.me, { x: to[0], y: 0, z: to[1] }, 0.9, calm() ? 0.2 : 0.85, (k) => person.group.scale.setScalar(person.height * Math.min(1, 0.3 + k * 1.4)));
    sound('boing');
  }

  /** Puts the basket in somebody's hand. */
  function held(who) {
    for (const person of people) person.held = null;
    who.hand.add(basket);
    who.held = basket;
    basket.position.set(0, -0.2, 0.02);
    basket.scale.setScalar(1.1);
    basket.visible = true;
  }

  /** A whole cake on the plate, or no plate at all. */
  function cake(on) {
    plate.visible = on;
    bites = [];
    if (on) cakeSet.cut();
  }

  /** A piece of cake goes to whoever eats it: held a moment, two bites, gone. @param {number} i @param {any} [who] */
  function eat(i, who) {
    const piece = cakeSet.pieces[i];
    Object.assign(piece, { gone: true, target: true });
    const [x, z] = cakeSet.middle(i);
    // A wedge is drawn about the middle of the whole cake: this far off is its own middle.
    bites.push({ piece, who, t: 0, taken: 0, from: piece.slot.position.clone(), off: new Vector3(x * RADIUS * 0.6, 0.17, z * RADIUS * 0.6) });
    who?.do?.('eat');
    sound(who ? 'pop' : 'munch');
  }

  /** One piece on its way: to the paw of a person or the mouth of a fox, where it stays while it is eaten. */
  function chew(bite, dt) {
    const { piece, who } = bite;
    bite.t += dt;
    if (!who) {
      piece.slot.scale.setScalar(Math.max(0.001, 1 - ease((bite.t - 0.45) / 0.35)));
      return;
    }
    const fox = who === pip || who === wolf;
    if (who === wolf) {
      // His painted mouth has no place of its own while it is shut: just before the hinge of his jaw.
      who.bones.jaw.getWorldPosition(inPaw).addScaledVector(who.group.getWorldDirection(ahead), 0.42);
      inPaw.y -= 0.24;
    } else (fox ? who.bones.mouth : who.arms[1].hand).getWorldPosition(inPaw);
    if (!fox) inPaw.y += 0.1;
    plate.worldToLocal(inPaw);
    const k = ease(bite.t / 0.6);
    const taken = CHEWS.filter((at) => bite.t >= at).length;
    if (taken > bite.taken) {
      bite.taken = taken;
      sound('munch');
      // A fox jumps for joy once it is all gone.
      if (fox && taken === CHEWS.length) who.setPose('cheer');
    }
    const size = Math.max(0.001, (1 - 0.45 * k) * [1, 0.62, 0.001][taken]);
    piece.slot.scale.setScalar(size);
    piece.slot.position.lerpVectors(bite.from, inPaw.addScaledVector(bite.off, -size), k);
    piece.slot.position.y += Math.sin(k * Math.PI) * 0.25;
  }

  /** The plate goes once it is empty. */
  function clearAway() {
    if (bites.length < 4 || !plate.visible || bites.some((bite) => bite.who && bite.t < CHEWS[1] + 0.3)) return;
    plate.visible = false;
    sound('pop');
  }

  /** A sneeze: a jerk of the whole fox, a cloud, and the sound of it. */
  function sneeze() {
    pip.setPose('oops');
    pip.hop(0.1);
    const at = go.pip.me;
    if (!calm()) cloud.at(at.x + Math.sin(at.turn) * 0.6, at.z + Math.cos(at.turn) * 0.6, 6, 1.2, 0.7);
    sound('sneeze');
  }

  /**
   * A flower goes first to the hand that picks it, when `wait` says so, and then into the basket.
   * @param {any} flower @param {number} [wait] seconds before it comes off
   */
  function pluck(flower, wait = 0) {
    const u = flower.userData;
    if (u.gone || u.wait) return;
    u.wait = wait;
    u.slow = wait > 0;
    if (!wait) {
      u.gone = 0.001;
      sound('pop');
    }
  }

  const hand = new Vector3();
  const bag = new Vector3();
  /** @param {any} flower @param {number} dt */
  function fly(flower, dt) {
    const u = flower.userData;
    if (u.wait) {
      u.wait -= dt;
      if (u.wait <= 0) {
        u.wait = 0;
        u.gone = 0.001;
        sound('pop');
      }
      return;
    }
    if (!u.gone || u.away) return;
    u.gone += dt;
    red.arms[1].hand.getWorldPosition(hand);
    if (basket.visible) basket.getWorldPosition(bag);
    else red.head.getWorldPosition(bag);
    const stay = u.slow ? 1.05 : 0;
    const a = u.slow ? ease(u.gone / 0.22) : 0;
    const b = ease((u.gone - stay) / 0.6);
    const x = u.x + (hand.x - u.x) * a;
    const y = (hand.y - 0.24) * a;
    const z = u.z + (hand.z + 0.06 - u.z) * a;
    flower.position.set(x + (bag.x - x) * b, y + (bag.y - y) * b + Math.sin(b * Math.PI) * 0.5, z + (bag.z - z) * b);
    flower.scale.setScalar(1 - b * 0.6);
    flower.rotation.z = b * 2.2 + (u.slow ? -0.25 * a * (1 - b) : 0);
    if (u.gone >= stay + 0.6) {
      u.away = true;
      show(flower, false);
      red.hop(0.03);
    }
  }

  /** The flowers back where they grow. @param {any[]} flowers */
  function regrow(flowers) {
    for (const f of flowers) {
      const u = f.userData;
      u.x ??= f.position.x;
      u.z ??= f.position.z;
      Object.assign(u, { gone: 0, wait: 0, away: false });
      show(f, true);
      f.position.set(u.x, 0, u.z);
    }
  }

  return {
    actors,
    people,
    go,
    basket,
    plate,
    lumps: LUMPS,
    sneeze,
    things,
    arc,
    poof,
    puff,
    give,
    hopOut,
    held,
    cake,
    eat,
    pluck,
    regrow,
    /** Everybody leaves the stage and forgets the page before. */
    clear() {
      cloud.clear();
      cake(false);
      for (const actor of Object.values(actors)) actor.group.visible = false;
      for (const person of people) {
        person.want = {};
        Object.assign(person, { asleep: false, sit: false, held: null });
        person.group.scale.setScalar(person.height);
        person.settle();
      }
      show(grandma.cap, false);
      arcs = [];
      things.flutter.show(false);
      things.bees.round(null);
      things.tall.object.visible = false;
      things.stones.object.visible = false;
      things.scent.object.visible = false;
      things.rug.object.visible = false;
      basket.flower(-1);
      for (const person of people) {
        person.over = 0;
        person.bare = false;
        person.lying = 0;
      }
      for (const thing of [things.cap, things.hanky, things.scissors, things.needle, things.bottle, things.knife, things.slipper, things.hood, things.posy]) {
        thing.visible = false;
        thing.rotation.set(0, 0, 0);
      }
      for (const fox of [pip, wolf]) {
        fox.setPose(null);
        fox.look(null);
      }
      wolf.cap(false);
      wolf.belly.set(0);
      wolf.belly.seam(false);
      Object.assign(wolf.turned, { headX: 0, headY: 0, headZ: 0, earL: 0, earR: 0 });
      wolf.gape(false);
      wolf.doze(false);
      wolf.lie(false, true);
      held(red);
      landed.clear();
    },
    setCalm(value) {
      pip.setCalm(value);
      wolf.setCalm(value);
      for (const person of people) person.calm = value;
    },
    /** A figure starts to speak a sentence of `seconds`. */
    say(who, seconds) {
      const actor = actors[who];
      if (actor && actor !== pip && actor !== wolf) actor.say(seconds);
    },
    /** How loud the voice is now, 0 to 1: mouths and hands move along. */
    loud(who, level) {
      const actor = actors[who];
      if (actor === pip || actor === wolf) {
        if (level > 0.2) actor.say(0.12);
      } else actor?.loud(level);
    },
    /** @param {number} dt @param {any[]} [flowers] */
    update(dt, flowers = []) {
      for (const [who, w] of Object.entries(go)) if (actors[who].group.visible) w.update(dt, calm());
      for (const actor of Object.values(actors)) if (actor.group.visible) actor.update(dt);
      // A fox that comes down from a leap sends up dust.
      for (const fox of [pip, wolf]) {
        if (fox.landed !== landed.get(fox)) {
          if (landed.has(fox) && fox.group.visible) fox.onLand();
          landed.set(fox, fox.landed);
        }
      }
      for (const flower of flowers) fly(flower, dt);
      for (const bite of bites) chew(bite, dt);
      clearAway();
      if (plate.visible) cakeSet.update(dt);
      things.flutter.update(dt, calm());
      // The flowers stay upright, however her arm turns.
      if (things.posy.visible) things.posy.parent.getWorldQuaternion(things.posy.quaternion).invert();
      for (const a of arcs) {
        a.t += dt;
        const k = ease(a.t / a.long);
        a.at.x = a.from.x + (a.to.x - a.from.x) * k;
        a.at.y = a.from.y + (a.to.y - a.from.y) * k + Math.sin(k * Math.PI) * a.up;
        a.at.z = a.from.z + (a.to.z - a.from.z) * k;
        a.also?.(k);
      }
      arcs = arcs.filter((a) => a.t < a.long);
      cloud.update(dt);
    },
  };
}
