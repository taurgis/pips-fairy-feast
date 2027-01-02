/**
 * @file Who plays in this tale: the three bears, Goldilocks, the wolf and Pip; how they walk, who lies in a
 * bed, what flies through the air between them, and the loose things they hand on.
 */

import { createPip } from 'pips-engine/fox/Pip.js';
import { TRAVEL } from 'pips-engine/fox/travel-moves.js';
import { bear, BEARS } from '../../render/figures/bear.js';
import { goldilocks, GOUD_SIZE } from '../../render/figures/goldilocks.js';
import { ease, setDetail, shadow } from '../../render/figures/shapes.js';
import { createWolf } from '../../render/figures/wolf.js';
import { CLOTH } from '../../render/figures/wolf-cloth.js';
import { walker } from '../../render/stage/walk.js';
import { carry, CARRIED } from '../../render/wood/items.js';
import { breakSmall, leftBehind, seats } from './chairs.js';
import { createFx } from './fx.js';
import { bird, blob, cheeks, dreamCloud, icicle, moss } from './props.js';
import { BEDS, BOWLS, CHAIRS, ROOM } from './places/home.js';
import { createGift } from './gift.js';
import { bowl, chair, hammer, ladle, moth, moustache, nail, pan, patch, pot, screw, slipper, spoon } from './things.js';
import { inPaw } from './mend.js';
import { createVeil } from './veil.js';

export const BEARIES = Object.freeze(/** @type {const} */ (['b1', 'b2', 'b3']));
/** How fast each walks: the large one slowly, the small one quickly. */
const PACE = { pip: 1.7, wolf: 1.6, goud: 0.95, b1: 0.75, b2: 0.85, b3: 0.95 };
const WOLF_SIZE = 1.45;
const CURLED = Object.freeze({ upLz: 0.05, upRz: 0.05, upLx: 1.0, upRx: 1.0, elL: 1.3, elR: 1.3 });
/** Three bears at once are the dearest thing on a page: each quality makes them a step coarser. */
const BEAR_DETAIL = Object.freeze({ high: 'balanced', balanced: 'saver', saver: 'far' });

/**
 * @param {import('three').Object3D} scene
 * @param {{ preset: 'saver'|'balanced'|'high', sound(name: string): void, calm(): boolean }} world
 */
