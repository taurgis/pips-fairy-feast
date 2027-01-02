/**
 * @file Who and what plays in this tale: the four musicians, the three robbers, Pip and far off the wolf; how
 * they walk, how they stand on each other's backs, what flies and rings, and the things they use.
 */

import { createPip } from 'pips-engine/fox/Pip.js';
import { TRAVEL } from 'pips-engine/fox/travel-moves.js';
import { Group, Mesh, MeshBasicMaterial } from 'three';
import { cat } from '../../render/figures/farm/cat.js';
import { dog } from '../../render/figures/farm/dog.js';
import { donkey } from '../../render/figures/farm/donkey.js';
import { rooster } from '../../render/figures/farm/rooster.js';
import { faceCuts, pumpkin } from '../../render/figures/pumpkin.js';
import { ball, ease, rope, shadow, solid } from '../../render/figures/shapes.js';
import { createWolf } from '../../render/figures/wolf.js';
import { FAR_CLOTH } from '../../render/figures/wolf-cloth.js';
import { leafShape, noteShape, pool, sparkShape, starShape } from '../../render/stage/particles.js';
import { puffs, walker } from '../../render/stage/walk.js';
import { cloudShape } from '../../render/cloud.js';
import { carry, CARRIED } from '../../render/wood/items.js';
import { big, small, thin } from './robbers.js';
import { spoons } from '../../render/figures/spoons.js';
import { drum, fist, flock, gleam, lost, lute, match, rings, SHADOWS, shadowOf, sock, straw, stump } from './things.js';

const PACE = { pip: 1.8, wolf: 1.3, donkey: 0.75, dog: 1.25, cat: 0.9, cock: 0.75, big: 0.9, thin: 1.15, small: 1.2 };
/** Who goes on four legs of his own comes round in little steps, not on the spot. */
const TURNING = { donkey: 2.8, dog: 4.5, cat: 4.5 };
export const MUSICIANS = Object.freeze(['donkey', 'dog', 'cat', 'cock']);
export const ROBBERS = Object.freeze(['big', 'thin', 'small']);
/** Where on each one's back the next one stands, in its own measure. */
const BACK = { donkey: [0, 0.235, -0.17], dog: [0, 0.22, -0.072], cat: [0, 0.235, -0.15] };

/**
 * @param {import('three').Object3D} scene
 * @param {{ preset: 'saver'|'balanced'|'high', sound(name: string): void, calm(): boolean }} world
 */
