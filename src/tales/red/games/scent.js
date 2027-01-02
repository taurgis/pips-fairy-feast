/**
 * @file Pip's nose: ribbons of scent with little cakes and paw prints. The child draws his nose along it; he
 * sniffs faster the nearer he is, goes under the rug where it goes under, and comes out with a slipper on his nose.
 */

import { Vector3 } from 'three';
import { TRAIL } from '../scent-trail.js';
import { ease, spot } from './finger.js';

const LAST = TRAIL.length - 1;
/** The stretch that goes under the rug, from this stop to the one after it. */
const UNDER = 1;
/** How long he stands by the bed, stiff, before the story goes on. */
const FOUND = 1.6;

/** @param {import('../set.js').Stage} stage */
export function scentAct({ theatre, cast, sound }) {
  const { pip, wolf } = cast.actors;
  const { scent, slipper, rug } = cast.things;
  const me = cast.go.pip.me;
  let at = 0;
  let want = 0;
  let found = 0;
  let steps = 0;
  let hint = 0;
  /** Under the rug: how far, or -1. */
  let under = -1;
  let sniffIn = 0;
  let t = 0;
  const nose = new Vector3();

  const ask = (i) => {
    want = Math.max(want, Math.min(LAST, i));
  };
  const stop = (i) => [TRAIL[i][0], 0.55, TRAIL[i][1]];

  /** He pokes his nose under the edge and crawls on: only a bump is seen. */
  function dive() {
    under = 0;
    pip.group.visible = false;
    rug.object.visible = true;
    sound('sniff');
  }

  function surface() {
    under = -1;
    rug.object.visible = false;
    cast.go.pip.put(TRAIL[UNDER + 1][0], TRAIL[UNDER + 1][1], -1.9);
    pip.hop(0.16);
    // With her slipper on his nose.
    slipper.visible = true;
    sound('pop');
    sound('giggle');
    pip.setPose('oops');
    at = UNDER + 1;
  }

  return {
    get steps() {
      return steps;
    },
    get done() {
      return steps > 0;
    },
    start() {
      scent.object.visible = true;
      pip.setPose(null);
      sound('sniff');
      // With the ears and the cap of who lies in the bed, and her, waiting to the right of the trail.
      theatre.box(-0.05, 1.65, 5.9, 4.1, [0.05, 1.7, 5.4, 4.2]);
    },
    /** @param {number} x @param {number} y @param {boolean} down */
    touch(x, y, down) {
      const things = TRAIL.slice(1)
        .map((_, i) => ({ at: stop(i + 1), r: 0.55, what: 'scent', run: () => ask(i + 1) }))
        .filter((_, i) => i + 1 > want);
      const hit = theatre.nearest(things, x, y);
      hit?.run();
      if (hit) return true;
      // A finger on Pip is the start of a drag.
      const c = theatre.onScreen(me.x, 0.7, me.z);
      return down && Math.hypot(x - c.x, y - c.y) < Math.max(40, c.unit);
    },
    step() {
      ask(Math.max(at, want) + 1);
    },
    byItself() {
      if (at === want && under < 0) ask(at + 1);
    },
    coach() {
      if (steps > 0 || want > at || under >= 0 || at >= LAST) return null;
      const from = spot(theatre, [me.x, 0.7, me.z], 0.45);
      const to = spot(theatre, stop(at + 1), 0.45);
      return { kind: 'drag', at: [from], to: { x: to.x, y: to.y } };
    },
    help() {
      hint = 1.6;
      pip.look(stop(Math.min(LAST, at + 1)));
      sound('soft');
    },
    update(dt) {
      t += dt;
      hint = Math.max(0, hint - dt);
      sniffIn -= dt;
      // From the bed the wolf follows him with his eyes, or the bump he makes.
      wolf.look(under >= 0 ? [TRAIL[UNDER][0], 0.2, TRAIL[UNDER][1]] : [me.x, 0.6, me.z]);
      if (under >= 0) {
        under += dt / 1.5;
        const k = ease(under);
        const [a, b] = [TRAIL[UNDER], TRAIL[UNDER + 1]];
        // It sniffs as it goes: the bump heaves with each sniff.
        const heave = theatre.calm ? 0 : Math.max(0, Math.sin(under * 26)) * 0.18;
        rug.move(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, heave);
        if (sniffIn <= 0) {
          sound('sniff');
          sniffIn = 0.45;
        }
        if (under >= 1) surface();
      } else if (!cast.go.pip.going && at < want) {
        pip.look(null);
        if (at === UNDER) dive();
        else {
          at += 1;
          const [x, z] = TRAIL[at];
          cast.go.pip.go([[x, z]], at === LAST ? -2.3 : -1.4, 1 + at * 0.24);
          sound('sniff');
          if (at > UNDER + 1) {
            slipper.visible = false;
            pip.setPose(null);
          }
        }
      } else if (!cast.go.pip.going && at === LAST && !steps) {
        if (!found) {
          pip.setPose('point');
          pip.hop(0.12);
          sound('sniff');
        }
        found += dt;
        if (found >= FOUND) {
          steps = 1;
          pip.setPose(null);
        }
      } else if (!cast.go.pip.going && steps === 0 && sniffIn <= 0) {
        // Nose down and twitching, faster the nearer he is.
        sniffIn = 1.3 - at * 0.22;
        pip.say(0.18);
      }
      if (slipper.visible) {
        pip.bones.mouth.getWorldPosition(nose);
        slipper.position.set(nose.x, nose.y + 0.04, nose.z + 0.14);
        slipper.rotation.set(0.3, me.turn, Math.sin(t * 5) * 0.14);
      }
      // What he has passed is gone; once found, all of it.
      scent.update(dt, theatre.calm, steps > 0 ? 1 : under >= 0 ? (UNDER + under) / LAST : at / LAST, hint);
    },
    stop() {
      scent.object.visible = false;
      slipper.visible = false;
      rug.object.visible = false;
      pip.group.visible = true;
      wolf.look(null);
    },
  };
}
