/**
 * @file Through the keyhole. All is dark but for one round hole, that goes along with the finger. What comes
 * into it stirs: the bowls steam, a chair creaks, a slipper goes on and on, and a moth looks back.
 */

import { clamp, far, ring } from './kit.js';
import { CHAIRS } from './places/home.js';

/** How wide the hole is, in units at the table. */
const HOLE = 0.66;
/** So many things have to be found before one has seen enough. */
const ENOUGH = 3;
const SPOTS = Object.freeze({
  bowls: [-1.25, 0.95, -0.35],
  chair: [CHAIRS.b1[0], 0.8, CHAIRS.b1[1]],
  slipper: [1.1, 0.12, 0.8],
  moth: [2.25, 1.85, 0.5],
});
const ORDER = /** @type {const} */ (['bowls', 'chair', 'slipper', 'moth']);
/** Where the slipper begins; it goes on a long way to the right. */
const SLIPPER = [-0.2, 0, 0.8];

/** @param {import('./set.js').Stage} stage */
export function peekAct({ theatre, cast, sound, cut }) {
  const { veil, things, fx } = cast;
  const found = new Set();
  const inside = new Set();
  /** Where the hole is in the world, and where it goes by itself. */
  let at = [-0.6, 1.55, -0.2];
  let to = null;
  let down = false;
  let done = false;
  let since = 0;
  let time = 0;
  let creak = 0;
  let boing = 0;
  let flutter = -1;

  const next = () => ORDER.find((name) => !found.has(name)) ?? 'bowls';

  function stir(name) {
    found.add(name);
    if (name === 'bowls') {
      sound('blub');
      for (const who of ['b1', 'b2', 'b3']) {
        const p = things.bowls[who].position;
        fx.steam([p.x, p.y + 0.3, p.z], 1.4);
      }
    } else if (name === 'chair') {
      sound('creak');
      creak = 1.2;
    } else if (name === 'slipper') {
      sound('boing');
      boing = 1;
    } else {
      sound('squeak');
      flutter = Math.max(0, flutter);
      things.moth.visible = true;
    }
  }

  function finish() {
    done = true;
    sound('gulp');
    veil.look(SPOTS.bowls, 1.25);
  }

  return {
    get steps() {
      return done ? 1 : 0;
    },
    get done() {
      return done;
    },
    start() {
      // She is outside, and this is what she sees.
      cut('home', [0.25, 1.15, 6.2, 3.1], [-0.05, 1.2, 4.3, 3.6]);
      for (const actor of Object.values(cast.actors)) actor.group.visible = false;
      cast.set(1);
      cast.seats();
      cast.steams('b1', 'b2', 'b3');
      things.slipper.visible = true;
      things.slipper.position.set(SLIPPER[0], SLIPPER[1], SLIPPER[2]);
      // As long as a boat.
      things.slipper.scale.set(4.6, 1.5, 1.5);
      veil.look(at, HOLE, { eye: true, at_once: true });
    },
    touch(px, py, first) {
      if (done) return false;
      down = true;
      to = null;
      const p = theatre.atDepth(px, py, -0.2);
      at = [clamp(p[0], -2.6, 3), clamp(p[1], 0.15, 2.3), -0.2];
      veil.look(at, HOLE, { eye: true, at_once: !first });
      return true;
    },
    lift() {
      down = false;
    },
    step() {
      to = SPOTS[next()];
    },
    byItself() {
      to = SPOTS[next()];
    },
    help() {
      veil.blink();
      sound('soft');
    },
    coach() {
      if (done || down) return null;
      const goal = theatre.onScreen(SPOTS[next()][0], SPOTS[next()][1], SPOTS[next()][2]);
      return { kind: 'drag', at: [ring(theatre, at, HOLE * 0.8)], to: { x: goal.x, y: goal.y } };
    },
    update(dt) {
      time += dt;
      if (to && !done) {
        const k = 1 - Math.exp(-dt * 2.6);
        at = [at[0] + (to[0] - at[0]) * k, at[1] + (to[1] - at[1]) * k, -0.2];
        veil.look(at, HOLE, { eye: true });
        if (Math.hypot(at[0] - to[0], at[1] - to[1]) < 0.05) to = null;
      }
      // What the hole has in it now.
      if (!done) {
        const on = theatre.onScreen(at[0], at[1], at[2]);
        for (const name of ORDER) {
          const near = far(theatre, SPOTS[name], on.x, on.y) < on.unit * HOLE * 1.15;
          if (near && !inside.has(name)) stir(name);
          if (near) inside.add(name);
          else inside.delete(name);
        }
        // Everything was seen: a finger that goes on and on does not hold the story up.
        since = found.size >= (down ? ORDER.length : ENOUGH) ? since + dt : 0;
        if (since > 1) finish();
      }
      creak = Math.max(0, creak - dt);
      boing = Math.max(0, boing - dt);
      things.chairs.b1.rotation.z = theatre.calm ? 0 : Math.sin(creak * 9) * creak * 0.08;
      things.slipper.scale.y = 1.5 + (theatre.calm ? 0 : Math.sin(boing * 14) * boing * 0.5);
      if (flutter >= 0) {
        flutter += dt;
        // It comes very close and looks back.
        const near = clamp(flutter / 0.7);
        things.moth.position.set(SPOTS.moth[0], SPOTS.moth[1] - 0.1 + Math.sin(time * 2) * 0.05, SPOTS.moth[2] + near * 0.7);
        things.moth.scale.setScalar(0.8 + near * 1.3);
        const flap = theatre.calm ? 0.2 : Math.sin(time * (near < 1 ? 22 : 7)) * (near < 1 ? 0.9 : 0.35);
        things.moth.userData.wings.forEach((wing, i) => {
          wing.rotation.y = (i ? -1 : 1) * flap;
        });
      }
    },
    stop() {
      veil.hide();
      things.moth.visible = false;
      things.slipper.visible = false;
    },
  };
}
