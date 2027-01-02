/**
 * @file Who plays in this tale: the three pigs and their mother, the wolf and Pip; how they walk and run, what
 * flies through the air between them, and the loose things they hand on.
 */

import { createPip } from 'pips-engine/fox/Pip.js';
import { TRAVEL } from 'pips-engine/fox/travel-moves.js';
import { Mesh, MeshBasicMaterial } from 'three';
import { cloudShape } from '../../render/cloud.js';
import { MOTHER, PIGS } from '../../render/figures/pig.js';
import { piglet } from '../../render/figures/piglet.js';
import { ease, setDetail, shadow } from '../../render/figures/shapes.js';
import { createWolf } from '../../render/figures/wolf.js';
import { puffs, walker } from '../../render/stage/walk.js';
import { carry, CARRIED } from '../../render/wood/items.js';
import { blowThings } from './blow-things.js';
import { createFx } from './fx.js';
import { holder } from './hold.js';
import { hats, roller } from './roller.js';
import { temper } from './temper.js';
import { barrel, cloth, coin, hammer, feet, pot, weights } from './things.js';
import { PUFF, wolfTricks } from './wolf-tricks.js';

/** How fast each of them walks, and how fast a frightened pig runs. */
/** The wolf of this tale is a little smaller than grandmother's, or the houses would be toys beside him. */
export const SIZE = 1.5;
const PACE = { pip: 1.8, wolf: 1.8, p1: 1.2, p2: 1.2, p3: 1.15, mama: 1 };
export const RUN = 2.5;
/** How long the one bounce of a thrown thing lasts. */
const BOUNCE = 0.24;
export const PIGGIES = Object.freeze(['p1', 'p2', 'p3']);

/** Four or five pigs at once are the dearest thing on a page: each quality makes them a step coarser. */
const PIG_DETAIL = Object.freeze({ high: 'balanced', balanced: 'saver', saver: 'far' });

/**
 * @param {import('three').Object3D} scene
 * @param {{ preset: 'saver'|'balanced'|'high', sound(name: string): void, calm(): boolean }} world
 */
