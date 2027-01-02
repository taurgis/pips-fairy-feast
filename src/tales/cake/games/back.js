/**
 * @file Back along the pebbles: a row of lights through the grass, the nearest the brightest. The three hop
 * to the stone that is touched; it rings, a tone lower each time, and Hansel picks it up. His pockets are
 * full, so for each pebble that goes in a pearl pops out, and Pip catches it in a cloth.
 */

import { spot, TAP, timers, shows } from '../../../render/stage/kit.js';

const COUNT = 6;
const NOTES = ['bell4', 'bell3', 'bell2', 'bell1', 'bell0', 'deep'];

/** @param {import('../set.js').Stage} stage */
export function backAct({ theatre, cast, sound }) {
  const { hans, gretel, pip } = cast.actors;
  const { go, stones, fx, items } = cast;
  const clock = timers();
  const { cloth } = items;
  let got = 0;
  let walking = false;
  let finger = null;
  let after = -1;
  let time = 0;
  let caught = 0;
  let folded = false;

  const at = (i) => [stones[i].group.position.x, 0.08, stones[i].group.position.z];

  /** A pearl pops out of his pocket and lands in Pip's cloth, over Gretel's head and in front of her. */
  function pearl() {
    const one = items.pearls[caught % items.pearls.length];
    const p = hans.group.position;
    cast.drop(one, [p.x + 0.15, 0.7, p.z + 0.35]);
    const q = cloth.position;
    sound('pop');
    cast.arc(one.position, { x: q.x + ((caught % 3) - 1) * 0.07, y: q.y + 0.1 + Math.floor(caught / 3) * 0.06, z: q.z }, 0.75, 1.5, (k) => {
      if (k >= 1) {
        sound('clink');
        pip.hop(0.08);
      }
    });
    caught += 1;
  }

  /** The camera goes along, so that the next stone and all three of them are in the picture. */
  function frame() {
    const [x] = at(Math.min(got, COUNT - 1));
    theatre.box(Math.min(2.1, x + 2.4), 0.6, 6.4, 3.6, [Math.min(2.2, x + 1.8), 0.65, 4.8, 5.2]);
  }

  /** Hansel folds the cloth up with the pearls in it, and it goes into his pouch. */
  function fold() {
    folded = true;
    items.pearls.forEach((one, n) => {
      if (n < caught) one.visible = false;
    });
    cast.carries([]);
    const p = hans.group.position;
    sound('pop');
    cast.arc(cloth.scale, { x: 0.35, y: 0.6, z: 0.35 }, 0.8, 0);
    cast.arc(cloth.position, { x: p.x + 0.2, y: 0.5, z: p.z + 0.3 }, 0.8, 1.5, (k) => {
      if (k >= 1) {
        cloth.visible = false;
        hans.do('nod');
        sound('click');
      }
    });
  }

  /** To the next stone. */
  function take() {
    if (got >= COUNT || walking) return;
    const i = got;
    walking = true;
    finger = null;
    const [x, , z] = at(i);
    fx.spark([x, 0.3, z], 8);
    sound(NOTES[i]);
    go.hans.go([[x + 0.3, z + 0.02]], -1.7, 1.9);
    go.gretel.go([[x + 1.32, z + 0.3]], -1.7, 1.75);
    // Pip only walks on, never back: turning round would swing his tail into Gretel.
    if (x + 2.65 < pip.group.position.x) go.pip.go([[x + 2.65, z + 0.55]], -1.8, 2.1);
    pip.setPose(null);
  }

  function arrived() {
    walking = false;
    const i = got;
    got += 1;
    frame();
    hans.do('pick');
    clock.later(0.45, () => {
      stones[i].shine(0);
      stones[i].group.visible = false;
      sound('click');
      pearl();
      gretel.do(i % 2 ? 'laugh' : 'nod');
    });
    if (got === COUNT) {
      clock.later(1.2, () => {
        after = 0;
        hans.do('big');
        pip.setPose('cheer');
        clock.later(0.9, () => pip.setPose(null));
        sound('yay');
      });
    }
  }

  return {
    get steps() {
      return got;
    },
    get done() {
      return after >= 2.2;
    },
    start() {
      frame();
      // Off his neck, and held out.
      cast.carries([]);
      cloth.visible = true;
      cloth.scale.setScalar(1.1);
      cloth.position.set(pip.group.position.x - 0.55, 0.02, pip.group.position.z + 0.25);
    },
    /** @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (got >= COUNT) return false;
      if (down) {
        finger = { x: px, y: py };
        // Any stone that still lies there answers; only the next one is walked to.
        const hit = theatre.nearest(stones.slice(got, COUNT).map((_, n) => ({ at: at(got + n), r: n ? 0.45 : 0.75, what: String(got + n), run() {} })), px, py);
        if (hit) {
          if (Number(hit.what) === got) take();
          else {
            sound('click');
            fx.spark(at(got), 6);
          }
        }
        return true;
      }
      if (!finger) return false;
      if (Math.hypot(px - finger.x, py - finger.y) > TAP && got < COUNT) {
        const on = theatre.onScreen(...at(got));
        if (Math.hypot(px - on.x, py - on.y) < Math.max(45, on.unit * 0.6)) take();
      }
      return true;
    },
    lift() {
      finger = null;
    },
    step() {
      take();
    },
    byItself() {
      take();
    },
    coach() {
      if (got >= COUNT || walking) return null;
      const one = spot(theatre, at(got), 0.45);
      return { kind: 'tap', at: [one] };
    },
    help() {
      if (got >= COUNT) return;
      shows(pip, at(got), sound);
      fx.spark(at(got), 8);
    },
    update(dt) {
      time += dt;
      clock.update(dt);
      if (after >= 0) after += dt;
      // Before they go on.
      if (after >= 0.9 && !folded) fold();
      // The nearest shines the most, and breathes.
      for (let i = got; i < COUNT; i += 1) stones[i].shine(i === got ? 1.1 + Math.sin(time * 4) * 0.35 : 0.45);
      if (walking && !go.hans.going) arrived();
      // The cloth goes along in front of Pip's paws.
      if (folded) return;
      const p = pip.group.position;
      cloth.position.x += (p.x - 0.55 - cloth.position.x) * Math.min(1, dt * 6);
      cloth.position.z += (p.z + 0.25 - cloth.position.z) * Math.min(1, dt * 6);
      items.pearls.forEach((one, n) => {
        if (n < caught - 1 && one.visible) one.position.set(cloth.position.x + ((n % 3) - 1) * 0.07, 0.12 + Math.floor(n / 3) * 0.06, cloth.position.z);
      });
    },
    stop() {
      clock.clear();
      finger = null;
    },
  };
}
