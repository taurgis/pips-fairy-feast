/**
 * @file Lay the pebbles: Hansel holds a white one over the path, and wherever the finger draws along it one
 * falls, each with a tick a little higher. A tap lays one too. The third Pip brings back, very proud. Later,
 * under the moon, they light up where they were laid.
 */

import { bite } from '../../../render/figures/bite.js';
import { along, behind, TRAIL } from '../places/path.js';
import { atGround, spot, TAP, timers, shows } from '../../../render/stage/kit.js';

/** How far apart the pebbles are, more or less. */
const APART = 0.85;
const COUNT = TRAIL.length;
const BESIDE = Object.freeze([-2.85, 0.1]);
/** In front and left of the row, where he hides none of it. */
const ASIDE = Object.freeze([-1.65, 1.8]);

/** @param {import('../set.js').Stage} stage */
export function pebblesAct({ theatre, cast, sound }) {
  const { hans, pip } = cast.actors;
  const { go, stones, fx } = cast;
  const clock = timers();
  let laid = 0;
  let finger = null;
  let after = -1;
  let asked = 0;
  /** While Pip has one in his mouth. */
  let fetched = null;
  /** After that he watches from beside the path. */
  let aside = false;

  const next = () => TRAIL[laid] ?? TRAIL[COUNT - 1] + 0.3;
  const at = (far, up = 0) => {
    const [x, z] = along(far);
    return [x, up, z];
  };

  function walks() {
    const s = next();
    // Round the bend with the path, and not across it into each other; behind the row, never in front of it.
    const to = (far) => [behind(far - APART / 2), behind(far)];
    go.hans.go(to(s + 0.25), 0.35, 1.3);
    go.gretel.go(to(s - 1.2), 0.55, 1.15);
    // At first there is no room behind them: he waits beside the path.
    if (!aside) go.pip.go(s - 2.75 > 0.6 ? to(s - 2.75) : [BESIDE], 0.8, 1.5);
  }

  /** Pip trots back, takes the second one up and brings it to Hansel. */
  function fetch() {
    const stone = stones[1];
    const home = stone.group.position.clone();
    fetched = stone;
    aside = true;
    // From the front: Gretel stands on the path beside it.
    go.pip.go([[home.x - 0.75, home.z + 0.8]], 2.3, 2.2);
    clock.later(0.8, () => {
      // The stone lies 0.06 over where it stands on the ground.
      bite(pip, stone.group, 0.145, 0.04);
      sound('pop');
      go.pip.go([ASIDE], 1.4, 2.2);
    });
    clock.later(2.1, () => {
      pip.hop(0.2);
      sound('yip');
      hans.do('laugh');
    });
    clock.later(3, () => {
      cast.scene.attach(stone.group);
      stone.group.scale.setScalar(1);
      cast.arc(stone.group.position, home, 0.6, 0.7, (k) => {
        if (k < 1) return;
        stone.group.rotation.set(0, 0, 0);
        sound('click');
      });
      fetched = null;
      walks();
    });
  }

  /** One falls, at `where` on the path or where the finger is. @param {number[] | null} where */
  function drop(where) {
    if (laid >= COUNT || after >= 0) return;
    const s = next();
    const path = at(s);
    let to = path;
    if (where) {
      // Where the child drew, but never off the path.
      const dx = where[0] - path[0];
      const dz = where[2] - path[2];
      const far = Math.hypot(dx, dz);
      const k = far > 0.26 ? 0.26 / far : 1;
      to = [path[0] + dx * k, 0, path[2] + dz * k];
    }
    const stone = stones[laid];
    const p = hans.group.position;
    stone.group.visible = true;
    stone.group.position.set(p.x + 0.15, 0.75, p.z + 0.2);
    const rung = laid;
    cast.arc(stone.group.position, { x: to[0], y: 0, z: to[2] }, 0.42, 0.25, (k) => {
      if (k < 1) return;
      sound(`tick${rung}`);
      fx.spark([to[0], 0.18, to[2]], 5);
    });
    hans.do('give');
    laid += 1;
    asked = 0;
    pip.setPose(null);
    pip.look(to);
    walks();
    if (laid === 3) clock.later(0.5, fetch);
    if (laid === COUNT) {
      after = 0;
      stones[7].group.visible = false;
    }
  }

  /** How far along the path a finger is, if it is near it, else null. */
  function under(px, py) {
    let best = null;
    let least = 1e9;
    for (let s = next() - 0.5; s <= next() + APART * 2.6; s += 0.12) {
      const [x, , z] = at(s);
      const on = theatre.onScreen(x, 0, z);
      const d = Math.hypot(on.x - px, on.y - py);
      if (d < least) {
        least = d;
        best = { s, unit: on.unit };
      }
    }
    return best && least < Math.max(58, best.unit * 0.85) ? best.s : null;
  }

  return {
    get steps() {
      return laid;
    },
    get done() {
      return after >= 1.1 && !fetched;
    },
    start() {
      theatre.box(0.4, 0.85, 6.6, 4.6, [0.45, 0.9, 4.6, 6]);
      cast.hold('hans', stones[7].group, [0, -0.02, 0.09]);
      hans.want = { upRx: 0.95, elR: 0.75 };
      walks();
    },
    /** @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (laid >= COUNT) return false;
      if (down) {
        finger = { x: px, y: py, moved: false, laid };
        // A tap next to it gets its answer too.
        const near = under(px, py) !== null || theatre.nearest([{ what: 'hans', at: [hans.group.position.x, 1, hans.group.position.z], r: 0.9, run() {} }], px, py);
        if (!near) fx.spark(atGround(theatre, px, py, 0.05), 3);
        return true;
      }
      if (!finger) return false;
      if (Math.hypot(px - finger.x, py - finger.y) > TAP) finger.moved = true;
      if (!finger.moved) return true;
      const s = under(px, py);
      if (s !== null && s >= next() - 0.06) drop(atGround(theatre, px, py, 0));
      return true;
    },
    lift() {
      // A tap lays one.
      if (finger && !finger.moved && finger.laid === laid) drop(null);
      finger = null;
    },
    step() {
      drop(null);
    },
    byItself() {
      drop(null);
    },
    coach() {
      if (laid >= COUNT || finger) return null;
      const from = spot(theatre, at(next(), 0.05), 0.55);
      const to = theatre.onScreen(...at(next() + APART * 2, 0.05));
      return { kind: 'drag', at: [from], to: { x: to.x, y: to.y } };
    },
    help() {
      shows(pip, at(next(), 0.05), sound);
      fx.spark(at(next(), 0.2), 6);
    },
    update(dt) {
      clock.update(dt);
      asked += dt;
      if (after >= 0) after += dt;
      // The pebble in his fist asks: it bobs, and the next place on the path glints now and then.
      if (laid < COUNT) {
        stones[7].group.scale.setScalar(1.35 + Math.sin(asked * 5) * 0.12);
        if (asked > 1.4) {
          asked = 0;
          fx.spark(at(next(), 0.12), 3);
        }
      }
    },
    stop() {
      clock.clear();
      finger = null;
      hans.want = {};
      if (fetched) {
        cast.scene.attach(fetched.group);
        fetched = null;
      }
    },
  };
}
