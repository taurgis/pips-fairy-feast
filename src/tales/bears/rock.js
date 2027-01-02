/**
 * @file The little chair: rock it to and fro. It creaks further each time, a screw rolls away, a leg turns
 * round like a corkscrew, Pip holds it together with his tail, and then: crack.
 */

import { clamp, ring } from './kit.js';
import { CHAIRS } from './places/home.js';
import { SEAT } from './things.js';

const [X, Z] = CHAIRS.b3;
/** Where Pip stands to hold the chair: his tail behind him reaches its leg. */
const HOLDS = Object.freeze([X + 0.95, Z + 1.0]);
/** So many swings it takes. */
const SWINGS = 5;

/** @param {import('./set.js').Stage} stage */
export function rockAct({ theatre, cast, sound }) {
  const { goud, pip } = cast.actors;
  const { go, things, fx } = cast;
  const chair = things.chairs.b3;
  const half = chair.userData.w / 2;
  let swings = 0;
  let side = 0;
  let lean = 0;
  let speed = 0;
  /** Where the finger took hold, or null; and how far it asks the chair to lean. */
  let grip = null;
  let want = 0;
  let push = 0;
  let done = false;
  let broke = -1;
  let time = 0;
  let twist = -1;
  let rolled = -1;
  /** How long Pip has had hold of it. */
  let caught = 0;

  const most = () => 0.12 + 0.035 * swings;

  function crack() {
    broke = 0;
    cast.breakSmall(true);
    chair.position.set(X, 0, Z);
    chair.rotation.z = 0;
    goud.group.rotation.z = 0;
    // On the floor between the pieces, her legs out before her.
    cast.seat(X, Z + 0.08, 0.07, 0, -0.75);
    goud.do('gasp');
    // A round mouth and her brows up.
    goud.want = { upLz: 0.3, upRz: 0.3, mouth: 0.95, brow: 0.9, wide: 0.7 };
    sound('planks');
    fx.chips([X, 0.4, Z + 0.2], 12);
    fx.dust(X, Z + 0.2, 1.4);
    cast.sit('pip', false);
    pip.setPose(null);
    go.pip.go([[HOLDS[0] + 0.05, HOLDS[1]]], -1.9, 2.4);
    pip.look([X, 0.3, Z]);
  }

  function swung(to) {
    side = to;
    swings += 1;
    sound('creak');
    if (swings === 2) {
      rolled = 0;
      things.screw.visible = true;
      sound('clink');
    }
    if (swings === 3) {
      twist = 0;
      sound('boing');
    }
    if (swings === 4) {
      // Pip holds the leg with his tail.
      cast.sit('pip', false);
      go.pip.go([[HOLDS[0], HOLDS[1]]], 1.2, 2.6);
      sound('yip');
    }
  }

  return {
    get steps() {
      return done ? 1 : 0;
    },
    get done() {
      return done;
    },
    start() {
      theatre.box(2.3, 0.8, 3.6, 2.2, [3, 0.85, 3.1, 2.4]);
      goud.do('laugh');
    },
    touch(px, py, first) {
      if (done || broke >= 0) return false;
      if (first) {
        grip = { px, moved: false };
        return true;
      }
      if (!grip) return false;
      const along = px - grip.px;
      if (Math.abs(along) > 6) grip.moved = true;
      want = clamp(along / 70, -1, 1) * most();
      const to = Math.sign(want);
      if (to && to !== side && Math.abs(want) > most() * 0.7) swung(to);
      return true;
    },
    lift() {
      const tap = grip && !grip.moved;
      grip = null;
      // A tap is one swing; a finger that lets go leaves the chair to settle.
      if (tap) this.step();
      else want = 0;
    },
    step() {
      if (broke >= 0 || push > 0) return;
      push = 0.45;
      want = (side <= 0 ? 1 : -1) * most();
    },
    byItself() {
      this.step();
    },
    help() {
      speed += 0.8;
      sound('creak');
    },
    coach() {
      if (done || broke >= 0 || grip) return null;
      // The hand shows the way the chair has not just been: to and fro.
      const way = side > 0 ? -1 : 1;
      const to = theatre.onScreen(X + 0.6 * way, 0.55, Z);
      return { kind: 'drag', at: [ring(theatre, [X - 0.45 * way, 0.55, Z], 0.4)], to: { x: to.x, y: to.y } };
    },
    update(dt) {
      time += dt;
      if (push > 0) {
        push -= dt;
        if (Math.abs(lean) > most() * 0.6 && Math.sign(lean) !== side && broke < 0) swung(Math.sign(lean));
        if (push <= 0 && !grip) want = 0;
      }
      // Only once Pip has had it by his tail long enough to be seen, does it give way after all.
      if (broke < 0 && swings >= 4 && !go.pip.going) caught += dt;
      if (broke < 0 && swings >= SWINGS && caught > 1.3) crack();
      if (broke < 0) {
        speed += ((want - lean) * 55 - speed * 6) * dt;
        lean += speed * dt;
        const a = lean * (theatre.calm ? 0.5 : 1);
        // It tips over the edge of the side it leans to.
        const edge = a > 0 ? -half : half;
        const off = [edge - edge * Math.cos(a), -edge * Math.sin(a)];
        chair.position.set(X + off[0], off[1], Z);
        chair.rotation.z = a;
        if (swings >= 4 && !go.pip.going) {
          // The chair pulls him along by the tail, and he looks round at it.
          go.pip.me.x = HOLDS[0] + lean * 0.7;
          // His head low, so that her face stays free.
          pip.look([X, 0.05, Z + 0.6]);
        }
        goud.group.position.x = X + off[0] - SEAT.b3 * Math.sin(a);
        goud.group.rotation.z = a;
      } else {
        broke += dt;
        // One leg rocks on for a while.
        const rocking = theatre.calm ? 0 : Math.max(0, 1 - broke / 3);
        chair.userData.legs[3].rotation.z = -1.5 + Math.sin(broke * 11) * rocking * 0.4;
        if (broke > 1.3 && !done) {
          done = true;
          goud.look([X - 0.3, 0.1, Z + 0.6]);
        }
      }
      if (rolled >= 0) {
        rolled = Math.min(1, rolled + dt * 0.8);
        const hop = Math.abs(Math.sin(rolled * 9)) * (1 - rolled) * 0.3;
        things.screw.position.set(X - 0.25 - rolled * 0.95, 0.03 + (1 - rolled) * 0.3 + hop, Z + 0.3 + rolled * 0.55);
        things.screw.rotation.y = rolled * 1.4;
        things.screw.rotation.x = rolled * 14;
      }
      if (twist >= 0 && broke < 0) {
        twist = Math.min(1, twist + dt);
        const leg = chair.userData.legs[1];
        leg.rotation.y = twist * Math.PI * 3;
        leg.rotation.z = twist * 0.3 + (theatre.calm ? 0 : Math.sin(time * 12) * 0.04);
      }
    },
    stop() {
      things.screw.visible = false;
    },
  };
}
