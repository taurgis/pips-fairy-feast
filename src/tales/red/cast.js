/**
 * @file Who and what plays in this tale: the five figures, how they walk, what mother's basket and the
 * cake do, and the flowers that fly into the basket.
 */

import { Group, Mesh, MeshBasicMaterial, SphereGeometry, Vector3 } from 'three';
import { createPip } from 'pips-engine/fox/Pip.js';
import { TRAVEL } from 'pips-engine/fox/travel-moves.js';
import { bake, show } from '../../render/figures/bake.js';
import { grandmother, mother, redHood } from '../../render/figures/people.js';
import { ball, ease, shadow, solid } from '../../render/figures/shapes.js';
import { createWolf } from '../../render/figures/wolf.js';
import { puffs, walker } from '../../render/stage/walk.js';
import { basket as makeBasket } from './places/parts.js';
import {
  bottle, capShapes, fallingCap, hanky, hunter as makeHunter, needle, scents, scissors, tummy,
} from './props.js';

/** How fast each of them walks. */
const PACE = { pip: 1.8, wolf: 1.9, red: 1.4, mother: 1.4, grandma: 1.1, hunter: 1.6 };

/** The cake on a plate, in four pieces that can each come off. */
function cakeOnPlate() {
  const whole = new Group();
  whole.add(solid([ball([0, 0.02, 0], [0.42, 0.03, 0.42], '#fff8ea')]));
  const parts = [0, 1, 2, 3].map((i) => {
    const a = ((i + 0.5) * Math.PI) / 2;
    const at = (r, y) => [Math.cos(a) * r, y, Math.sin(a) * r];
    const piece = solid([
      ball(at(0.15, 0.12), [0.14, 0.11, 0.14], '#d9984f'),
      ball(at(0.15, 0.2), [0.115, 0.05, 0.115], '#fff3e2'),
      ball(at(0.14, 0.26), 0.035, '#d8262f'),
    ]);
    whole.add(piece);
    return piece;
  });
  const tree = bake(whole);
  return { plate: tree.object, pieces: parts.map(tree.bone) };
}

/**
 * @param {import('three').Scene} scene
 * @param {{ preset: 'saver'|'balanced'|'high', sound(name: string): void, calm(): boolean }} world
 */
export function createCast(scene, { preset, sound, calm }) {
  const pip = createPip({ preset, steady: true, travel: TRAVEL });
  pip.group.scale.setScalar(1.12);
  pip.group.add(shadow(0.42, 0.5));
  const wolf = createWolf({ preset });
  wolf.group.add(shadow(0.42, 0.5));
  const red = redHood();
  const mam = mother();
  const grandma = grandmother({ cap: capShapes() });
  const hunter = makeHunter();
  const people = [red, mam, grandma, hunter];
  const actors = { pip, wolf, red, mother: mam, grandma, hunter };
  for (const actor of Object.values(actors)) scene.add(actor.group);

  const basket = makeBasket();
  const { plate, pieces } = cakeOnPlate();
  scene.add(plate);
  let bites = [];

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
    belly: tummy(),
    cap: fallingCap(),
    hanky: hanky(),
    scissors: scissors(),
    needle: needle(),
    bottle: bottle(),
    scents: scents(),
  };
  scene.add(things.belly.object, things.cap, things.hanky, things.scents.object);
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
    arc(w.me, { x: to[0], y: 0, z: to[1] }, 0.9, calm() ? 0.2 : 1.1, (k) => person.group.scale.setScalar(person.height * Math.min(1, 0.3 + k * 1.4)));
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
    for (const piece of pieces) {
      show(piece, true);
      piece.position.set(0, 0, 0);
      piece.userData.gone = false;
    }
  }

  /** A piece of cake goes up, with a bite. */
  function eat(i, who) {
    who?.do('eat');
    pieces[i].userData.gone = true;
    bites.push({ piece: pieces[i], t: 0 });
    sound('munch');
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
    pieces,
    things,
    arc,
    poof,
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
      things.belly.hide();
      things.scents.object.visible = false;
      for (const thing of [things.cap, things.hanky, things.scissors, things.needle, things.bottle]) {
        thing.visible = false;
        thing.rotation.set(0, 0, 0);
      }
      for (const fox of [pip, wolf]) {
        fox.setPose(null);
        fox.look(null);
      }
      wolf.cap(false);
      basket.cake.visible = true;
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
      for (const bite of bites) {
        bite.t += dt;
        const k = ease(bite.t / 0.5);
        bite.piece.position.y = k * 0.5;
        bite.piece.scale.setScalar(Math.max(0.001, 1 - k));
        if (bite.t > 0.5) show(bite.piece, false);
      }
      for (const a of arcs) {
        a.t += dt;
        const k = ease(a.t / a.long);
        a.at.x = a.from.x + (a.to.x - a.from.x) * k;
        a.at.y = a.from.y + (a.to.y - a.from.y) * k + Math.sin(k * Math.PI) * a.up;
        a.at.z = a.from.z + (a.to.z - a.from.z) * k;
        a.also?.(k);
      }
      arcs = arcs.filter((a) => a.t < a.long);
      things.belly.update(dt, calm());
      cloud.update(dt);
    },
  };
}
