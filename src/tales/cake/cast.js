/**
 * @file Who and what plays in this tale: Hansel and Gretel, their father, the old woman (and the same one
 * black with soot), Pip, the wolf, the duck and the birds; how they walk, what rides on the duck, what flies
 * in an arc, and the small things they hand on.
 */

import { createPip } from 'pips-engine/fox/Pip.js';
import { TRAVEL } from 'pips-engine/fox/travel-moves.js';
import { Mesh, MeshBasicMaterial, Vector3 } from 'three';
import { cloudShape } from '../../render/cloud.js';
import { ease, shadow } from '../../render/figures/shapes.js';
import { createWolf } from '../../render/figures/wolf.js';
import { CLOTH } from '../../render/figures/wolf-cloth.js';
import { puffs, walker } from '../../render/stage/walk.js';
import { show } from '../../render/figures/bake.js';
import { carry, CARRIED } from '../../render/wood/items.js';
import { pumpkin } from '../../render/figures/pumpkin.js';
import { bird } from './birds.js';
import { astride, duck as makeDuck } from './duck.js';
import { father, gretel, hans, witch, witchShoe } from '../../render/figures/cake-people.js';
import { createFx } from './fx.js';
import { herd } from '../../render/stage/herd.js';
import { bone, bread, cloth, crumb, crust, heap, moon, pan, pancake, pearl, pebble, plate, porridge, ruler, syrup } from './things.js';

const PACE = { pip: 1.8, wolf: 1.7, hans: 1.15, gretel: 1.1, father: 1.3, witch: 0.75, soot: 0.6 };
/** The people of this tale; Pip and the wolf are foxes and walk another way. */
const PEOPLE = Object.freeze(['hans', 'gretel', 'father', 'witch', 'soot']);
const many = (n, make) => Array.from({ length: n }, make);
/** How long getting on to the duck, or off her, takes to settle, in seconds. */
const SETTLE = 0.3;

/**
 * @param {import('three').Object3D} scene
 * @param {{ preset: 'saver'|'balanced'|'high', sound(name: string): void, calm(): boolean }} world
 */