export function createCast(scene, { preset, sound, calm }) {
  const pip = createPip({ preset, steady: true, travel: TRAVEL, extras: CARRIED });
  pip.group.scale.setScalar(1.12);
  const shade = { pip: shadow(0.42, 0.5), wolf: shadow(0.42, 0.5) };
  pip.group.add(shade.pip);
  const wolf = createWolf({ preset, more: PUFF, restless: true });
  wolf.group.add(shade.wolf);
  const tricks = wolfTricks(wolf);
  scene.add(tricks.puddle);
  setDetail(PIG_DETAIL[preset]);
  const [p1, p2, p3] = PIGS.map((look) => piglet(look));
  const actors = { pip, wolf, p1, p2, p3, mama: piglet(MOTHER) };
  setDetail(preset);
  for (const actor of Object.values(actors)) scene.add(actor.group);
  // What they come out of the barrel with on their heads.
  const hat = hats();
  const worn = { p1: hat.blue, p2: hat.straw, p3: hat.shirtCap, pip: hat.wisp };
  for (const [who, one] of Object.entries(worn)) {
    // Pressed down a little: a pan or a sheaf that hovers over the ears is not worn.
    one.position.set(0, { pip: 1.3, p1: 1.17, p2: 1.15 }[who] ?? 1.17, who === 'pip' ? 0.3 : 0.02);
    one.visible = false;
    const { group, bones, head } = /** @type {any} */ (actors[who]);
    group.add(one);
    // On the head, so that it goes along when who wears it bows or looks up.
    group.updateMatrixWorld(true);
    (who === 'pip' ? bones.head : head).attach(one);
  }

  const go = Object.fromEntries(
    Object.entries(actors).map(([who, actor]) => [who, walker(actor, { fox: who === 'pip' || who === 'wolf', stands: who === 'wolf', speed: PACE[who] })]),
  );
  const bristle = temper(/** @type {any} */ (actors.wolf));
  const fx = createFx(scene);
  const held = holder();
  const { parts, ...blown } = blowThings();
  const things = { pot: pot(), feet: feet(), cloth: cloth(), hammer: hammer(), barrel: barrel(), coin: coin(), roller: roller(), ...weights(), ...blown };
  for (const thing of Object.values(things)) scene.add(thing);

  /** Who is running, and walks again when he is there. */
  const running = new Set();
  /** Who sits: a fox does not sit while he has legs to walk with. */
  const sitting = new Set();
  let arcs = [];
  let dripping = false;
  let drip = 0;
  /** What the story has him blow at, or draw breath for. */
  let wind = null;

  /**
   * Takes `at` (anything with x, y and z) to `to` in an arc.
   * @param {any} at @param {{ x: number, y: number, z: number }} to @param {number} long seconds
   * @param {number} up how high the arc goes @param {(k: number) => void} [also] with every step, 0 to 1
   * @param {boolean} [gently] somebody moves himself: from rest and to rest, not thrown
   */
  function arc(at, to, long, up, also, gently = false) {
    // Where it goes now is what counts: an older throw of the same thing is over.
    arcs = arcs.filter((a) => a.at !== at);
    arcs.push({ at, from: { x: at.x, y: at.y, z: at.z }, to, long, up, also, t: 0, gently, bounces: !gently && up > 0.3 && to.y < 0.35 });
  }

  const asPig = (who) => /** @type {ReturnType<typeof piglet>} */ (actors[who]);

  /** Leans somebody head first (`by` > 0) or head up, about a point `h` above the feet: once a frame, after he is placed. */
  function lean(who, by, h = 0) {
    const { group } = actors[who];
    // The shade at the feet would tip along and hang in the air.
    (shade[who] ?? asPig(who).spot).visible = by === 0;
    group.rotation.order = 'YXZ';
    group.rotation.x = by;
    const back = -h * Math.sin(by);
    group.position.x += Math.sin(group.rotation.y) * back;
    group.position.y += h * (1 - Math.cos(by));
    group.position.z += Math.cos(group.rotation.y) * back;
  }

  /** Dust where something heavy lands. */
  const dusty = puffs(scene, () => new Mesh(cloudShape(1).scale(1.15, 0.55, 1), new MeshBasicMaterial({ color: '#c9a678', vertexColors: true, transparent: true, opacity: 0.7, depthWrite: false })));

  return {
    scene,
    dust: (x, z, size = 1, y = 0) => {
      if (!calm()) dusty.at(x, z, 5, size * 0.75, y, size);
    },
    actors,
    go,
    fx,
    worn,
    /** The wolf's hair stands up, or lies down. */
    bristle,
    things,
    /** The wings, head and door leaf of what is blown about. */
    parts,
    tricks,
    arc,
    lean,
    /** What is in a hand, on a head or against a chest goes along with it: see hold.js. */
    hold: held.take,
    letGo: held.drop,
    /** Whoever asked for less movement. */
    calm,
    /** A pig runs, on its two trotters. @param {string} who @param {number[][]} points */
    run(who, points, turn, speed = RUN) {
      const p = asPig(who);
      p.stop();
      p.rush = true;
      running.add(who);
      go[who].go(points, turn, speed);
    },
    /** Wolf or Pip sits down where he is, or gets up. */
    sit(who, on = true) {
      go[who].hold(on ? 'stand' : null);
      if (!on) {
        sitting.delete(who);
        return;
      }
      sitting.add(who);
    },
    sitting: (who) => sitting.has(who),
    /** As a page opens, whoever sits or lies is there already, not still on the way down. */
    settle(...list) {
      for (let i = 0; i < 24; i += 1) {
        for (const who of list) {
          go[who].update(0.05, calm());
          actors[who].update(0.05);
        }
      }
    },
    /** Shows the breath of the wolf: in for `'in'`, out towards `[x, y, z]`, nothing for null. @param {'in'|number[]|null} to */
    wind(to) {
      wind = to;
    },
    /** A game ends well: stars over `at`, and every pig who is there cheers. @param {number[]} at */
    party(at) {
      if (!calm()) fx.stars(at);
      for (const who of [...PIGGIES, 'mama']) {
        const p = asPig(who);
        if (p.group.visible && !p.asleep) p.do(who === 'mama' ? 'wave' : 'cheer');
      }
      sound('yay');
    },
    /** The hen and the hats of a windy day, where they lie before it blows. @param {Record<string, readonly number[]>} spots */
    loose(spots) {
      for (const [name, at] of Object.entries(spots)) {
        things[name].visible = true;
        things[name].position.set(at[0], at[1], at[2]);
        // She looks away from the wolf: she would rather not.
        if (name === 'hen') things[name].rotation.y = Math.PI;
      }
    },
    /** Water runs off the wolf. @param {boolean} on */
    drips(on) {
      dripping = on;
    },
    /** What Pip carries. @param {string[]} list */
    carries(list) {
      carry(pip.bones, list);
    },
    /** Everybody leaves the stage and forgets the page before. */
    clear() {
      fx.clear();
      dusty.clear();
      arcs = [];
      held.clear();
      running.clear();
      sitting.clear();
      go.pip.hold(null);
      go.wolf.hold(null);
      dripping = false;
      wind = null;
      tricks.reset();
      for (const [who, actor] of Object.entries(actors)) {
        actor.group.visible = false;
        actor.group.rotation.set(0, 0, 0);
        if (who === 'pip' || who === 'wolf') continue;
        const p = asPig(who);
        Object.assign(p, { rush: false, asleep: false, sit: false, seat: 0.3, emptyHands: false, want: {} });
        p.spot.visible = true;
        for (const item of Object.values(p.items)) item.scale.setScalar(1);
        p.settle();
      }
      shade.pip.visible = true;
      shade.wolf.visible = true;
      for (const fox of [pip, wolf]) {
        fox.setPose(null);
        fox.look(null);
      }
      wolf.cap(false);
      wolf.flush(false);
      Object.assign(wolf.turned, { headX: 0, headZ: 0, earL: 0, earR: 0, wag: 0, gape: 0, neck: 0, squint: 0, tail: 0 });
      wolf.feel('calm', true);
      wolf.belly.set(0);
      wolf.doze(false);
      wolf.lie(false, true);
      wolf.group.scale.setScalar(SIZE);
      for (const one of Object.values(worn)) one.visible = false;
      bristle(false);
      things.roller.parts.reset();
      for (const thing of Object.values(things)) {
        thing.visible = false;
        thing.rotation.set(0, 0, 0);
        thing.scale.setScalar(1);
      }
      carry(pip.bones, ['hanky']);
    },
    setCalm(value) {
      pip.setCalm(value);
      wolf.setCalm(value);
      for (const who of [...PIGGIES, 'mama']) asPig(who).calm = value;
    },
    /** A figure starts to speak a sentence of `seconds`. */
    say(who, seconds) {
      actors[who]?.say(seconds);
    },
    /** How loud the voice is now, 0 to 1: mouths move along. */
    loud(who, level) {
      if (who === 'pip' || who === 'wolf') {
        if (level > 0.2) actors[who].say(0.12);
      } else if (actors[who]) asPig(who).loud(level);
    },
    sound,
    /** @param {number} dt */
    update(dt) {
      for (const [who, w] of Object.entries(go)) {
        if (!actors[who].group.visible) continue;
        w.update(dt, calm());
        if (running.has(who) && !w.going) {
          running.delete(who);
          asPig(who).rush = false;
        }
      }
      for (const actor of Object.values(actors)) if (actor.group.visible) actor.update(dt);
      if (wolf.group.visible) tricks.update(dt, calm());
      if (wind && !calm()) {
        const facing = wolf.group.rotation.y;
        if (wind === 'in') fx.suck(tricks.mouth(), [Math.sin(facing), 0, Math.cos(facing)], 1);
        else fx.gust(tricks.mouth(), wind, 1);
      }
      if (dripping) {
        drip -= dt;
        if (drip <= 0 && !calm()) {
          drip = 0.16;
          const p = wolf.group.position;
          fx.drip([p.x, p.y + 0.9, p.z]);
        }
      }
      for (const a of arcs) {
        a.t += dt;
        // What is thrown goes evenly along and up and down as a real throw; what is only put down eases in.
        const k = a.up > 0 && !a.gently ? Math.min(1, a.t / a.long) : ease(a.t / a.long);
        a.at.x = a.from.x + (a.to.x - a.from.x) * k;
        a.at.y = a.from.y + (a.to.y - a.from.y) * k + 4 * k * (1 - k) * a.up;
        a.at.z = a.from.z + (a.to.z - a.from.z) * k;
        a.also?.(k);
        // Thrown to the ground, it bounces once and lies still.
        const over = (a.t - a.long) / BOUNCE;
        if (a.bounces && over > 0) a.at.y = a.to.y + 4 * over * Math.max(0, 1 - over) * a.up * 0.14;
      }
      arcs = arcs.filter((a) => a.t < a.long + (a.bounces ? BOUNCE : 0));
      held.update(dt);
      fx.update(dt);
      dusty.update(dt);
    },
  };
}
