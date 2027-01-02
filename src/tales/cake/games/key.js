/**
 * @file Turn the key: Gretel brings the great key in her hand and it goes into the lock of the cage, where it
 * rocks. It turns along with the finger, with ticks, and wants back. At every quarter another lock gives way:
 * a chain, a bolt, a latch, and at last a tiny bow of ribbon. Then they all lie on the floor, the door swings
 * open and Hansel falls out into her arms.
 */

import { Group, Vector3 } from 'three';
import { ball, loop, rod, solid } from '../../../render/figures/shapes.js';
import { CAGE } from '../places/kitchen.js';
import { clamp, spot, timers, shows } from '../../../render/stage/kit.js';

/** The middle of the doorway he comes out through. */
const DOOR = CAGE.x + 0.45;
const QUARTER = Math.PI / 2;
const GOLD = '#f2c14e';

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

/** @param {import('../set.js').Stage} stage */
export function keyAct({ theatre, cast, places, sound }) {
  const { hans, gretel, pip } = cast.actors;
  const { go, fx } = cast;
  const { kitchen } = places;
  const clock = timers();
  const { lock } = kitchen;
  const LOCK = lock.at;
  const parts = [lock.chain, lock.bolt, lock.latch, lock.bow];
  const big = new Group();
  big.add(key());
  /** Whether the key is in the lock; until then she is bringing it. */
  let ready = false;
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
  const where = (part) => part.getWorldPosition(new Vector3()).toArray();

  /** Down onto the floor beside the door, out of the way, where it stays. */
  function drops(part, x, z, long, up, turn) {
    const p = part.parent.worldToLocal(new Vector3(LOCK[0] + x, 0.06, LOCK[2] + z));
    cast.arc(part.position, { x: p.x, y: p.y, z: p.z }, long, up, (k) => {
      turn(k);
      if (k >= 1) sound('clink');
    });
  }

  /** She holds it out in her hand, and it goes into the lock. */
  function brings() {
    gretel.hand.add(big);
    // Arm out in front of her, the key upright in it.
    big.position.set(0, -0.08, -0.06);
    big.rotation.set(Math.PI / 2, 0, 0);
    big.scale.setScalar(0.52);
    gretel.want = { upLx: 1.35, elL: 0.25 };
    go.gretel.go([[CAGE.x + 2.25, 0.35]], -1.35, 1.1);
    clock.later(1.25, () => {
      cast.scene.attach(big);
      gretel.want = { upLx: 1.5, elL: 0.1 };
      sound('turn');
      cast.arc(big.scale, { x: 1, y: 1, z: 1 }, 0.5, 0, undefined, true);
      cast.arc(big.rotation, { x: 0, y: 0, z: 0 }, 0.5, 0, undefined, true);
      cast.arc(big.position, { x: LOCK[0], y: LOCK[1], z: LOCK[2] }, 0.5, 0.35, (k) => {
        if (k < 1) return;
        ready = true;
        shown = 0;
        sound('clink');
        fx.spark(middle(), 6);
        gretel.want = {};
      });
    });
  }

  /** One lock more gives way. */
  function opens(n) {
    const part = parts[n];
    fx.spark(where(part), 8);
    pip.look(where(part));
    gretel.look(where(part));
    if (n === 0) {
      sound('clink');
      drops(part, -0.9, 0.3, 0.7, 0.1, (k) => {
        part.rotation.z = -k * 0.4;
        part.rotation.x = -k * QUARTER;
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
      drops(part, -0.35, 0.75, 1.1, 0.25, (k) => {
        part.rotation.z = Math.sin(k * 14) * 0.5 * (1 - k);
        part.rotation.x = -k * QUARTER;
        if (k >= 1) swings();
      });
    }
  }

  /** The door swings open and out he comes. */
  function swings() {
    after = 0;
    big.visible = false;
    // The plate comes off with the bolt and the latch on it, and then the door is free.
    drops(lock.plate, -0.95, 0.4, 0.45, 0.1, (k) => {
      lock.plate.rotation.x = -k * QUARTER;
    });
    clock.later(0.45, () => {
      sound('door');
      cast.arc(kitchen.cage.door.rotation, { x: 0, y: -1.9, z: 0 }, 0.8, 0, undefined, true);
    });
    // Through the doorway, and into her arms.
    clock.later(1, () => {
      go.hans.go([[DOOR, -0.65], [DOOR + 0.1, 0.2], [DOOR + 0.62, 0.6]], 1.5, 2.4);
      go.gretel.go([[DOOR + 1.75, 0.65]], -1.55, 1.5);
      hans.look(null);
      gretel.look(null);
      gretel.do('big');
    });
    clock.later(2.4, () => {
      hans.do('big');
      sound('yay');
      pip.setPose('cheer');
      clock.later(0.9, () => pip.setPose(null));
      fx.spark([DOOR + 0.45, 1.5, 0.8], 12);
    });
  }

  function to(angle) {
    if (!ready || after >= 0 || quarters >= 4) return;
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
      return after >= 3.4;
    },
    start() {
      theatre.box(-2.25, 1.35, 3.8, 2.9, [-2.4, 1.4, 3.1, 3.7]);
      gretel.look(middle());
      pip.look(middle());
      hans.look(middle());
      sound('soft');
      brings();
    },
    /** @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (!ready || quarters >= 4) return false;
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
      if (ready) auto = 0.5;
    },
    byItself() {
      if (ready) auto = 0.5;
    },
    coach() {
      if (!ready || quarters >= 4 || finger || auto > 0) return null;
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
      if (ready) big.rotation.z = -shown;
    },
    stop() {
      clock.clear();
      finger = null;
      big.removeFromParent();
      gretel.want = {};
    },
  };
}
