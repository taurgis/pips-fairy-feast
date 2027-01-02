/**
 * @file The walk of the bears: as long as a finger is on a bear he walks, with his own step. A finger that
 * goes on over the others takes them along, and it becomes a march. The large one picks up the small one by
 * the scruff when he catches up, and a bird goes along in the beat.
 */

import { onHead, ring } from './kit.js';
import { LANE } from './places/path.js';

const WHO = /** @type {const} */ (['b1', 'b2', 'b3']);
const LINE = Object.freeze({ b1: 1, b2: 2, b3: 3 });
/** Held this long, a bear has walked. */
const WALKED = 1.4;
/** How far he gets with one step, and what it sounds like. */
const STEP = Object.freeze({ b1: [0.6, 'stomp'], b2: [0.42, 'thud'], b3: [0.17, 'tick'] });
const PACE = Object.freeze({ b1: 0.8, b2: 0.9, b3: 1.05 });
/** Nobody walks further than this. */
const END = 5.2;

/** As near as the large one's nose can come to the small one's back. */
const CLOSE = 2.3;

/** @param {import('./set.js').Stage} stage */
export function walkAct({ theatre, cast, places, sound }) {
  const { actors, go, things, fx } = cast;
  const { path } = places;
  const held = new Set();
  const time = { b1: 0, b2: 0, b3: 0 };
  const counted = new Set();
  const moving = new Set();
  const gone = { b1: 0, b2: 0, b3: 0 };
  const last = { b1: 0, b2: 0, b3: 0 };
  let carried = false;
  /** The way up or down while it lasts: how far, and where it began. */
  let swing = null;
  let down = false;
  /** The bear that was touched, and when: a short touch is a tap. @type {{ who: string, at: number }|null} */
  let tapped = null;
  let done = false;
  let rest = 0;
  let clock = 0;
  let say = null;
  let beat = 0;
  /** How long each still walks on by itself: after a tap, a key or the story. */
  const paces = new Map();

  const x = (who) => go[who].me.x;
  const body = (who) => [x(who) + 0.08, 0.48 * actors[who].group.scale.x, LANE];
  const next = () => WHO.find((who) => !counted.has(who)) ?? 'b1';

  function walk(who, on) {
    if (on && !moving.has(who)) {
      moving.add(who);
      go[who].go([[END + 2, LANE]], 1.57, PACE[who]);
    } else if (!on && moving.has(who)) {
      moving.delete(who);
      go[who].go([[x(who) + 0.12, LANE]], 1.57, PACE[who]);
    }
  }

  /** Where the small one hangs: under the large one's nose. */
  function scruff() {
    const [mx, my] = onHead(actors.b1, [0, -0.05, 0.5]);
    return [mx + 0.12, Math.max(0.3, my - 0.62 * actors.b3.group.scale.x)];
  }

  function pickUp() {
    carried = true;
    moving.delete('b3');
    const { me } = go.b3;
    swing = { k: 0, x: me.x, y: me.y };
    go.b3.put(me.x, LANE + 0.06, 1.57, me.y);
    actors.b3.do('wave');
    sound('squeak');
  }

  function putDown() {
    carried = false;
    const { me } = go.b3;
    swing = { k: 0, x: me.x, y: me.y };
  }

  /** From the ground to the large one's mouth and back, in one swing and never in one jump. @param {number} dt */
  function carry(dt) {
    if (!carried && !swing) return;
    const { me } = go.b3;
    const to = carried ? scruff() : [Math.min(x('b1') + CLOSE, x('b2') - 1.1), 0];
    const bob = carried && !theatre.calm ? Math.abs(Math.sin(clock * 6)) * 0.04 : 0;
    if (swing) swing.k = Math.min(1, swing.k + dt / 0.35);
    const k = swing ? swing.k * swing.k * (3 - 2 * swing.k) : 1;
    const from = swing ?? { x: to[0], y: to[1] };
    me.x = from.x + (to[0] - from.x) * k;
    me.y = from.y + (to[1] - from.y) * k + bob;
    if (carried) actors.b3.walk(clock * 0.9, 1);
    if (swing?.k === 1) {
      swing = null;
      if (carried) return;
      go.b3.put(to[0], LANE, 1.57);
      fx.dust(to[0], LANE, 0.5);
      sound('thud');
    }
  }

  function under(px, py) {
    let best = null;
    let least = Infinity;
    for (const who of WHO) {
      const at = body(who);
      const on = theatre.onScreen(at[0], at[1], at[2]);
      const d = Math.hypot(on.x - px, on.y - py) / Math.max(50, on.unit * 0.55 * actors[who].group.scale.x);
      if (d < 1.3 && d < least) {
        least = d;
        best = who;
      }
    }
    return best;
  }

  /** The camera and the bird go along. @param {number} dt */
  function along(dt) {
    const mid = (x('b1') + x('b2')) / 2 + 0.35;
    const span = x('b2') - x('b1');
    theatre.box(mid, 0.95, Math.max(6.8, span + 2.9), 3, [mid, 1.7, Math.max(5.9, span + 2.5), 3.2]);
    if (!things.bird.visible || done) return;
    beat = Math.max(0, beat - dt);
    things.bird.position.set(x('b2') + 0.75, 1.75 + Math.sin(beat * 16) * 0.18 + (theatre.calm ? 0 : Math.sin(clock * 3) * 0.05), LANE - 0.2);
    const flap = theatre.calm ? 0.2 : Math.sin(clock * (moving.size ? 18 : 6)) * 0.8;
    things.bird.userData.wings.forEach((wing, i) => {
      wing.rotation.x = (i ? -1 : 1) * flap;
    });
  }

  /** The walk is done: the bird flies up and off over the trees. */
  function away() {
    const { bird } = things;
    if (!bird.visible) return;
    const from = bird.position;
    cast.arc(from, { x: from.x + 3.5, y: 5.6, z: from.z - 0.6 }, 1.5, 0, (k) => {
      bird.userData.wings.forEach((wing, i) => {
        wing.rotation.x = (i ? -1 : 1) * (theatre.calm ? 0.2 : Math.sin(k * 30) * 0.8);
      });
      if (k >= 1) bird.visible = false;
    });
  }

  /** Every step is heard, and the large one's shakes the trees. */
  function steps() {
    for (const who of WHO) {
      if (carried && who === 'b3') continue;
      const moved = Math.abs(x(who) - last[who]);
      last[who] = x(who);
      if (moved > 0.3) continue;
      gone[who] += moved;
      const [long, noise] = STEP[who];
      if (gone[who] < long) continue;
      gone[who] = 0;
      sound(noise);
      beat = 0.2;
      if (who === 'b1') {
        path.shake(1);
        fx.dust(x(who) + 0.3, LANE, 0.6);
      }
    }
  }

  function finish() {
    done = true;
    held.clear();
    for (const who of WHO) walk(who, false);
    if (carried) putDown();
    away();
    // One foot up.
    for (const who of WHO) actors[who].want = { upRx: 0.9, elR: 0.7 };
  }

  return {
    get steps() {
      return counted.size;
    },
    get done() {
      return done;
    },
    get say() {
      return say;
    },
    start() {
      for (const who of WHO) {
        actors[who].four = true;
        last[who] = x(who);
      }
      things.bird.visible = true;
    },
    touch(px, py, first) {
      if (done) return false;
      down = true;
      const who = under(px, py);
      if (first) tapped = who ? { who, at: clock } : null;
      if (who) {
        held.add(who);
        paces.delete(who);
      }
      return Boolean(who) || (!first && held.size > 0);
    },
    lift() {
      down = false;
      held.clear();
      // A child who taps instead of holding gets a few paces for it.
      if (!done && tapped && clock - tapped.at < 0.35) paces.set(tapped.who, 0.7);
      tapped = null;
    },
    step() {
      // All three have walked: nothing is left to ask, they come to a stop.
      if (!done && counted.size < 3) paces.set(next(), WALKED + 0.1);
    },
    byItself() {
      this.step();
    },
    help() {
      actors[next()].do('sniff');
      sound('sniff');
    },
    coach() {
      if (done || down || paces.size) return null;
      const first = next();
      return { kind: 'hold', at: [first, ...WHO.filter((w) => w !== first)].map((w) => ring(theatre, body(w), 0.36 * actors[w].group.scale.x)) };
    },
    update(dt) {
      clock += dt;
      for (const [who, left] of paces) {
        if (left <= dt) paces.delete(who);
        else paces.set(who, left - dt);
      }
      if (!done) {
        const wants = new Set(held);
        for (const who of paces.keys()) wants.add(who);
        for (const who of wants) {
          time[who] += dt;
          if (time[who] >= WALKED && !counted.has(who)) {
            counted.add(who);
            say = [LINE[who], LINE[who]];
            actors[who].do('nod');
          }
        }
        // The large one reaches the small one, who cannot keep up.
        if (!carried && wants.has('b1') && !wants.has('b3') && x('b3') - x('b1') < CLOSE) pickUp();
        if (carried && (!wants.has('b1') || wants.has('b3'))) putDown();
        // Whoever is in the way walks on ahead.
        const lead = carried || !wants.has('b3') ? 'b1' : 'b3';
        if (!carried && (wants.has('b1') || moving.has('b1')) && x('b3') - x('b1') < CLOSE) wants.add('b3');
        if ((wants.has(lead) || wants.has('b3')) && x('b2') - (carried ? x('b1') + CLOSE : x('b3')) < 1.5) wants.add('b2');
        for (const who of WHO) walk(who, wants.has(who) && x('b2') < END && !((carried || swing) && who === 'b3'));
        rest = counted.size === 3 && !down && !paces.size ? rest + dt : 0;
        // At the end of the road a finger that stays, or taps on and on, has nothing left to do.
        if (rest > 0.4 || (counted.size === 3 && x('b2') >= END)) finish();
      }
      carry(dt);
      steps();
      along(dt);
    },
    stop() {
      if (carried) putDown();
      carry(1);
      things.bird.visible = false;
    },
  };
}