export function createCast(scene, { preset, sound, calm }) {
  const pip = createPip({ preset, steady: true, travel: TRAVEL, extras: CARRIED });
  // A little smaller than in other tales: beside a donkey a fox must not look the biggest.
  pip.group.scale.setScalar(1);
  pip.group.add(shadow(0.42, 0.5));
  const wolf = createWolf({ preset, more: FAR_CLOTH });
  wolf.group.add(shadow(0.42, 0.5));
  const actors = { pip, wolf, donkey: donkey(), dog: dog(), cat: cat(), cock: rooster(), big: big(), thin: thin(), small: small() };
  const size = {};
  for (const [who, actor] of Object.entries(actors)) {
    scene.add(actor.group);
    size[who] = actor.group.scale.clone();
  }
  const go = Object.fromEntries(
    Object.entries(actors).map(([who, actor]) => [who, walker(actor, { fox: who === 'pip' || who === 'wolf', stands: who === 'wolf', speed: PACE[who], turning: TURNING[who] })]),
  );

  const carved = new Group();
  const lantern = new Group();
  lantern.add(pumpkin(), carved);
  const seat = new Group();
  seat.add(stump());
  const items = {
    lute: lute(),
    drum: drum(),
    stump: seat,
    lantern,
    straws: [0, 1, 2].map(() => straw(1)),
    // The thin one's fist, and a hand each for the big one and the small one. Their arms run down into the leaves.
    fist: fist('#6f7c48', [0.02, -0.24, -0.36], [0.03, -0.6, -0.95]),
    grips: [fist('#5d6f80', [-0.1, -0.22, -0.34], [-0.2, -0.5, -0.9]), fist('#c0913c', [0.1, -0.22, -0.34], [0.16, -0.5, -0.9])],
    sock: sock(),
    match: match(),
    spoons: spoons(),
    spoonShade: new Group().add(shadow(0.28, 0.2)),
    ...lost(),
    flock: flock(['#e0684a', '#f2c13d', '#5aa0c9', '#8fae3e']),
    flower: solid([], [
      // A short stalk to hold it by.
      rope([[0, 0, -0.02], [-0.07, -0.045, -0.025], [-0.13, -0.055, -0.02]], 0.014, '#5a8f3c', 6),
      ...[0, 1, 2, 3, 4].map((i) => ball([Math.sin(i * 1.26) * 0.08, Math.cos(i * 1.26) * 0.08, 0], [0.062, 0.062, 0.025], '#f06a8a')),
      ball([0, 0, 0.025], 0.045, '#ffd24d'),
    ]),
    rings: rings(),
    shadows: SHADOWS.map(shadowOf),
    gleam: gleam(),
  };
  const loose = [items.lute.object, items.drum.object, items.stump, items.lantern, ...items.straws, items.fist, ...items.grips, items.sock, items.match.object, items.spoons, items.spoonShade, items.sack, items.scrap, items.flock.object, items.flower, ...items.shadows, items.gleam];
  for (const thing of [...loose, items.rings.object]) scene.add(thing);

  // Cotton wool in Pip's ears, for when the band practises.
  const cotton = ['earL', 'earR'].map((name) => {
    const plug = solid([], [ball([0, 0.035, 0.038], [0.04, 0.048, 0.035], '#ffffff')]);
    /** @type {any} */ (pip).bones[name].add(plug);
    return plug;
  });

  const rand = (a, b) => a + Math.random() * (b - a);
  const leaves = pool(scene, leafShape(), { colours: ['#6fa366', '#80b06a', '#c99a38', '#8fae3e'], n: 40, spin: true, floor: true });
  // Small stars and round crumbs, in colours that belong to the night.
  const sparks = pool(scene, starShape(0.055), { colours: ['#f6dc86', '#fbeeb8', '#eac766'], n: 40, upright: true });
  const bits = pool(scene, sparkShape(0.026), { colours: ['#e3bd5c', '#b98c32', '#e6d5b0', '#976438'], n: 50, upright: true, floor: true });
  const notes = pool(scene, noteShape(), { colours: ['#ffffff'], n: 30, upright: true });
  const dust = puffs(scene, () => new Mesh(cloudShape(1), new MeshBasicMaterial({ color: '#fff6e0', vertexColors: true, transparent: true, opacity: 0.85 })));
  /** The bows of sound that are open, each growing and fading. @type {{ i: number, at: number[], k: number, size: number, turn: number }[]} */
  let waves = [];
  let nextRing = 0;

  const fx = {
    /** @param {number[]} at @param {number} [n] */
    spark(at, n = 6) {
      for (let i = 0; i < n; i += 1) {
        const a = (i / n) * Math.PI * 2;
        sparks.emit({ at, speed: [Math.cos(a) * 0.7, Math.sin(a) * 0.7, 0.1], size: rand(0.7, 1.2), long: 0.7 });
      }
    },
    leaf(at, side = 0) {
      leaves.emit({ at: [at[0] + rand(-0.4, 0.4), at[1] + rand(-0.3, 0.3), at[2] + rand(-0.2, 0.3)], speed: [side * rand(0.6, 1.8), rand(-0.2, 0.6), rand(-0.1, 0.3)], size: rand(0.9, 1.4), long: rand(2.6, 4), gravity: 1.5, sway: 0.5 });
    },
    /** Straw, crumbs, dust off a skin. */
    bits(at, n = 8, up = 1.4) {
      for (let i = 0; i < n; i += 1) bits.emit({ at, speed: [rand(-0.9, 0.9), rand(0.2, up), rand(-0.2, 0.6)], size: rand(0.6, 1.3), long: rand(1.2, 2.2), gravity: 4.5 });
    },
    /** A note rises. @param {number[]} at @param {string} [colour] */
    note(at, colour = '#fff6cf') {
      notes.emit({ at, speed: [rand(-0.3, 0.3), rand(0.55, 0.85), 0.05], size: 1.05, long: 1.4, colour });
    },
    /** Bows of sound open at a mouth, to its side: 1 to the right, -1 to the left, 0 to both. @param {number[]} at @param {number} [much] */
    wave(at, much = 0.7, side = 0) {
      for (const turn of side ? [side > 0 ? 0 : Math.PI] : [0, Math.PI]) {
        const i = nextRing % items.rings.many;
        nextRing += 1;
        waves = waves.filter((w) => w.i !== i);
        waves.push({ i, at: [...at], k: 0, size: much, turn });
      }
    },
    puff(x, y, z, n = 5, much = 0.8) {
      if (!calm()) dust.at(x, z, n, much, y);
    },
    clear() {
      for (const one of [leaves, sparks, bits, notes]) one.clear();
      dust.clear();
      for (const w of waves) items.rings.put(w.i, w.at, 0, 0);
      items.rings.object.visible = false;
      waves = [];
    },
    update(dt) {
      for (const one of [leaves, sparks, bits, notes]) one.update(dt);
      dust.update(dt);
      waves = waves.filter((w) => {
        w.k = Math.min(1, w.k + dt * 1.6);
        items.rings.put(w.i, w.at, 0.12 + w.size * ease(w.k), (1 - w.k) * 0.7, w.turn);
        return w.k < 1;
      });
      items.rings.object.visible = waves.length > 0;
    },
  };
  for (const who of [...MUSICIANS, ...ROBBERS]) {
    /** @type {any} */ (actors[who]).onLand = () => fx.puff(go[who].me.x, go[who].me.y, go[who].me.z);
  }

  /** The shade under each, and the line round each robber: drawn only where they are seen. */
  const shades = [...MUSICIANS, ...ROBBERS].map((who) => [actors[who].group, actors[who].group.getObjectByName('contact shade'), ROBBERS.includes(who)]);
  const lines = ROBBERS.map((who) => actors[who].group.getObjectByName('creature ink'));
  /** Whether the robbers are seen through their window. */
  let indoors = false;
  let arcs = [];
  /** Who stands on whom, from the ground up. @type {string[]} */
  let stack = [];
  /** What a game poses by hand, after everybody has moved. @type {(() => void) | null} */
  let posing = null;

  /** Where the next one stands on this one. */
  const backOf = (who) => /** @type {any} */ (actors[who]).onBack(BACK[who]);

  /** Every rider stands on the back below, and breathes with it. */
  function stacked() {
    for (let i = 1; i < stack.length; i += 1) {
      const below = actors[stack[i - 1]];
      const p = backOf(stack[i - 1]);
      const rider = actors[stack[i]];
      rider.group.position.set(p[0], p[1] - 0.012, p[2]);
      rider.group.rotation.set(0, below.group.rotation.y, 0);
      // Its legs know which way it was carried, so that it does not flick round when it gets off.
      go[stack[i]].me.turn = below.group.rotation.y;
    }
  }

  /** What somebody wears as a black shape, against the moon or before he steps into the light. */
  const black = new MeshBasicMaterial({ color: '#141a33' });
  const worn = new Map();
  /** @param {boolean} on @param {string} [who] */
  function silhouette(on, who = 'wolf') {
    actors[who].group.traverse((one) => {
      const mesh = /** @type {any} */ (one);
      if (!mesh.isMesh || mesh.name === 'contact shade' || mesh.userData.shines) return;
      if (on && !worn.has(mesh)) {
        worn.set(mesh, { material: mesh.material, casts: mesh.castShadow });
        mesh.material = black;
        // A dark shape throws no shadow that anybody sees, and it would be drawn twice.
        mesh.castShadow = false;
      } else if (!on && worn.has(mesh)) {
        const { material, casts } = worn.get(mesh);
        mesh.material = material;
        mesh.castShadow = casts;
        worn.delete(mesh);
      }
    });
  }

  return {
    silhouette,
    scene,
    actors,
    go,
    items,
    fx,
    sound,
    backOf,
    carved,
    /** Puts a thing in somebody's hand. @param {'big'|'thin'|'small'} who @param {import('three').Object3D} thing */
    hold(who, thing, at = [0, -0.04, 0.08]) {
      /** @type {any} */ (actors[who]).hand.add(thing);
      thing.position.set(at[0], at[1], at[2]);
      thing.rotation.set(0, 0, 0);
      thing.visible = true;
    },
    /** One's eyes shine in the dark, or no longer do. @param {'cat'|null} who */
    gleamAt(who) {
      if (who) {
        /** @type {any} */ (actors[who]).head.add(items.gleam);
        items.gleam.position.set(0, 0.118, 0.168);
      }
      items.gleam.visible = Boolean(who);
    },
    get stack() {
      return stack;
    },
    /** Puts them on each other, from the ground up; `[]` takes them all down. @param {string[]} list */
    stand(list) {
      for (const who of stack) Object.assign(actors[who], { riding: false, carrying: false });
      stack = [...list];
      stack.forEach((who, i) => {
        Object.assign(actors[who], { riding: i > 0, carrying: i < stack.length - 1 });
        actors[who].group.visible = true;
      });
      stacked();
    },
    /**
     * Takes `at` (anything with x, y and z) to `to` in an arc.
     * @param {any} at @param {{ x: number, y: number, z: number }} to @param {number} long seconds
     * @param {number} up how high the arc goes @param {(k: number) => void} [also] with every step, 0 to 1
     * @param {boolean} [gently] from rest and to rest, not thrown
     */
    arc(at, to, long, up, also, gently = false) {
      arcs = arcs.filter((a) => a.at !== at);
      arcs.push({ at, from: { x: at.x, y: at.y, z: at.z }, to, long, up, also, gently, t: 0 });
    },
    /** The robbers are drawn this much smaller where they are seen through the window. @param {number} k */
    robbers(k = 1) {
      for (const who of ROBBERS) actors[who].group.scale.copy(size[who]).multiplyScalar(k);
      // Through the window they are small and half hidden: no line round them there.
      indoors = k < 1;
      for (const line of lines) line.visible = !indoors;
    },
    /** A thing on the stage. @param {import('three').Object3D} thing @param {number[]} at */
    drop(thing, at) {
      scene.add(thing);
      thing.position.set(at[0], at[1], at[2]);
      thing.visible = true;
    },
    /** The pumpkin gets this face, or loses it with `null`. @param {readonly number[] | null} face */
    face(face) {
      carved.clear();
      if (face) carved.add(faceCuts(face));
    },
    /** Legs or arms that a game sets itself, every picture. @param {(() => void) | null} run */
    posed(run) {
      posing = run;
    },
    /** What Pip carries. @param {string[]} list */
    carries(list) {
      carry(/** @type {any} */ (pip).bones, list);
    },
    earplugs(on) {
      for (const plug of cotton) plug.visible = on;
    },
    /** Everybody leaves the stage and forgets the page before. */
    clear() {
      fx.clear();
      arcs = [];
      posing = null;
      stack = [];
      for (const plug of cotton) plug.visible = false;
      carved.clear();
      for (const [who, actor] of Object.entries(actors)) {
        actor.group.visible = false;
        actor.group.rotation.set(0, 0, 0);
        actor.group.position.set(0, 0, 0);
        actor.group.scale.copy(size[who]);
        if (who === 'pip' || who === 'wolf') continue;
        const one = /** @type {any} */ (actor);
        Object.assign(one, { asleep: false, sit: false, want: {} });
        if (ROBBERS.includes(who)) {
          one.lying = 0;
          one.spot.visible = true;
        } else Object.assign(one, { calling: 0, riding: false, carrying: false });
        one.look(null);
        one.settle();
      }
      for (const w of Object.values(go)) w.hold(null);
      for (const fox of [pip, wolf]) {
        fox.setPose(null);
        fox.look(null);
      }
      wolf.group.scale.setScalar(1.5);
      for (const [mesh, material] of worn) mesh.material = material;
      worn.clear();
      wolf.turned.headX = 0;
      wolf.gape(false);
      wolf.doze(false);
      for (const thing of loose) {
        if (thing.parent !== scene) scene.add(thing);
        thing.visible = false;
        thing.position.set(0, 0, 0);
        thing.rotation.set(0, 0, 0);
        thing.scale.setScalar(1);
      }
      for (const s of items.lute.strings) s.shape(0);
      items.drum.skin.position.y = 0.515;
    },
    setCalm(value) {
      pip.setCalm(value);
      wolf.setCalm(value);
      for (const who of [...MUSICIANS, ...ROBBERS]) /** @type {any} */ (actors[who]).calm = value;
    },
    /** A figure starts to speak a sentence of `seconds`. */
    say(who, seconds) {
      if (who === 'pip' || who === 'wolf') return;
      /** @type {any} */ (actors[who])?.say(seconds);
    },
    /** How loud the voice is now, 0 to 1: mouths move along. */
    loud(who, level) {
      if (who === 'pip' || who === 'wolf') {
        if (level > 0.2) /** @type {any} */ (actors[who]).say(0.12);
        return;
      }
      /** @type {any} */ (actors[who])?.loud(level);
    },
    /** @param {number} dt */
    update(dt) {
      for (const [who, w] of Object.entries(go)) if (actors[who].group.visible && stack.indexOf(who) < 1) w.update(dt, calm());
      for (const [who, actor] of Object.entries(actors)) if (actor.group.visible && stack.indexOf(who) < 1) actor.update(dt);
      stacked();
      for (const who of stack.slice(1)) actors[who].update(dt);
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
      // A shade lies on the floor: none in the air under who stands on a back, or behind the sill.
      for (const [group, shade, robber] of shades) shade.visible = group.position.y < 0.25 && group.position.y > -0.05 && !(robber && indoors);
      fx.update(dt);
    },
  };
}