export function createCast(scene, { preset, sound, calm }) {
  const pip = createPip({ preset, steady: true, travel: TRAVEL, extras: CARRIED });
  pip.group.scale.setScalar(1.05);
  pip.group.add(shadow(0.42, 0.5));
  const wolf = createWolf({ preset, more: CLOTH, restless: true });
  wolf.group.add(shadow(0.42, 0.5));
  wolf.group.scale.setScalar(WOLF_SIZE);
  // The large one is large on the picture too: with fewer faces his head and back show edges.
  const [b1, b2, b3] = BEARIES.map((who) => {
    setDetail(who === 'b1' ? preset : BEAR_DETAIL[preset]);
    return bear(BEARS[who]);
  });
  setDetail(preset);
  const actors = { pip, wolf, goud: goldilocks(), b1, b2, b3 };
  for (const actor of Object.values(actors)) scene.add(actor.group);

  const go = Object.fromEntries(Object.entries(actors).map(([who, actor]) => [who, walker(actor, { fox: who === 'pip' || who === 'wolf', stands: who === 'wolf', speed: PACE[who] })]));
  const fx = createFx(scene);
  const veil = createVeil(scene);
  const things = {
    bowls: { b1: bowl('b1'), b2: bowl('b2'), b3: bowl('b3') },
    // For the two who are asked to stay for porridge.
    cups: { goud: bowl('b3'), pip: bowl('b3') },
    chairs: { b1: chair('b1'), b2: chair('b2'), b3: chair('b3') },
    spoon: spoon(),
    hammer: hammer(),
    nail: nail(),
    screw: screw(),
    pot: pot(),
    ladle: ladle(),
    slipper: slipper(),
    moth: moth(),
    patch: patch(chair('b3').userData.w),
    moss: moss(),
    icicle: icicle(),
    cheeks: cheeks(),
    moustache: moustache(),
    bird: bird(),
    dream: dreamCloud(),
    blob: blob(),
    pan: pan(),
    left: leftBehind(BOWLS, { b1: 0.6, b2: 0.55, b3: 0 }),
  };
  const loose = [...Object.values(things.bowls), ...Object.values(things.cups), ...Object.values(things.chairs), ...['spoon', 'hammer', 'nail', 'screw', 'pot', 'ladle', 'slipper', 'moth', 'patch', 'moss', 'icicle', 'cheeks', 'moustache', 'bird', 'dream', 'blob', 'pan', 'left'].map((name) => things[name])];
  for (const thing of loose) scene.add(thing);

  const sitting = new Set();
  /** The seat Goldilocks sits on: the floor under it, how high it is, and how her legs are. @type {{ y: number, high: number, legs: string }|null} */
  let seated = null;
  let arcs = [];
  /** Which bowls steam. */
  const steaming = new Set();
  let puff = 0;
  /** The floor Goldilocks is on her way down to after getting up, or null. */
  let floor = null;
  let waited = 0;
  /** Waiting with nothing in her hands, she swings her arms a little: she is no statue. */
  function waits(dt) {
    const g = actors.goud;
    if (calm() || !g.group.visible || g.asleep || g.doing || go.goud.going || Object.keys(g.want).length || Math.abs(g.group.rotation.z) > 0.1) return;
    waited += dt;
    g.arms.forEach(({ upper }, i) => {
      upper.rotation.x += Math.sin(waited * 1.9 + i * 2.2) * 0.17;
    });
  }
  /** How her legs were held in the last picture. */
  const held = [];
  /** However her legs are asked to be, they get there fast but never at once: sitting down, getting up. */
  function easeLegs(dt) {
    const most = calm() ? 99 : dt * 24;
    actors.goud.legs.forEach(({ thigh, shin, foot }, i) => {
      const now = [thigh.rotation.x, thigh.rotation.z, shin.rotation.x, foot.rotation.x];
      const last = held[i] ?? now;
      held[i] = now.map((v, n) => last[n] + Math.max(-most, Math.min(most, v - last[n])));
      thigh.rotation.set(held[i][0], 0, held[i][1]);
      shin.rotation.x = held[i][2];
      foot.rotation.x = held[i][3];
    });
  }

  /**
   * Takes `at` (anything with x, y and z) to `to` in an arc.
   * @param {any} at @param {{ x: number, y: number, z: number }} to @param {number} long seconds
   * @param {number} up how high the arc goes @param {(k: number) => void} [also] with every step, 0 to 1
   */
  function arc(at, to, long, up, also) {
    arcs = arcs.filter((a) => a.at !== at);
    arcs.push({ at, from: { x: at.x, y: at.y, z: at.z }, to, long, up, also, t: 0 });
  }

  /** The bowls on the table, full or not. @param {number} [full] */
  function set(full = 1) {
    for (const who of BEARIES) {
      const b = things.bowls[who];
      b.visible = true;
      b.position.set(...BOWLS[who]);
      b.rotation.set(0, 0, 0);
      b.userData.left(full);
    }
  }

  /** Goldilocks in a bed: on her side, knees drawn up, head on the pillow. She is as long as the bed, so she
   * lies from the headboard down: her curls stay clear of it. @param {'b1'|'b2'|'b3'} which */
  function lie(which, asleep = true) {
    const { x, high, long } = BEDS[which];
    const g = actors.goud;
    g.group.visible = true;
    g.sit = true;
    g.curl = 1;
    g.group.position.set(x - long / 2 + 1.61, ROOM.up + high + 0.13, -0.6);
    g.group.rotation.set(0, 0, Math.PI / 2);
    // Her arms before her and bent, so that no hand comes through the quilt.
    g.want = { ...CURLED };
    g.asleep = asleep;
    g.spot.visible = false;
    go.goud.me.x = g.group.position.x;
    // Found asleep on a new page: curled up at once.
    if (asleep) g.settle();
  }

  /** She lets herself down on to the pillow, from where she sits. @param {'b1'|'b2'|'b3'} which */
  function lieDown(which) {
    const g = actors.goud.group;
    const from = g.position.clone();
    lie(which, false);
    if (calm()) return;
    const to = g.position.clone();
    g.position.copy(from);
    g.rotation.z = 0;
    actors.goud.curl = 0;
    arc(g.position, to, 0.6, 0.12, (k) => {
      g.position.x = from.x + (to.x - from.x) * k * (2 - k);
      g.rotation.z = (Math.PI / 2) * k;
      actors.goud.curl = k;
    });
  }

  /** A bear asleep in its bed: asleep it lies on its side by itself, its head to the left. */
  function tuck(who) {
    const { x, high, long } = BEDS[who];
    const sleeper = actors[who];
    sleeper.asleep = true;
    // The large one keeps his paw by his chin, not over his face.
    if (who === 'b1') sleeper.want = { upLx: 0.35, upRx: 0.7, elL: 1, elR: 1.6 };
    go[who].put(x + long * 0.12, who === 'b1' ? -0.92 : -0.74, 0, ROOM.up + high - (who === 'b1' ? 0.16 : 0.04));
    sleeper.spot.visible = false;
    sleeper.settle();
  }

  /** @type {ReturnType<typeof createGift> | null} */
  let gift = null;
  const api = {
    scene,
    actors,
    go,
    fx,
    veil,
    things,
    arc,
    set,
    /** The room below as they found it, for a page that only looks at it. */
    showLeft: () => (things.left.visible = true),
    seats: (small = 'whole') => seats(things, small),
    tuck,
    /** Puts every loose thing away, for another place in the middle of a page. */
    stash() {
      for (const thing of loose) thing.visible = false;
      steaming.clear();
    },
    breakSmall: (around = false) => breakSmall(things, around),
    lie,
    lieDown,
    /**
     * Goldilocks sits down at `x, z`, `high` above the floor at `y` (0: on the floor). `legs`: 'out' before
     * her, as a small one on a big seat; 'hang' over the edge of one that just fits; 'up' after a fall.
     */
    seat(x, z, high, y = 0, turn = 0, legs = 'out') {
      const g = actors.goud;
      const { position, rotation } = g.group;
      // Where she is coming from: from near by she lets herself down, or falls, and is not simply there.
      const from = [position.x, position.y, position.z, rotation.y, rotation.z];
      go.goud.put(x, z, turn, y);
      floor = null;
      const near = !calm() && Math.hypot(from[0] - x, from[1] - y, from[2] - z) < 1.6;
      seated = { y, high, legs, turn, from: near ? from : null, t: 0 };
      // Not there yet in this picture.
      if (near) {
        position.set(from[0], from[1], from[2]);
        rotation.set(0, from[3], from[4]);
      }
      g.sit = true;
      g.curl = 0;
    },
    /** She gets up where she is. */
    rise() {
      if (!seated) return;
      const { me } = go.goud;
      floor = seated.y;
      go.goud.put(me.x, me.z, me.turn, actors.goud.group.position.y);
      seated = null;
      actors.goud.sit = false;
    },
    calm,
    sound,
    /** Which bowls steam. @param {...('b1'|'b2'|'b3')} which */
    steams(...which) {
      steaming.clear();
      for (const w of which) steaming.add(w);
    },
    /** Wolf or Pip sits down where he is, or gets up. */
    sit(who, on = true) {
      go[who].hold(on ? 'stand' : null);
      if (on) sitting.add(who);
      else sitting.delete(who);
    },
    sitting: (who) => sitting.has(who),
    /** A game ends well: stars over `at`, and who is there cheers. @param {number[]} at */
    party(at) {
      if (!calm()) fx.stars(at);
      const { goud } = actors;
      if (goud.group.visible && !goud.asleep) goud.do('laugh');
      for (const who of BEARIES) if (actors[who].group.visible && !actors[who].asleep) actors[who].do('cheer');
      sound('yay');
    },
    /** What Pip carries. @param {string[]} list */
    carries(list) {
      carry(pip.bones, list);
    },
    /** Everybody leaves the stage and forgets the page before. */
    clear() {
      fx.clear();
      veil.hide();
      arcs = [];
      sitting.clear();
      steaming.clear();
      seated = null;
      floor = null;
      held.length = 0;
      gift.clear();
      go.pip.hold(null);
      go.wolf.hold(null);
      for (const [who, actor] of Object.entries(actors)) {
        actor.group.visible = false;
        actor.group.rotation.set(0, 0, 0);
        if (who === 'pip' || who === 'wolf') continue;
        const p = /** @type {any} */ (actor);
        Object.assign(p, { asleep: false, sit: false, curl: 0, flying: false, want: {} });
        if (who !== 'goud') Object.assign(p, { four: false, seat: 0.3, holds: false });
        else actor.group.scale.setScalar(GOUD_SIZE);
        p.stop();
        p.spot.visible = true;
        p.settle();
      }
      actors.goud.want = { upLz: 0.3, upRz: 0.3 };
      for (const fox of [pip, wolf]) {
        fox.setPose(null);
        fox.look(null);
      }
      wolf.doze(false);
      wolf.lie(false, true);
      wolf.feel('calm', true);
      for (const thing of loose) {
        thing.visible = false;
        thing.rotation.set(0, 0, 0);
        thing.scale.setScalar(1);
      }
      // The nail was in the seat of the small chair.
      scene.add(things.nail);
      things.hammer.userData.held = false;
      carry(pip.bones, ['hammer']);
    },
    setCalm(value) {
      pip.setCalm(value);
      wolf.setCalm(value);
      for (const who of [...BEARIES, 'goud']) actors[who].calm = value;
    },
    /** A figure starts to speak a sentence of `seconds`. */
    say(who, seconds) {
      actors[who]?.say(seconds);
    },
    /** How loud the voice is now, 0 to 1: mouths move along. */
    loud(who, level) {
      if (who === 'pip' || who === 'wolf') {
        if (level > 0.2) actors[who].say(0.12);
      } else actors[who]?.loud(level);
    },
    /** @param {number} dt */
    update(dt) {
      if (floor !== null) {
        const { me } = go.goud;
        me.y = Math.max(floor, me.y - dt * 1.4);
        if (me.y === floor) floor = null;
      }
      for (const [who, w] of Object.entries(go)) {
        // Who sits or lies is put there, not walked.
        if (!actors[who].group.visible || (who === 'goud' && (seated || actors.goud.flying || Math.abs(actors.goud.group.rotation.z) > 0.5))) continue;
        w.update(dt, calm());
      }
      for (const actor of Object.values(actors)) if (actor.group.visible) actor.update(dt);
      if (things.hammer.userData.held) inPaw(pip, things);
      waits(dt);
      if (seated) {
        const g = actors.goud;
        // The hem of her frock lies on the seat, her legs on top of it; on the floor she is lower still.
        const low = seated.high < 0.3;
        g.group.position.y = seated.y + (low ? Math.max(-0.29, seated.high - 0.34) : seated.high - 0.26);
        seated.t += dt;
        if (seated.from) {
          const k = ease(Math.min(1, seated.t / 0.3));
          const { x, z } = go.goud.me;
          const to = [x, g.group.position.y, z, seated.turn, 0];
          const at = to.map((v, n) => seated.from[n] + (v - seated.from[n]) * (n === 0 && seated.from[4] > 1 ? k ** 1.5 : k)); // Sitting up, she comes up first.
          g.group.position.set(at[0], at[1], at[2]);
          g.group.rotation.set(0, at[3], at[4]);
          if (k >= 1) seated.from = null;
        }
        const [up, hang] = [seated.legs === 'up', seated.legs === 'hang'];
        for (const { thigh, shin, foot, s } of g.legs) {
          // Her feet do not reach the floor, so she swings them; a sleeper and one on the floor hold still.
          const swing = calm() || g.asleep || (low && !up) ? 0 : Math.sin(seated.t * 2.4 + s * 1.3) * 0.3;
          thigh.rotation.set(up ? -2.35 - s * 0.15 : low || hang ? -1.55 : -1.4, 0, s * (up ? 0.25 : 0.08));
          shin.rotation.x = up ? 0.5 + s * 0.2 + swing : low ? 0.1 : hang ? 1.35 + swing : 0.25 + swing;
          foot.rotation.x = 0;
        }
      }
      if (actors.goud.group.visible) easeLegs(dt);
      puff -= dt;
      if (puff <= 0 && !calm()) {
        puff = 0.32;
        for (const who of steaming) {
          const b = things.bowls[who];
          if (b.visible) fx.wisp([b.position.x, b.position.y + b.userData.high + 0.06, b.position.z]);
        }
      }
      for (const a of arcs) {
        a.t += dt;
        const k = a.up > 0 ? Math.min(1, a.t / a.long) : ease(a.t / a.long);
        a.at.x = a.from.x + (a.to.x - a.from.x) * k;
        a.at.y = a.from.y + (a.to.y - a.from.y) * k + 4 * k * (1 - k) * a.up;
        a.at.z = a.from.z + (a.to.z - a.from.z) * k;
        // Whoever is carried along stays where the arc leaves them.
        if (a.at === actors.goud.group.position) {
          go.goud.carried(a.at.x, a.at.y, a.at.z);
          floor = null;
        }
        a.also?.(k);
      }
      arcs = arcs.filter((a) => a.t < a.long);
      fx.update(dt);
      gift.update(dt);
    },
    /** The small bear gives Pip the pan of porridge. */
    give: () => gift.begin(),
  };
  gift = createGift(api);
  return api;
}
