/**
 * @file Who and what plays in this tale: Cinderella in both her dresses, her family, the fairy, the prince,
 * Pip and the wolf, whoever was met in the tales that were read, six mice, six horses and a dog, the coach,
 * and the small things that are handed on.
 */

import { createPip } from 'pips-engine/fox/Pip.js';
import { TRAVEL } from 'pips-engine/fox/travel-moves.js';
import { CircleGeometry, Mesh, MeshBasicMaterial, SphereGeometry } from 'three';
import { show } from '../../render/figures/bake.js';
import { bear, BEARS } from '../../render/figures/bear.js';
import { father, gretel, hans } from '../../render/figures/cake-people.js';
import { cat } from '../../render/figures/farm/cat.js';
import { dog } from '../../render/figures/farm/dog.js';
import { donkey } from '../../render/figures/farm/donkey.js';
import { rooster } from '../../render/figures/farm/rooster.js';
import { goldilocks } from '../../render/figures/goldilocks.js';
import { grandmother, redHood } from '../../render/figures/people.js';
import { pig, PIGS } from '../../render/figures/pig.js';
import { ease, setDetail, shadow } from '../../render/figures/shapes.js';
import { actorInk } from 'pips-engine/look/materials.js';
import { createWolf } from '../../render/figures/wolf.js';
import { CLOTH, tie } from '../../render/figures/wolf-cloth.js';
import { herd } from '../../render/stage/herd.js';
import { timers } from '../../render/stage/kit.js';
import { leafShape, noteShape, pool } from '../../render/stage/particles.js';
import { puffs, walker } from '../../render/stage/walk.js';
import { createWaltz } from './waltz.js';
import { carry, CARRIED } from '../../render/wood/items.js';
import { beasts } from './beasts.js';
import { COACH_SIZE, coach } from './coach.js';
import { fairy, folk, king, prince } from './court.js';
import { belle, cinders, small, stepmother, tall } from './figures.js';
import { createChoir } from './choir.js';
import { beast } from './gait.js';
import * as props from './props.js';

const PACE = { pip: 1.8, wolf: 1.4, prince: 1.1, fairy: 0.7, king: 0.9 };
/** Who comes along out of each tale that was read: their names and how each is made. */
const GUESTS = Object.freeze({
  red: { hood: redHood, gran: () => grandmother() },
  pigs: { pig1: () => pig(PIGS[0]), pig2: () => pig(PIGS[1]), pig3: () => pig(PIGS[2]) },
  bears: { bigbear: () => bear(BEARS.b1), mumbear: () => bear(BEARS.b2), babybear: () => bear(BEARS.b3), goldie: goldilocks },
  cake: { hans, gretel, father },
  band: { donkey, hound: dog, cat, rooster },
});
/**
 * What the tale asks of everybody, in the words of each kind of guest. People know all of it; a beast answers
 * with what comes nearest, and does nothing where it has nothing.
 */
const PIG = { wave: 'wave', nod: 'nod', laugh: 'laugh', point: 'point', yawn: 'yawn', shake: 'no', gasp: 'squeal', big: 'cheer', jump: 'cheer', twirl: 'cheer' };
const BEAR = { ...PIG, gasp: 'startle' };
const BEAST = { nod: 'nod', shake: 'shake', yawn: 'yawn', gasp: 'gasp', wave: 'joy', laugh: 'joy', big: 'joy', jump: 'joy', twirl: 'joy' };
const BIRD = { nod: 'nod', shake: 'shake', gasp: 'gasp', wave: 'flap', laugh: 'joy', big: 'joy', jump: 'flap', twirl: 'flap' };
const WORDS = Object.freeze({ pig1: PIG, pig2: PIG, pig3: PIG, bigbear: BEAR, mumbear: BEAR, babybear: BEAR, donkey: BEAST, hound: BEAST, cat: BEAST, rooster: BIRD });
/** @param {any} actor @param {Record<string, string>} words */
function translate(actor, words) {
  const own = actor.do.bind(actor);
  actor.do = (name, more) => {
    if (words[name]) own(words[name], more);
  };
}
/**
 * A long table of people is a lot to draw: on each quality they are made with fewer faces than a person alone,
 * and who only sits at the back with fewer still.
 */
const FACES = Object.freeze({ high: ['balanced', 'saver'], balanced: ['saver', 'far'], saver: ['far', 'far'] });
const AT_THE_BACK = ['king', 'baker', 'hatter'];
/** People are drawn a little smaller here, or a long table of them would not fit. */
const PEOPLE = 0.82;
/** One guest of each tale: all the battery saver has room for behind the wedding table. */
const ONE_OF_EACH = ['hood', 'pig1', 'babybear', 'gretel', 'donkey'];
const BEASTLY = Object.freeze(['pip', 'wolf', ...Object.keys(WORDS)]);
const many = (n, make) => Array.from({ length: n }, make);

