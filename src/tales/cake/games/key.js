/**
 * @file Turn the key: a key larger than Pip sticks in the lock of the cage and rocks. It turns along with
 * the finger, with ticks, and wants back. At every quarter another lock opens: a chain, a bolt, a latch, and
 * at last a tiny bow of ribbon. Then the door swings open and Hansel falls out into her arms.
 */

import { Group } from 'three';
import { ball, loop, plank as block, rod, rope, solid } from '../../../render/figures/shapes.js';
import { bake, show } from '../../../render/figures/bake.js';
import { CAGE } from '../places/kitchen.js';
import { clamp, spot, timers, shows } from '../../../render/stage/kit.js';

/** Where the lock sits, on the door of the cage. */
const LOCK = Object.freeze([CAGE.x + 0.45, 1.12, CAGE.z + CAGE.deep / 2 + 0.14]);
const QUARTER = Math.PI / 2;
const GOLD = '#f2c14e';
const IRON = '#59636b';

/** The great key, about the hole it turns in: its bow to the top. */
function key() {
  return solid([
    rod([0, 0, 0.1], 0.07, 0.3, GOLD, { axis: 'z' }),
    rod([0, 0.34, 0.27], 0.075, 0.62, GOLD),
    loop([0, 0.86, 0.27], 0.23, 0.072, GOLD),
    ball([0, 0.56, 0.27], [0.13, 0.07, 0.11], GOLD),
    ball([0, 0.05, 0.27], 0.1, GOLD),
  ]);
}

/** The four locks round the great one, each about the point it goes by. */
function locks() {
  const plate = solid([block([0, 0, 0], [0.56, 0.56, 0.1], IRON, 0.1), ...[-1, 1].flatMap((x) => [-1, 1].map((y) => ball([x * 0.2, y * 0.2, 0.06], 0.035, '#8b98a2'))), ball([0, 0, 0.06], [0.11, 0.11, 0.03], '#2a2224')]);
  const chain = new Group();
  chain.add(solid(Array.from({ length: 6 }, (_, i) => loop([i * 0.13, -Math.sin((i / 5) * Math.PI) * 0.1, 0], 0.085, 0.024, '#8b98a2', { rot: [i % 2 ? 1.1 : 0, 0, 0] }))));
  chain.position.set(-0.78, -0.06, 0.02);
  const bolt = new Group();
  bolt.add(solid([rod([0, 0, 0], 0.055, 0.5, '#8b98a2', { axis: 'x' }), ball([-0.16, 0.1, 0.02], 0.065, IRON), block([0.14, 0, -0.03], [0.1, 0.18, 0.08], IRON, 0.02)]));
  bolt.position.set(0.5, 0.46, 0.04);
  const latch = new Group();
  latch.add(solid([block([0.2, 0, 0], [0.5, 0.11, 0.06], '#c9925a', 0.03), ball([0, 0, 0.04], 0.055, IRON)]));
  latch.position.set(-0.62, -0.42, 0.04);
  const bow = new Group();
  bow.add(solid([
    ...[-1, 1].map((s) => rope([[0, 0, 0], [s * 0.16, 0.1, 0.02], [s * 0.18, -0.06, 0.02], [0, 0, 0]], 0.028, '#e2455a', 14)),
    ...[-1, 1].map((s) => rope([[0, 0, 0], [s * 0.06, -0.12, 0.02], [s * 0.12, -0.2, 0.02]], 0.024, '#e2455a', 8)),
    ball([0, 0, 0.02], 0.045, '#c9382f'),
  ]));
  bow.position.set(0.52, -0.38, 0.05);
  return { plate, chain, bolt, latch, bow };
}

