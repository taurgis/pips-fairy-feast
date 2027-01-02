/**
 * @file Who and what plays in this tale: the five figures, how they walk, what mother's basket and the
 * cake do, and the flowers that fly into the basket.
 */

import { Mesh, MeshBasicMaterial, Quaternion, Vector3 } from 'three';
import { createPip } from 'pips-engine/fox/Pip.js';
import { TRAVEL } from 'pips-engine/fox/travel-moves.js';
import { show } from '../../render/figures/bake.js';
import { grandmother, mother, redHood } from '../../render/figures/cast.js';
import { ease, shadow } from '../../render/figures/shapes.js';
import { JAW } from '../../render/figures/jaw.js';
import { createWolf } from '../../render/figures/wolf.js';
import { cloudShape } from '../../render/cloud.js';
import { puffs, walker } from '../../render/stage/walk.js';
import { basket as makeBasket } from './places/parts.js';
import { eating } from './eating.js';
import { flutter } from './flutter.js';
import { fourQuestions } from './four.js';
import { picked } from './picked.js';
import { bees, hungHood, knife, slipper, stones, tallFlowers } from './game-props.js';
import { rugBump } from './rug-bump.js';
import { hunter as makeHunter } from './hunter.js';
import { bottle, capShapes, fallingCap, hanky, jug, needle, posy, scissors, thread } from './props.js';
import { scentTrail } from './scent-trail.js';

/** How the quilt lies over who is in the bed: each bump x, z, how wide, how long, how high. */
const LUMPS = {
  sitting: [[-2.7, -1.05, 0.75, 0.55, 0.12]],
  lying: (n = 0) => [[-2.7, -0.35, 0.8, 0.7, -0.05 - n * 0.03], [-2.7, 0, 0.6, 0.3, 0.05]],
  red: [[-2.7, -0.7, 0.45, 0.65, 0.22]],
};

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

  const four = fourQuestions(scene, wolf);
  const basket = makeBasket();
  const { cakeSet, plate, cake, eat, update: chewing } = eating(scene, { pip, wolf, sound });

  const go = Object.fromEntries(
    Object.entries(actors).map(([who, actor]) => [
      who,
      walker(actor, { fox: who === 'pip' || who === 'wolf', speed: PACE[who] }),
    ]),
  );
  const cloud = puffs(scene, () => {
    const soft = new MeshBasicMaterial({ color: '#fff6e0', transparent: true, opacity: 0.85, vertexColors: true });
    return new Mesh(cloudShape(1), soft);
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
    thread: thread(),
    bottle: bottle(),
    jug: jug(),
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
    things.stones.object, things.scent.object, things.slipper, things.rug.object, things.hood, things.thread, things.jug,
  );
  // Beside the lamp on her little table, with the flowers from the basket.
  things.jug.position.set(-0.43, 0.9, -2.26);
  things.jug.scale.setScalar(1.2);
  /** Where the thread goes in, while she sews. */
  let seam = null;
  const eye = new Vector3();
  const mouth = new Vector3();
  const way = new Vector3();
  const upright = new Vector3(0, 1, 0);
  const tilt = new Quaternion();

  const grip = new Vector3();

  /** Scissors point where the story needs them, whatever his arm does; he holds them by a ring. */
  function holdScissors() {
    const { aim } = things.scissors.userData;
    if (!things.scissors.visible || things.scissors.parent !== hunter.hand || !aim) return;
    hunter.hand.getWorldQuaternion(things.scissors.quaternion).invert().multiply(tilt.setFromUnitVectors(upright, way.copy(aim).normalize()));
    grip.set(0, 0.17, 0).applyQuaternion(things.scissors.quaternion);
    things.scissors.position.set(grip.x, grip.y - 0.04, grip.z + 0.05);
  }

  const neck = new Vector3();

  /** The bottle stays upright in his hand. To drink, its neck goes to his lips and its bottom up, clear of his beard. */
  function hold() {
    holdScissors();
    const flask = things.bottle;
    const { tip } = flask.userData;
    const hand = hunter.hand;
    if (!flask.visible || flask.parent !== hand || !tip) return;
    const torso = hand.parent.parent.parent;
    torso.updateWorldMatrix(true, true);
    torso.getWorldQuaternion(tilt);
    neck.set(0.1, -0.45, -0.9).normalize().applyQuaternion(tilt);
    way.copy(upright).lerp(neck, tip.x).normalize();
    // The middle of the bottle: its neck, 16 cm higher up, is just before his mouth.
    torso.localToWorld(mouth.set(0.06, 1.08, 0.5)).addScaledVector(neck, -0.16 * hunter.height);
    hand.worldToLocal(mouth);
    flask.position.set(0, -0.04, 0.05).lerp(mouth, tip.x);
    hand.getWorldQuaternion(flask.quaternion).invert().multiply(tilt.setFromUnitVectors(upright, way));
  }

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

  const { fly, regrow } = picked({ red, basket, sound });

  return {
    actors,
    people,
    go,
    basket,
    plate,
    lumps: LUMPS,
    four,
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
    /** The thread runs from the needle to `at`, or is gone. @param {Vector3 | null} at */
    sew(at) {
      seam = at;
    },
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
      basket.cake(true);
      basket.bottle(true);
      seam = null;
      things.scissors.open(0.04);
      for (const person of people) {
        person.over = 0;
        person.bare = false;
        person.lying = 0;
      }
      for (const thing of [things.cap, things.hanky, things.scissors, things.needle, things.bottle, things.knife, things.slipper, things.hood, things.posy, things.jug]) {
        thing.visible = false;
        thing.rotation.set(0, 0, 0);
      }
      for (const fox of [pip, wolf]) {
        fox.setPose(null);
        fox.look(null);
      }
      wolf.cap(false);
      four.reset();
      wolf.belly.set(0);
      wolf.belly.seam(false);
      Object.assign(wolf.turned, { headX: 0, headY: 0, headZ: 0, earL: 0, earR: 0, neck: 0 });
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
      four.update(dt, calm());
      // A fox that comes down from a leap sends up dust.
      for (const fox of [pip, wolf]) {
        if (fox.landed !== landed.get(fox)) {
          if (landed.has(fox) && fox.group.visible) fox.onLand();
          landed.set(fox, fox.landed);
        }
      }
      for (const flower of flowers) fly(flower, dt);
      chewing(dt);
      things.scissors.update(dt);
      hold();
      // From the eye of the needle, at its back, to the seam.
      things.thread.visible = false;
      if (seam && things.needle.visible) things.thread.run(things.needle.localToWorld(eye.set(0, -0.2, 0)), seam);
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