/**
 * @param {import('three').Object3D} scene
 * @param {{ preset: 'saver'|'balanced'|'high', sound(name: string): void, calm(): boolean,
 *   read: readonly string[], face?: readonly number[] }} world
 */
export function createCast(scene, { preset, sound, calm, read, face }) {
  // The two foxes are drawn as on the next lighter quality: they share the picture with many.
  const lighter = preset === 'high' ? 'balanced' : 'saver';
  const pip = createPip({ preset: lighter, steady: true, travel: TRAVEL, extras: CARRIED });
  pip.group.scale.setScalar(1.12);
  const wolf = createWolf({ preset: lighter, more: CLOTH });
  const shades = [pip, wolf].map((fox) => {
    const spot = shadow(0.42, 0.5);
    fox.group.add(spot);
    return spot;
  });
  const [front, back] = /** @type {('balanced'|'saver'|'far')[]} */ (FACES[preset]);
  setDetail(front);
  const made = { pip, wolf, cinders: cinders(), belle: belle(), stepmother: stepmother(), tall: tall(), small: small(), fairy: fairy(), prince: prince() };
  setDetail(back);
  Object.assign(made, { king: king(), baker: folk('baker'), hatter: folk('hat') });
  /** The names of the guests, tale by tale, in the order of the wood. */
  const guests = [];
  // They come to dance and to fill the back of the hall: never close, and there can be sixteen.
  setDetail('far');
  for (const [tale, list] of Object.entries(GUESTS)) {
    if (!read.includes(tale)) continue;
    for (const [name, build] of Object.entries(list)) {
      made[name] = build();
      if (WORDS[name]) translate(made[name], WORDS[name]);
      guests.push(name);
    }
  }
  setDetail(preset);
  // Their ink lines alone are a quarter of the whole picture on the lighter qualities.
  if (preset !== 'high') {
    for (const who of [...AT_THE_BACK, ...guests]) {
      made[who].group.traverse((/** @type {any} */ part) => {
        if (part.material === actorInk) part.visible = false;
      });
    }
  }
  const actors = /** @type {Record<string, any>} */ (made);
  for (const [who, actor] of Object.entries(actors)) {
    if (!BEASTLY.includes(who)) actor.group.scale.setScalar(PEOPLE);
  }
  // Merged while everybody still stands as made.
  const among = preset === 'saver' ? guests.filter((who) => ONE_OF_EACH.includes(who)) : guests;
  const choir = createChoir(among.map((who) => actors[who]), preset === 'saver' ? 1 : 2);
  scene.add(choir.group, ...Object.values(actors).map((actor) => actor.group));
  // On the fullest pages the foxes keep their soft patch and go without a cast shadow.
  /** @type {any[]} */
  const casting = [];
  for (const fox of [pip, wolf]) {
    fox.group.traverse((/** @type {any} */ part) => {
      if (part.castShadow) casting.push(part);
    });
  }
  // Below High the two at the far end of the table go without their ink lines too.
  /** @type {any[]} */
  const lines = [];
  if (preset !== 'high') {
    for (const who of ['fairy', 'prince']) {
      made[who].group.traverse((/** @type {any} */ part) => {
        if (part.material === actorInk) lines.push(part);
      });
    }
  }
  const go = Object.fromEntries(
    Object.entries(actors).map(([who, actor]) => [who, walker(actor, { fox: who === 'pip' || who === 'wolf', stands: who === 'wolf', speed: PACE[who] ?? 1.1 })]),
  );

  /** @type {ReturnType<typeof beasts>[]} */
  const flocks = [];
  // Small on the picture, and six at a time.
  setDetail(back);
  /** Beasts that go on four legs, each with its own way. @param {'mouse'|'horse'|'dog'} kind @param {number} n */
  function flock(kind, n) {
    const bodies = beasts(kind, n, scene);
    scene.add(bodies.object);
    flocks.push(bodies);
    return bodies.all.map((body, i) => beast(body, kind, i + (kind === 'horse' ? 7 : 0)));
  }
  const mice = flock('mouse', 6);
  const horses = flock('horse', 6);
  const [hound] = flock('dog', 1);
  setDetail(preset);
  /** @param {{ body: any }} one @param {boolean} on */
  const seen = (one, on) => {
    show(one.body.root, on);
    show(one.body.spot, on);
  };

  const car = coach(face);
  scene.add(car.group);

  const items = {
    slipper: props.slipper(),
    other: props.slipper(),
    cheese: props.cheese(),
    crumbs: many(6, props.crumb),
    comb: props.comb(),
    candle: props.candlestick(),
    nest: props.nest(),
    oranges: many(14, props.orange),
    dish: props.dish(),
    broom: props.broom(),
    plates: many(8, () => props.plate()),
    glasses: many(5, props.glass),
    spoons: many(9, props.spoon),
    bows: [props.bow('#e2455a')],
  };
  const loose = [items.slipper, items.other, items.cheese, ...items.crumbs, items.comb, items.candle, items.nest.group, items.broom, ...items.oranges, items.dish, ...items.plates, ...items.glasses, ...items.spoons, ...items.bows];
  for (const thing of loose) scene.add(thing);
  for (const alike of [items.crumbs, items.oranges, items.plates, items.glasses, items.spoons]) herd(scene, alike);

  const fx = {
    sparks: pool(scene, new CircleGeometry(0.045, 7), { colours: ['#fff6b0', '#ffd24d', '#ffffff'], n: 90 }),
    notes: pool(scene, noteShape(), { colours: ['#b8404a', '#3f6fd6', '#3f8f5a'], n: 16, upright: true }),
    petals: pool(scene, leafShape(), { colours: ['#ff8ea3', '#ffd24d', '#7fc8ff', '#ffffff'], n: 60, spin: true, floor: true }),
    drops: pool(scene, new CircleGeometry(0.025, 7), { colours: ['#ff9b2e', '#ffc04d'], n: 30 }),
    tears: pool(scene, new CircleGeometry(0.03, 8), { colours: ['#9fd8ff', '#c9ebff'], n: 8 }),
  };
  /** A burst of sparks at a point. @param {number[]} at @param {number} [n] @param {number} [far] */
  function spark(at, n = 6, far = 1) {
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2 + n;
      fx.sparks.emit({ at, speed: [Math.cos(a) * 0.7 * far, Math.sin(a) * 0.7 * far, ((i % 3) - 1) * 0.15], size: 0.8 + (i % 3) * 0.25, long: 0.6 + (i % 4) * 0.1, gravity: 0.5 });
    }
  }
  const cloud = puffs(scene, () => new Mesh(new SphereGeometry(1, 12, 9), new MeshBasicMaterial({ color: '#fff6e0', transparent: true, opacity: 0.85 })));
  for (const [who, w] of Object.entries(go)) {
    actors[who].onLand = () => {
      if (!calm()) cloud.at(w.me.x, w.me.z, 5, 0.8, w.me.y);
    };
  }

  let arcs = [];
  const clock = timers();
  /** What a game poses by hand, after everybody has moved. @type {(() => void) | null} */
  let posing = null;
  /** Who is meant by `guest` in the words of the story. */
  let guest = 'pip';
  let idle = 0;

  /**
   * Takes `at` (anything with x, y and z) to `to` in an arc.
   * @param {any} at @param {{ x: number, y: number, z: number }} to @param {number} long seconds
   * @param {number} up how high the arc goes @param {(k: number) => void} [also] with every step, 0 to 1
   */
  function arc(at, to, long, up, also) {
    arcs = arcs.filter((a) => a.at !== at);
    arcs.push({ at, from: { x: at.x, y: at.y, z: at.z }, to, long, up, also, t: 0 });
  }

  /** Who says `who` in the words of the story, among those on the stage. */
  function voices(who) {
    if (who === 'asse') return ['cinders', 'belle'];
    return [who === 'guest' ? guest : who];
  }

  const waltz = createWaltz(go, actors);

  const self = {
    waltz,
    scene,
    actors,
    go,
    guests,
    choir,
    /** The wedding: the guests stand on their steps, and the picture is spared what hardly shows. */
    gather() {
      choir.show();
      for (const part of casting) part.castShadow = false;
      for (const part of lines) part.visible = false;
    },
    mice,
    horses,
    hound,
    seen,
    coach: car,
    items,
    fx,
    spark,
    cloud,
    arc,
    /** A beast that was tapped lifts its knees for a moment. @param {ReturnType<typeof beast>} one */
    perk(one) {
      one.set({ prance: 1 });
      clock.later(0.9, () => one.set({ prance: 0 }));
    },
    /** @param {string} who */
    speaks(who) {
      guest = who;
    },
    /** Legs or arms that a game sets itself, every picture. @param {(() => void) | null} run */
    posed(run) {
      posing = run;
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
    /** What Pip carries. @param {string[]} list */
    carries(list) {
      carry(pip.bones, list);
    },
    /** Everybody leaves the stage and forgets the page before. */
    clear() {
      for (const one of Object.values(fx)) one.clear();
      cloud.clear();
      arcs = [];
      clock.clear();
      posing = null;
      guest = 'pip';
      for (const thing of loose) {
        if (thing.parent !== scene) scene.add(thing);
        thing.visible = false;
        thing.position.set(0, 0, 0);
        thing.rotation.set(0, 0, 0);
        thing.scale.setScalar(1);
      }
      items.nest.head.rotation.set(0, 0, 0);
      // What a game did to the sisters' hair and bow.
      actors.tall.tower1.scale.set(1, 1, 1);
      actors.tall.tower2.rotation.z = 0;
      actors.tall.tower3.rotation.z = 0;
      actors.small.bow.scale.set(1, 1, 1);
      for (const [who, actor] of Object.entries(actors)) {
        actor.group.visible = false;
        actor.group.rotation.set(0, 0, 0);
        actor.group.position.set(0, 0, 0);
        if (who === 'pip' || who === 'wolf') continue;
        Object.assign(actor, { asleep: false, sit: false, lying: 0, want: {}, cross: false });
        if (actor.spot) actor.spot.visible = true;
        actor.look(null);
        actor.settle();
      }
      for (const one of [...mice, ...horses, hound]) {
        one.set({ sit: 0, sleep: 0, up: 0, lookX: 0, lookY: 0, prance: 0 });
        one.place(0, -20);
        one.body.root.scale.setScalar(one.body.size);
        seen(one, false);
      }
      car.group.visible = false;
      car.group.position.set(0, 0, 0);
      car.group.rotation.set(0, 0, 0);
      car.group.scale.setScalar(COACH_SIZE);
      car.grow(3);
      car.open(0);
      for (const w of Object.values(go)) w.hold(null);
      for (const spot of shades) spot.visible = true;
      waltz.stop();
      choir.show(false);
      for (const part of casting) part.castShadow = true;
      for (const part of lines) part.visible = true;
      for (const fox of [pip, wolf]) {
        fox.setPose(null);
        fox.look(null);
      }
      carry(pip.bones, []);
      tie(wolf, true);
    },
    setCalm(value) {
      pip.setCalm(value);
      wolf.setCalm(value);
      for (const [who, actor] of Object.entries(actors)) if (who !== 'pip' && who !== 'wolf') actor.calm = value;
      for (const one of [...mice, ...horses, hound]) one.setCalm(value);
    },
    /** A figure starts to speak a sentence of `seconds`. @param {string} who @param {number} seconds */
    say(who, seconds) {
      for (const name of voices(who)) actors[name]?.say?.(seconds);
    },
    /** How loud the voice is now, 0 to 1: mouths move along. @param {string} who @param {number} level */
    loud(who, level) {
      for (const name of voices(who)) {
        const actor = actors[name];
        if (actor === pip || actor === wolf) {
          if (level > 0.2) actor.say(0.12);
        } else actor?.loud?.(level);
      }
    },
    sound,
    /** @param {number} dt */
    update(dt) {
      waltz.update(dt, calm());
      for (const [who, w] of Object.entries(go)) if (actors[who].group.visible) w.update(dt, calm());
      for (const actor of Object.values(actors)) if (actor.group.visible) actor.update(dt);
      choir.update(dt, calm());
      for (const one of [...mice, ...horses, hound]) one.update(dt);
      // A flock of which nobody is seen is not drawn at all.
      for (const flock of flocks) flock.object.visible = flock.all.some((one) => one.root.scale.x > 0.01);
      // The wolf stands very still by himself: his ears go up now and then.
      idle += dt;
      if (idle > 1.6) {
        idle = 0;
        if (made.wolf.group.visible && !made.wolf.dozing) made.wolf.perk();
      }
      posing?.(dt);
      for (const a of arcs) {
        a.t += dt;
        const k = a.up > 0 ? Math.min(1, a.t / a.long) : ease(a.t / a.long);
        a.at.x = a.from.x + (a.to.x - a.from.x) * k;
        a.at.y = a.from.y + (a.to.y - a.from.y) * k + 4 * k * (1 - k) * a.up;
        a.at.z = a.from.z + (a.to.z - a.from.z) * k;
        a.also?.(k);
      }
      arcs = arcs.filter((a) => a.t < a.long);
      clock.update(dt);
      for (const one of Object.values(fx)) one.update(dt);
      cloud.update(dt);
    },
  };
  return self;
}