/** @param {import('../set.js').Stage} stage */
export function keyAct({ theatre, cast, places, sound }) {
  const { hans, gretel, pip } = cast.actors;
  const { go, fx } = cast;
  const { kitchen } = places;
  const clock = timers();
  const turns = key();
  turns.scale.setScalar(1.2);
  const L = locks();
  const made = new Group();
  made.add(L.plate, L.chain, L.bolt, L.latch, L.bow, turns);
  made.position.set(LOCK[0], LOCK[1], LOCK[2]);
  // One picture; the locks and the key are bones of it.
  const baked = bake(made);
  const all = baked.object;
  const parts = [L.chain, L.bolt, L.latch, L.bow].map(baked.bone);
  const big = baked.bone(turns);
  cast.scene.add(all);
  /** How far round the key is, and how far it shows. */
  let turned = 0;
  let shown = 0;
  let quarters = 0;
  let finger = null;
  let after = -1;
  let time = 0;
  let tick = 0;
  let auto = 0;

  const middle = () => [LOCK[0], LOCK[1], LOCK[2] + 0.27];
  const where = (part) => [LOCK[0] + part.position.x, LOCK[1] + part.position.y, LOCK[2] + 0.1];

  /** One lock more gives way. */
  function opens(n) {
    const part = parts[n];
    fx.spark(where(part), 8);
    pip.look(where(part));
    gretel.look(where(part));
    if (n === 0) {
      sound('clink');
      cast.arc(part.position, { x: part.position.x - 0.15, y: -1, z: 0.05 }, 0.7, 0.1, (k) => {
        part.rotation.z = -k * 1.4;
        if (k >= 1) {
          show(part, false);
          sound('clink');
        }
      });
    } else if (n === 1) {
      sound('scrape');
      cast.arc(part.position, { x: part.position.x + 0.3, y: part.position.y, z: part.position.z }, 0.3, 0, (k) => {
        if (k >= 1) sound('plank');
      }, true);
    } else if (n === 2) {
      sound('click');
      cast.arc(part.rotation, { x: 0, y: 0, z: -QUARTER * 1.1 }, 0.4, 0, undefined, true);
    } else {
      // The tiny bow, the last of all.
      sound('pop');
      cast.arc(part.position, { x: part.position.x + 0.2, y: -1.05, z: 0.3 }, 1.1, 0.25, (k) => {
        part.rotation.z = Math.sin(k * 14) * 0.5;
        if (k >= 1) swings();
      });
    }
  }

  /** The door swings open and out he comes. */
  function swings() {
    after = 0;
    all.visible = false;
    sound('door');
    cast.arc(kitchen.cage.door.rotation, { x: 0, y: -1.9, z: 0 }, 0.8, 0, undefined, true);
    // Through the doorway, and into her arms.
    clock.later(0.6, () => {
      go.hans.go([[LOCK[0], -0.65], [LOCK[0] + 0.1, 0.2], [LOCK[0] + 0.62, 0.6]], 1.5, 2.4);
      go.gretel.go([[LOCK[0] + 2, 0.6]], -1.55, 1.5);
      hans.look(null);
      gretel.look(null);
      gretel.do('big');
    });
    clock.later(2, () => {
      hans.do('big');
      sound('yay');
      pip.setPose('cheer');
      clock.later(0.9, () => pip.setPose(null));
      fx.spark([LOCK[0] + 0.45, 1.5, 0.8], 12);
    });
  }

  function to(angle) {
    if (after >= 0 || quarters >= 4) return;
    turned = clamp(angle, quarters * QUARTER, (quarters + 1) * QUARTER);
    if (Math.floor(turned / 0.26) !== tick) {
      tick = Math.floor(turned / 0.26);
      sound('click');
    }
    if (turned >= (quarters + 1) * QUARTER - 0.02) {
      quarters += 1;
      finger = null;
      auto = 0;
      opens(quarters - 1);
    }
  }

  return {
    get steps() {
      return quarters >= 4 && after >= 0 ? 1 : 0;
    },
    get done() {
      return after >= 3;
    },
    start() {
      theatre.box(-2.25, 1.35, 3.8, 2.9, [-2.4, 1.4, 3.1, 3.7]);
      gretel.look(middle());
      pip.look(middle());
      hans.look(middle());
      sound('soft');
    },
    /** @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (quarters >= 4) return false;
      const on = theatre.onScreen(...middle());
      const angle = Math.atan2(py - on.y, px - on.x);
      if (down) {
        const hit = theatre.nearest([{ what: 'key', at: middle(), r: 1.5, run() {} }], px, py);
        if (!hit) return false;
        finger = { angle, moved: 0 };
        sound('creak');
        return true;
      }
      if (!finger) return false;
      // Clockwise on the screen turns it on.
      let by = angle - finger.angle;
      by = Math.atan2(Math.sin(by), Math.cos(by));
      finger.angle = angle;
      finger.moved += Math.abs(by);
      to(turned + by);
      return true;
    },
    lift() {
      // A tap turns it a whole quarter by itself.
      if (finger && finger.moved < 0.12) auto = 0.5;
      finger = null;
    },
    step() {
      auto = 0.5;
    },
    byItself() {
      auto = 0.5;
    },
    coach() {
      if (quarters >= 4 || finger || auto > 0) return null;
      const at = spot(theatre, middle(), 0.6);
      const r = at.unit * 0.75;
      return { kind: 'drag', at: [{ x: at.x, y: at.y - r, r: at.r }], via: { x: at.x + r, y: at.y - r * 0.2 }, to: { x: at.x + r * 0.45, y: at.y + r * 0.8 } };
    },
    help() {
      shows(pip, middle(), sound);
      auto = 0.14;
    },
    update(dt) {
      time += dt;
      clock.update(dt);
      if (after >= 0) after += dt;
      // Out of the cage he steps down from its floor.
      if (after >= 0 && go.hans.me.z > CAGE.z + CAGE.deep / 2) go.hans.me.y = Math.max(0, go.hans.me.y - dt * 0.6);
      if (quarters >= 4) {
        shown = turned;
      } else {
        if (auto > 0) {
          const step = Math.min(auto, dt);
          auto -= step;
          to(turned + step * (QUARTER / 0.45));
        } else if (!finger) {
          // It wants back to where the last lock left it.
          turned += (quarters * QUARTER - turned) * Math.min(1, dt * 3);
        }
        const asks = !finger && auto <= 0 && !theatre.calm ? Math.max(0, Math.sin(time * 5)) * 0.16 * (time % 2 < 1.3 ? 1 : 0) : 0;
        shown += (turned + asks - shown) * Math.min(1, dt * 18);
      }
      big.rotation.z = -shown;
    },
    stop() {
      clock.clear();
      finger = null;
      cast.scene.remove(all);
    },
  };
}