export function createCast(scene, { preset, sound, calm }) {
  const pip = createPip({ preset, steady: true, travel: TRAVEL, extras: CARRIED });
  pip.group.scale.setScalar(1.12);
  const wolf = createWolf({ preset, more: CLOTH });
  const shade = { pip: shadow(0.42, 0.5), wolf: shadow(0.42, 0.5) };
  pip.group.add(shade.pip);
  wolf.group.add(shade.wolf);
  const actors = { pip, wolf, hans: hans(), gretel: gretel(), father: father(), witch: witch(), soot: witch({ soot: true }) };
  for (const actor of Object.values(actors)) scene.add(actor.group);
  /** Hansel and Gretel with what hangs on them: full cheeks, and his two pockets. */
  const [boy, girl] = /** @type {any[]} */ ([actors.hans, actors.gretel]);
  /** Shoes and pockets go when somebody goes to bed, so that nothing pokes through the quilt. */
  function dressed(person, on) {
    for (const leg of person.legs) show(leg.foot, on);
    // A wide skirt lies flat under the quilt.
    if (person.skirt) person.skirt.scale.z = on ? 1 : 0.55;
    for (const pocket of [person.pocketLeft, person.pocketRight]) if (pocket) show(pocket, on);
  }
  const duck = makeDuck();
  const birds = { white: bird('white', 1.25), one: bird('sparrow', 1.15), two: bird('finch', 1.1), three: bird('robin', 1.15) };
  for (const one of [duck, ...Object.values(birds)]) scene.add(one.group);

  const stones = many(8, pebble);
  const items = {
    moon: moon(),
    loaf: bread(),
    crumbs: many(7, crumb),
    crust: crust(),
    pan: pan(),
    cakes: many(3, pancake),
    served: many(2, pancake),
    bone: bone(),
    ruler: ruler(),
    pearls: many(14, () => pearl()),
    porridge: porridge(),
    cloth: cloth(),
    pumpkin: pumpkin(),
    heaps: many(2, heap),
    shoe: witchShoe(),
    plate: plate(),
    syrup: syrup(),
  };
  /** Where her hat sits, to put it back on. */
  const { hat } = /** @type {any} */ (actors.witch);
  const worn = { parent: hat.parent, at: hat.position.clone(), turn: hat.rotation.clone() };
  /** Every loose thing, for a fresh page. */
  const loose = [...stones.map((one) => one.group), ...Object.values(items).flat()];
  for (const thing of loose) scene.add(thing);
  for (const alike of [stones.map((one) => one.stone), items.crumbs, items.pearls, [...items.cakes, ...items.served]]) herd(scene, alike);

  const go = Object.fromEntries(
    Object.entries(actors).map(([who, actor]) => [who, walker(actor, { fox: who === 'pip' || who === 'wolf', stands: who === 'wolf', speed: PACE[who] })]),
  );
  const fx = createFx(scene);
  const cloud = puffs(scene, () => new Mesh(cloudShape(1), new MeshBasicMaterial({ color: '#fff6e0', vertexColors: true, transparent: true, opacity: 0.85 })));
  for (const [who, w] of Object.entries(go)) {
    actors[who].onLand = () => {
      if (!calm()) cloud.at(w.me.x, w.me.z, 5, 0.8, w.me.y);
    };
  }
  let arcs = [];
  /** Who sits on the duck: the child or the fox, and how far behind or before her middle. */
  let riders = [];
  /** Who just got off. @type {{ who: string, k: number }[]} */
  let leaving = [];
  const seated = new Vector3();
  const spot = new Vector3();
  /** What a game poses by hand, after everybody has moved. @type {(() => void) | null} */
  let posing = null;

  /**
   * Takes `at` (anything with x, y and z) to `to` in an arc.
   * @param {any} at @param {{ x: number, y: number, z: number }} to @param {number} long seconds
   * @param {number} up how high the arc goes @param {(k: number) => void} [also] with every step, 0 to 1
   * @param {boolean} [gently] somebody moves himself: from rest and to rest, not thrown
   */
  function arc(at, to, long, up, also, gently = false) {
    arcs = arcs.filter((a) => a.at !== at);
    arcs.push({ at, from: { x: at.x, y: at.y, z: at.z }, to, long, up, also, gently, t: 0 });
  }

  /** On her back, and for a moment after: nobody is put there, or taken off, in one picture. @param {number} dt */
  function seat(dt) {
    const d = duck.group;
    for (const rider of riders) {
      const { who, back } = rider;
      const actor = actors[who];
      const far = duck.seat + back;
      const p = actor.group.position;
      rider.k = Math.min(1, rider.k + dt / SETTLE);
      seated.set(d.position.x + Math.sin(d.rotation.y) * far, duck.back - (who === 'pip' ? 0.06 : 0.41), d.position.z + Math.cos(d.rotation.y) * far);
      p.lerpVectors(rider.from, seated, rider.k);
      if (who === 'pip') /** @type {any} */ (actor).act('go', 0, { x: p.x, y: p.y, z: p.z, turn: d.rotation.y, far: 0 });
      else {
        actor.group.rotation.y = d.rotation.y;
        astride(actor, rider.k);
      }
    }
    leaving = leaving.filter((one) => {
      one.k -= dt / SETTLE;
      if (one.k > 0) astride(actors[one.who], one.k);
      return one.k > 0;
    });
  }

  return {
    scene,
    /** Whether the child asked for calm motion. */
    calm,
    actors,
    go,
    duck,
    birds,
    stones,
    items,
    fx,
    cloud,
    arc,
    /** A mouth full, or not. @param {string} who */
    cheeks(who, on = true) {
      show(/** @type {any} */ (actors[who]).cheeks, on);
    },
    /** @param {string} who */
    abed(who) {
      dressed(actors[who], false);
    },
    /** A pearl peeps out of one of Hansel's pockets. @param {import('three').Object3D} one @param {number} i */
    pocketed(one, i) {
      (i % 2 ? boy.pocketRight : boy.pocketLeft).add(one);
      one.position.set(i % 4 < 2 ? -0.03 : 0.035, 0.085 + (i % 8 < 4 ? 0 : 0.04), 0.025);
      one.scale.setScalar(0.85);
      one.visible = true;
    },
    /** Where somebody's hands are when held out: `ahead` before them and `side` to one of them. @param {string} who */
    before(who, ahead, side, y) {
      const { position: p, rotation } = actors[who].group;
      const [s, c] = [Math.sin(rotation.y), Math.cos(rotation.y)];
      return [p.x + s * ahead + c * side, y, p.z + c * ahead - s * side];
    },
    /** Takes a pearl out of the pocket it peeps from, onto the stage where it is. @param {import('three').Object3D} one */
    unpocketed(one) {
      one.getWorldPosition(spot);
      this.drop(one, spot.toArray());
      one.scale.setScalar(1);
    },
    /** The mouth of one of Hansel's pockets, on the stage. @param {number} i */
    pocket(i) {
      const at = (i % 2 ? boy.pocketRight : boy.pocketLeft).getWorldPosition(spot);
      return { x: at.x, y: at.y + 0.09, z: at.z };
    },
    /** Her hat comes off her head and stays where it is, to fall. */
    hatOff() {
      actors.witch.group.updateMatrixWorld(true);
      scene.attach(hat);
      return hat;
    },
    /** Somebody gets onto the duck and stays on it, wherever it swims. @param {string} who @param {number} [back] */
    ride(who, back = 0) {
      const actor = actors[who];
      riders.push({ who, back, k: 0, from: actor.group.position.clone() });
      actor.group.visible = true;
      if (who === 'pip') {
        go.pip.hold(null);
        shade.pip.visible = false;
        return;
      }
      Object.assign(actor, { sit: true, want: { upLx: 1.1, upRx: 1.1, elL: 0.15, elR: 0.15 } });
      actor.spot.visible = false;
    },
    /** Off the duck again, where it is now; the walker takes over. @param {string} who */
    unride(who) {
      riders = riders.filter((one) => one.who !== who);
      if (who !== 'pip') leaving.push({ who, k: 1 });
      const actor = /** @type {any} */ (actors[who]);
      const p = actor.group.position;
      go[who].put(p.x, p.z, duck.group.rotation.y, p.y);
      if (who === 'pip') {
        shade.pip.visible = true;
        return;
      }
      Object.assign(actor, { sit: false, want: {} });
      actor.spot.visible = true;
    },
    get riding() {
      return riders.map((one) => one.who);
    },
    /** Puts a thing in somebody's hand. @param {string} who @param {import('three').Object3D} thing */
    hold(who, thing, at = [0, -0.04, 0.06]) {
      actors[who].hand.add(thing);
      thing.position.set(at[0], at[1], at[2]);
      thing.rotation.set(0, 0, 0);
      thing.visible = true;
    },
    /** Sets a thing down on the stage again. @param {import('three').Object3D} thing @param {number[]} at */
    drop(thing, at) {
      scene.add(thing);
      thing.position.set(at[0], at[1], at[2]);
      thing.visible = true;
    },
    /** Legs or arms that a game sets itself, every picture. @param {(() => void) | null} run */
    posed(run) {
      posing = run;
    },
    /** What Pip carries. @param {string[]} list */
    carries(list) {
      carry(pip.bones, list);
    },
    /** Everybody leaves the stage and forgets the page before. */
    clear() {
      fx.clear();
      cloud.clear();
      arcs = [];
      riders = [];
      leaving = [];
      posing = null;
      for (const child of [boy, girl]) {
        show(child.cheeks, false);
        dressed(child, true);
      }
      for (const [who, actor] of Object.entries(actors)) {
        actor.group.visible = false;
        actor.group.rotation.set(0, 0, 0);
        actor.group.position.set(0, 0, 0);
        if (who === 'pip' || who === 'wolf') continue;
        const person = /** @type {any} */ (actor);
        Object.assign(person, { asleep: false, sit: false, lying: 0, want: {} });
        person.spot.visible = true;
        person.look(null);
        person.settle();
      }
      /** @type {any} */ (actors.witch).glasses.rotation.set(0, 0, 0);
      show(/** @type {any} */ (actors.witch).body, true);
      worn.parent.add(hat);
      hat.position.copy(worn.at);
      hat.rotation.copy(worn.turn);
      for (const w of Object.values(go)) w.hold(null);
      shade.pip.visible = true;
      shade.wolf.visible = true;
      for (const fox of [pip, wolf]) {
        fox.setPose(null);
        fox.look(null);
      }
      Object.assign(wolf.turned, { headX: 0, headZ: 0, gape: 0 });
      pip.dozing = false;
      wolf.cap(false);
      wolf.flush(false);
      wolf.feel('calm', true);
      wolf.belly.set(0);
      wolf.doze(false);
      wolf.lie(false, true);
      wolf.group.scale.setScalar(1.5);
      duck.group.visible = false;
      duck.group.rotation.set(0, 0, 0);
      duck.swimming = false;
      duck.speed = 0;
      duck.look(null);
      for (const one of Object.values(birds)) {
        one.group.visible = false;
        one.group.scale.setScalar(1);
        one.put([0, 0, 0]);
      }
      for (const thing of loose) {
        if (thing.parent !== scene) scene.add(thing);
        thing.visible = false;
        thing.position.set(0, 0, 0);
        thing.rotation.set(0, 0, 0);
        thing.scale.setScalar(1);
      }
      for (const stone of stones) stone.shine(0);
      carry(pip.bones, []);
    },
    setCalm(value) {
      pip.setCalm(value);
      wolf.setCalm(value);
      for (const who of PEOPLE) /** @type {any} */ (actors[who]).calm = value;
    },
    /** A figure starts to speak a sentence of `seconds`. */
    say(who, seconds) {
      if (who === 'duck') duck.quack(Math.min(seconds, 1));
      else actors[who]?.say(seconds);
      if (who === 'witch') actors.soot.say(seconds);
    },
    /** How loud the voice is now, 0 to 1: mouths move along. */
    loud(who, level) {
      if (who === 'pip' || who === 'wolf') {
        if (level > 0.2) actors[who].say(0.12);
        return;
      }
      /** @type {any} */ (actors[who])?.loud(level);
      if (who === 'witch') /** @type {any} */ (actors.soot).loud(level);
    },
    sound,
    /** @param {number} dt */
    update(dt) {
      for (const [who, w] of Object.entries(go)) if (actors[who].group.visible && !riders.some((one) => one.who === who)) w.update(dt, calm());
      for (const actor of Object.values(actors)) if (actor.group.visible) actor.update(dt);
      posing?.();
      for (const a of arcs) {
        a.t += dt;
        const k = a.up > 0 && !a.gently ? Math.min(1, a.t / a.long) : ease(a.t / a.long);
        a.at.x = a.from.x + (a.to.x - a.from.x) * k;
        a.at.y = a.from.y + (a.to.y - a.from.y) * k + 4 * k * (1 - k) * a.up;
        a.at.z = a.from.z + (a.to.z - a.from.z) * k;
        a.also?.(k);
      }
      arcs = arcs.filter((a) => a.t < a.long);
      if (duck.group.visible) {
        duck.update(dt, calm());
        seat(dt);
      }
      for (const one of Object.values(birds)) if (one.group.visible) one.update(dt, calm());
      fx.update(dt);
      cloud.update(dt);
    },
  };
}
