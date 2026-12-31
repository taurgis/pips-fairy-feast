/**
 * @file The game of the sixth page: curls of scent hang between Pip and the bed, and his nose follows
 * them. Drag it along or tap further on; he sniffs harder the nearer he is.
 */

import { show } from '../../render/figures/bake.js';
import { TRAIL } from './props.js';

const LAST = TRAIL.length - 1;
/** How long he sniffs at the end before the story goes on. */
const FOUND = 0.9;

/** @param {import('./set.js').Stage} stage */
export function scentAct({ theatre, cast, sound }) {
  const { pip } = cast.actors;
  const { object, curls, at: high } = cast.things.scents;
  /** The curl he is at or on his way to, and the furthest one asked for. */
  let at = 0;
  let want = 0;
  let found = 0;
  let steps = 0;
  let hint = 0;
  let t = 0;

  const ask = (i) => {
    want = Math.max(want, Math.min(LAST, i));
  };

  return {
    get steps() {
      return steps;
    },
    get done() {
      return steps > 0;
    },
    start() {
      object.visible = true;
      curls.forEach((curl) => show(curl, true));
      pip.setPose(null);
      sound('sniff');
    },
    /** @param {number} x @param {number} y @param {boolean} down */
    touch(x, y, down) {
      const things = TRAIL.slice(1)
        .map(([cx, cz], i) => ({ at: [cx, high, cz], r: 0.55, what: 'scent', run: () => ask(i + 1) }))
        .filter((_, i) => i + 1 > want);
      const hit = theatre.nearest(things, x, y);
      hit?.run();
      if (hit) return true;
      // A finger on Pip is the start of a drag.
      const p = cast.go.pip.me;
      const nose = theatre.onScreen(p.x, 0.7, p.z);
      return down && Math.hypot(x - nose.x, y - nose.y) < Math.max(40, nose.unit);
    },
    step() {
      ask(Math.max(at, want) + 1);
    },
    byItself() {
      if (at === want) ask(at + 1);
    },
    help() {
      hint = 1.6;
      const [x, z] = TRAIL[Math.min(LAST, at + 1)];
      pip.look([x, high, z]);
      sound('soft');
    },
    update(dt) {
      t += dt;
      hint = Math.max(0, hint - dt);
      if (!cast.go.pip.going && at < want) {
        at += 1;
        const [x, z] = TRAIL[at];
        pip.look(null);
        cast.go.pip.go([[x, z]], at === LAST ? -2.3 : -1.3, 1 + at * 0.22);
        sound('sniff');
      } else if (!cast.go.pip.going && at === LAST && !steps) {
        if (!found) {
          pip.setPose('point');
          pip.hop(0.1);
          sound('sniff');
        }
        found += dt;
        if (found >= FOUND) {
          steps = 1;
          pip.setPose(null);
        }
      }
      curls.forEach((curl, i) => {
        // Once he has found it out, nothing is left to smell: also not when he walks away.
        const passed = steps > 0 || i + 1 < at || (i + 1 === at && !cast.go.pip.going);
        if (passed) {
          show(curl, false);
          return;
        }
        curl.position.y = high + i * 0.02 + Math.sin(t * 2.4 + i * 1.7) * 0.07;
        curl.rotation.z = Math.sin(t * 1.3 + i) * 0.35;
        // Stronger nearer the bed; the next one beats when help is shown.
        const beat = hint > 0 && i === at ? Math.abs(Math.sin(hint * 6)) * 0.5 : 0;
        curl.scale.setScalar(0.85 + i * 0.12 + Math.sin(t * 3 + i) * 0.05 + beat);
      });
    },
    stop() {
      object.visible = false;
    },
  };
}
