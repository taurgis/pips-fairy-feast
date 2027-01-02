/**
 * @file Home in the barrel: a push, and down the hill it goes. It rolls to the side where the finger is, and
 * left alone it follows the road. It takes the haystack and the washing along, so that the wolf sees a monster,
 * and it stops with a bonk at their own door.
 */

import { bend, BUMPS, HAY, HOME, NEAR, WASH, WOLF_AT } from './places/hill.js';
import { middle } from './roller.js';
import { DOOR } from './spots.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/** How fast it rolls, and for who likes it calm. */
const FAST = 3.6;
const CALM = 2.8;
/** How far to the side of the road it can go, and where the grass begins. */
const WIDE = 1.9;
const GRASS = 1.35;
/** So near, the wolf sees it for what he thinks it is. */
const FRIGHT = 4.5;

/** @param {import('./set.js').Stage & { theatre: any }} stage */
export function rollAct({ theatre, cast, places, sound, cut }) {
  const { hill, yard } = places;
  const { go, things } = cast;
  const { wolf } = cast.actors;
  const barrel = things.roller;
  /** 'edge', 'roll', 'home' or 'there'. */
  let phase = 'edge';
  let s = 0;
  let speed = 0;
  let x = 0;
  let up = 0;
  let rise = 0;
  let time = 0;
  let arrived = 0;
  /** Where the finger wants it, or null. */
  let want = null;
  let touching = false;
  const passed = new Set();
  let frightened = false;

  const push = () => {
    if (phase !== 'edge') return;
    phase = 'roll';
    sound('creak');
    sound('boing');
  };

  /** Once, when it gets there. */
  const at = (name, d) => {
    if (passed.has(name) || s < d - 0.35) return false;
    passed.add(name);
    return true;
  };

  function hop(power) {
    if (up <= 0.02) rise = power;
  }

  /** How fast it rolls. */
  const most = () => (theatre.calm ? CALM : FAST);

  function roll(dt) {
    const off = Math.abs(x - bend(s));
    speed += ((off > GRASS ? most() * 0.65 : most()) - speed) * Math.min(1, dt * 1.6);
    s += speed * dt;
    let to = want ?? bend(s + 1.2);
    // What it is to take along draws it in.
    for (const [name, d] of /** @type {const} */ ([['hay', HAY], ['wash', WASH]])) {
      const near = d - s;
      if (!passed.has(name) && near > 0 && near < 4.5) to += (bend(d) - to) * clamp((4.5 - near) / 3, 0, 1);
    }
    x += (clamp(to, bend(s) - WIDE, bend(s) + WIDE) - x) * Math.min(1, dt * 2.6);
    for (const [i, [d, side]] of BUMPS.entries()) {
      if (Math.abs(x - bend(d) - side) < 0.75 && at(`bump${i}`, d)) {
        hop(theatre.calm ? 0.8 : 2.4);
        sound('thud');
        sound('oink');
      }
    }
    if (off > GRASS && !theatre.calm) hop(0.7);
    if (at('hay', HAY)) {
      hill.hay.visible = false;
      barrel.parts.straw.visible = true;
      sound('straw');
      cast.fx.stars([x, 0.9, NEAR - 0.3], 30);
      cast.dust(x, NEAR, 1.2);
      hop(1.8);
    }
    if (at('wash', WASH)) {
      hill.shirt.visible = false;
      barrel.parts.cloth.visible = true;
      sound('soft');
      sound('sneeze');
    }
    if (!frightened && WOLF_AT - s < FRIGHT) {
      frightened = true;
      sound('yelp');
      wolf.setPose('oops');
      wolf.hop(0.35);
      wolf.look(null);
    }
    if (frightened && !go.wolf.going && !passed.has('flee') && WOLF_AT - s < FRIGHT - 0.6) {
      passed.add('flee');
      wolf.setPose(null);
      wolf.feel('sulk');
      wolf.turned.tail = -0.9;
      // Down the middle of the road in front of it, faster than it rolls, so that he gets smaller.
      go.wolf.go([20, 27, 34, 41].map((d) => [bend(d) + 0.2, -d]), Math.PI, most() + 2);
      sound('stomp');
    }
    hill.at(s);
    barrel.position.set(x, middle(1) + up, NEAR);
    barrel.parts.set(1, (x - bend(s + 1)) * 0.18, s);
  }

  /** At their own house: the last bit up to the door. */
  function arrive() {
    phase = 'home';
    hill.leave(cast.scene);
    wolf.group.visible = false;
    wolf.turned.tail = 0;
    theatre.slant();
    cut('yard', [-0.5, 1.4, 5.8, 3.8], [-0.7, 1.35, 4.2, 3.4]);
    yard.show('brick');
    speed = FAST;
    barrel.position.set(DOOR.out[0], middle(1), DOOR.out[1] + 4);
  }

  return {
    // The push lets the voice say that it rolls, the wolf that he is frightened, and the bonk the rest.
    get steps() {
      if (phase === 'there') return 6;
      if (frightened) return 5;
      return phase === 'edge' ? 0 : 2;
    },
    get done() {
      return phase === 'there' && arrived > 0.45;
    },
    start() {
      x = 0;
      sound('oink');
    },
    /** @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (phase === 'home' || phase === 'there') return false;
      if (down) touching = true;
      if (!touching) return false;
      if (phase === 'roll') want = theatre.atDepth(px, py, NEAR)[0];
      return true;
    },
    lift() {
      if (!touching) return;
      touching = false;
      want = null;
      push();
    },
    step: push,
    byItself: push,
    coach() {
      if (touching || (phase !== 'edge' && phase !== 'roll')) return null;
      const on = theatre.onScreen(barrel.position.x, barrel.position.y, barrel.position.z);
      const r = Math.max(34, on.unit * 0.55);
      const to = phase === 'edge' ? { x: on.x, y: on.y - on.unit * 1.2 } : { x: on.x + on.unit * 1.2, y: on.y };
      return { kind: 'drag', at: [{ x: on.x, y: on.y, r }], to };
    },
    help() {
      sound('oink');
    },
    update(dt) {
      time += dt;
      if (rise || up > 0) {
        rise -= 11 * dt;
        up = Math.max(0, up + rise * dt);
        if (up === 0) rise = 0;
      }
      if (phase === 'edge') {
        // It rocks at the edge.
        const rock = theatre.calm ? 0 : Math.sin(time * 3.4) * 0.16;
        barrel.position.set(Math.sin(rock) * 0.12, middle(1), NEAR);
        barrel.parts.set(1, 0, rock);
      } else if (phase === 'roll') {
        roll(dt);
        if (s >= HOME) arrive();
      } else if (phase === 'home') {
        const [hx, hz] = DOOR.out;
        const stop = hz + 0.45;
        const z = barrel.position.z - speed * dt;
        barrel.position.set(hx, middle(1) + Math.abs(Math.sin(time * 9)) * 0.04, Math.max(stop, z));
        barrel.parts.set(1, 0, s + (hz + 4 - barrel.position.z));
        if (z <= stop) {
          phase = 'there';
          sound('thud');
          sound('plank');
          cast.dust(hx, stop, 1.4);
        }
      } else if (arrived < 0.7) {
        arrived += dt;
        // It rocks back from the door and lies still. From then on the direction may move it.
        const [, hz] = DOOR.out;
        barrel.position.z = hz + 0.45 + Math.sin(Math.min(1, arrived / 0.7) * Math.PI) * 0.3;
        barrel.position.y = middle(1);
      }
    },
    stop() {
      touching = false;
      hill.leave(cast.scene);
    },
  };
}
