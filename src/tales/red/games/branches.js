/**
 * @file Behind the branches: the child bends a branch aside and lets it go; it swishes back like a bow.
 * Behind the first sits an owl, behind the second a squirrel, and behind the third is the path, and the house
 * at the end of it.
 */

import { HIDING } from '../places/thicket.js';
import { spot } from './finger.js';

/** How far a finger has to pull, in units, to bend a branch right aside. */
const PULL = 1.25;
/** How long the story takes to bend one itself. */
const AUTO = 1.3;

/** @param {import('../set.js').Stage} stage */
export function branchesAct({ theatre, cast, places, sound }) {
  const { red, pip } = cast.actors;
  const { thicket } = places;
  const { branches, owl, squirrel } = thicket;
  /** Which animal or path is behind which branch, once it was found. */
  const found = [null, null, null];
  let steps = 0;
  let held = null;
  let auto = null;
  /** How often each was only tapped. */
  const taps = [0, 0, 0];
  let after = -1;
  let rustleIn = 1.5;

  const left = () => [0, 1, 2].find((i) => found[i] === null);

  /** Somebody is put behind this branch before it moves, so that they are there when it does. */
  function place(i) {
    if (found[i] !== null || steps >= 2) return;
    const who = steps === 0 ? owl : squirrel;
    who.object.position.set(...HIDING[i]);
    who.object.visible = true;
  }

  function reveal(i) {
    if (found[i] !== null) return;
    steps += 1;
    if (steps === 1) {
      found[i] = 'owl';
      owl.turnRound();
      sound('hoot');
      red.look(HIDING[i]);
      pip.look(HIDING[i]);
    } else if (steps === 2) {
      found[i] = 'squirrel';
      squirrel.hide();
      sound('squeal');
      red.look(HIDING[i]);
      pip.look(HIDING[i]);
      red.do('laugh');
    } else {
      found[i] = 'path';
      branches.part();
      after = 0;
      sound('soft');
      red.look([1.8, 1.7, -4]);
      pip.look([1.2, 1.4, -4]);
      theatre.box(0.3, 1.8, 7.4, 4.6, [0.2, 1.9, 5.8, 4.6]);
      red.do('point', { lift: 1.3 });
    }
  }

  function grab(i, x, y) {
    place(i);
    held = { i, x, y, far: 0 };
    branches.rustle(i);
  }

  function letGo() {
    if (!held) return;
    const { i, far } = held;
    branches.push(i, null);
    if (far < 0.25 && found[i] === null && !auto) {
      // A tap gives it a push, and the second push is as good as a pull.
      taps[i] += 1;
      branches.rustle(i);
      sound('rattle');
      if (taps[i] >= 2) {
        place(i);
        auto = { i, t: 0 };
      }
    } else if (far < 0.25) {
      branches.rustle(i);
      sound('rattle');
    } else {
      sound('gust');
      if (found[i] === 'owl') owl.turnRound();
      if (found[i] === 'squirrel') squirrel.hide();
    }
    held = null;
  }

  return {
    get steps() {
      return steps;
    },
    get done() {
      return after >= 2.2;
    },
    start() {
      theatre.box(0.1, 2.05, 7, 4.3, [0.1, 2.1, 6, 4.6]);
      sound('rattle');
    },
    /** @param {number} x @param {number} y @param {boolean} down */
    touch(x, y, down) {
      if (after >= 0) return false;
      if (down) {
        const things = [0, 1, 2].filter((i) => found[i] === null).map((i) => ({ at: branches.middle(i), r: 1.1, what: 'branch', run: () => grab(i, x, y) }));
        theatre.nearest(things, x, y)?.run();
        return Boolean(held);
      }
      if (!held) return false;
      const { unit } = spot(theatre, branches.middle(held.i));
      held.far = Math.min(1.15, Math.hypot(x - held.x, y - held.y) / (unit * PULL));
      branches.push(held.i, held.far);
      if (held.far >= 0.7) reveal(held.i);
      return true;
    },
    lift: letGo,
    step() {
      const i = left();
      if (i === undefined || auto) return;
      place(i);
      auto = { i, t: 0 };
    },
    byItself() {
      this.step();
    },
    coach() {
      const i = left();
      if (held || auto || after >= 0 || i === undefined) return null;
      const from = spot(theatre, branches.middle(i), 0.5);
      const to = theatre.onScreen(...branches.aside(i).map((v, c) => (v + branches.middle(i)[c]) / 2));
      return { kind: 'drag', at: [from], to: { x: to.x, y: to.y } };
    },
    help() {
      const i = left();
      if (i === undefined) return;
      branches.rustle(i);
      pip.look(branches.middle(i));
      pip.setPose('point');
      sound('rattle');
    },
    update(dt) {
      if (after >= 0) after += dt;
      // Now and then something rustles behind one of them.
      rustleIn -= dt;
      const i = left();
      if (rustleIn <= 0 && i !== undefined && after < 0 && !held) {
        branches.rustle(i);
        rustleIn = 2.6;
      }
      if (auto) {
        auto.t += dt;
        const k = Math.min(1, auto.t / (AUTO * 0.6));
        branches.push(auto.i, k);
        if (k >= 0.7) reveal(auto.i);
        if (auto.t >= AUTO) {
          branches.push(auto.i, null);
          sound('gust');
          auto = null;
        }
      }
    },
    stop() {
      pip.setPose(null);
    },
  };
}
