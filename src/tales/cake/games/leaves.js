/**
 * @file A blanket of leaves: the great tree leans over two shivering children. Shaken to and fro it bends
 * along, leaves whirl down the way it was shaken and lie down on them: first three, then a heap, then
 * everything at once, until only two noses stick out.
 */

import { BOUGH, TREE } from '../places/wood.js';
import { SITS, SLEEP } from '../sheets.js';
import { clamp, spot, timers, shows } from '../../../render/stage/kit.js';

/** How many swings of the finger there are to each of the three times. */
const SWINGS = 2;
/** A swing is this far, in units. */
const FAR = 0.55;
const CROWN = Object.freeze([TREE.x, 2.9, TREE.z]);

/** @param {import('../set.js').Stage} stage */
export function leavesAct({ theatre, cast, places, sound, dim }) {
  const { hans, gretel, pip } = cast.actors;
  const { fx, items } = cast;
  const { wood } = places;
  const clock = timers();
  const [mine, hers] = items.heaps;
  let shaken = 0;
  let finger = null;
  let after = -1;
  let time = 0;
  /** How high each heap is, and how high it is going to be. */
  const heaped = [0, 0];
  const goal = [0, 0];

  const steps = () => Math.min(3, Math.floor(shaken / SWINGS));

  /** Where the heaps end after so many swings. */
  function piles() {
    const k = shaken / SWINGS;
    goal[0] = clamp(k * 0.75, 0, 0.75) + (k >= 3 ? 0.33 : 0);
    goal[1] = clamp((k - 0.6) * 0.62, 0, 0.75) + (k >= 3 ? 0.33 : 0);
  }

  /** One swing to a side. @param {number} side -1 or 1 */
  function shake(side) {
    if (steps() >= 3 || after >= 0) return;
    const before = steps();
    shaken += 1;
    wood.bend(side);
    sound('rattle');
    const count = [4, 8, 14][before];
    for (let i = 0; i < count; i += 1) {
      clock.later(i * 0.05, () => fx.leaf([CROWN[0] + side * 0.4, CROWN[1], CROWN[2] + 0.7], side * 0.5));
    }
    piles();
    pip.setPose(null);
    pip.look(CROWN);
    if (steps() === before) return;
    const n = steps();
    if (n === 1) {
      // Hugging himself against the cold.
      hans.want = { ...SITS, upLx: 0.7, upRx: 0.7, elL: 1.7, elR: 1.7 };
      hans.do('laugh');
      sound('giggle');
    } else if (n === 2) {
      gretel.do('laugh');
      sound('giggle');
      wood.owl.turnRound();
      clock.later(0.5, () => sound('hoot'));
    } else finish();
  }

  /** Everything at once, and then they are asleep with only their noses out. */
  function finish() {
    after = 0;
    for (let i = 0; i < 46; i += 1) clock.later(i * 0.025, () => fx.leaf([TREE.x + (i % 2 ? 0.6 : -0.6), 2.4 + (i % 5) * 0.2, TREE.z + 1], (i % 2 ? 0.15 : -0.15)));
    sound('straw');
    clock.later(0.9, () => {
      for (const who of [hans, gretel]) {
        who.want = { ...SITS };
        who.asleep = true;
      }
      sound('soft');
      wood.owl.turnRound();
      pip.look(null);
      pip.setPose('tired');
      dim(0.5);
      items.moon.visible = true;
      items.moon.position.set(2.6, 2.6, -6);
      cast.arc(items.moon.position, { x: 2.1, y: 4.4, z: -6 }, 2, 0, undefined, true);
    });
  }

  return {
    get steps() {
      return steps();
    },
    get done() {
      return after >= 2.6;
    },
    start() {
      theatre.box(0.05, 1.7, 5.2, 4, [0.05, 1.7, 3.7, 4.6]);
      for (const [i, [who, place]] of [[hans, SLEEP.hans], [gretel, SLEEP.gretel]].entries()) {
        const heap = items.heaps[i];
        heap.visible = true;
        heap.position.set(/** @type {number[]} */ (place)[0], -0.02, /** @type {number[]} */ (place)[1] + 0.35);
        heap.scale.setScalar(0.001);
        /** @type {any} */ (who).look(BOUGH);
      }
      sound('wind');
      wood.bend(0.5);
      for (let i = 0; i < 3; i += 1) clock.later(0.4 + i * 0.5, () => fx.leaf(CROWN, 0.1));
    },
    /** @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (after >= 0) return false;
      if (down) {
        const { unit } = spot(theatre, CROWN);
        finger = { x: px, from: px, way: 0, far: unit * FAR, swung: false, pulled: 0 };
        wood.bend(clamp((px - theatre.onScreen(...CROWN).x) / (unit * 2), -0.35, 0.35));
        sound('creak');
        return true;
      }
      if (!finger) return false;
      const dx = px - finger.x;
      finger.x = px;
      if (!dx) return true;
      const way = Math.sign(dx);
      if (way !== finger.way) {
        finger.way = way;
        finger.from = px - dx;
        finger.swung = false;
      }
      finger.pulled = clamp((px - finger.from) / finger.far, -1, 1);
      wood.bend(finger.pulled * 0.7);
      if (!finger.swung && Math.abs(px - finger.from) >= finger.far) {
        finger.swung = true;
        shake(way);
      }
      return true;
    },
    lift() {
      // A tap is a small push of its own, so that nobody has to manage two ways.
      if (finger && !finger.way) shake(shaken % 2 ? -1 : 1);
      finger = null;
    },
    step() {
      shake(shaken % 2 ? -1 : 1);
    },
    byItself() {
      shake(shaken % 2 ? -1 : 1);
      shake(shaken % 2 ? -1 : 1);
    },
    coach() {
      if (after >= 0 || finger) return null;
      const at = spot(theatre, [TREE.x, 2.6, TREE.z + 0.5], 0.9);
      return { kind: 'drag', at: [{ ...at, x: at.x - at.unit * 0.6 }], to: { x: at.x + at.unit * 0.6, y: at.y } };
    },
    help() {
      shows(pip, CROWN, sound);
      wood.bend(0.6);
      fx.leaf(CROWN, 0.3);
    },
    update(dt) {
      time += dt;
      clock.update(dt);
      if (after >= 0) after += dt;
      // The tree asks: it sways as it has to be shaken, and they shiver.
      if (after < 0 && !finger && time % 2.4 < dt) wood.bend(time % 4.8 < 2.4 ? 0.3 : -0.3);
      for (let i = 0; i < 2; i += 1) {
        heaped[i] += (goal[i] - heaped[i]) * Math.min(1, dt * 3);
        const k = Math.max(0.001, heaped[i]);
        const heap = i ? hers : mine;
        heap.scale.set(k * 1.05, k * 1.12, k);
      }
      // Cold, until the leaves are on them.
      for (const [i, who] of [hans, gretel].entries()) {
        const cold = heaped[i] < 0.3 && after < 0 && !theatre.calm;
        /** @type {any} */ (who.want).roll = cold ? Math.sin(time * 19 + i) * 0.11 : 0;
      }
    },
    stop() {
      clock.clear();
      finger = null;
    },
  };
}
