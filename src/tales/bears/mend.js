/**
 * @file Mend the chair: lift the hammer and let it fall, three times. The higher it was, the harder it comes
 * down. The first nail goes crooked, the second hops, at the third the dust falls from the ceiling and the
 * chair stands, a little lopsided.
 */

import { clamp, ring } from './kit.js';
import { SEAT } from './things.js';

/** Where the chair stands when it is mended, and where Goldilocks holds its leg. */
export const MEND = Object.freeze([0.9, 0.35]);
const [X, Z] = MEND;
/** Where the nail stands on the chair: at its corner over the front leg, so that it sinks into wood. */
const NAIL = Object.freeze([0.242, SEAT.b3 + 0.012, 0.2]);
/** How far it goes in with every blow; at the third only its head is left. */
const SINKS = 0.058;
/** The hammer is larger than in the pocket; the nail is thinner than the leg it goes into. */
const BIG = Object.freeze({ hammer: 1.3, nail: 0.9 });
const HANDLE = 0.55 * BIG.hammer;
const HEAD = 0.17 * BIG.hammer;
const REST = 0.45;

/** @param {import('./set.js').Stage} stage */
export function mendAct({ theatre, cast, sound }) {
  const { goud, pip } = cast.actors;
  const { things, fx } = cast;
  const { hammer, nail } = things;
  const chair = things.chairs.b3;
  let blows = 0;
  let lift = 0;
  let grip = null;
  /** The blow that falls: how far it has come and how hard. */
  let fall = null;
  let done = false;
  let after = 0;
  let shake = 0;
  let time = 0;

  /** A point `up` the nail, on the chair as it leans now. */
  const onChair = (up) => {
    const a = chair.rotation.z;
    const [x, y] = [NAIL[0], NAIL[1] - blows * SINKS + up];
    return [X + x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), Z + NAIL[2]];
  };
  const head = () => onChair(0.232 * BIG.nail);

  function stand() {
    const at = onChair(0);
    nail.position.set(at[0], at[1], at[2]);
  }

  function strike(power) {
    if (done || fall || blows >= 3) return;
    fall = { t: 0, from: REST - lift * 1.1, power: Math.max(0.25, power) };
    grip = null;
    lift = 0;
  }

  function hit() {
    blows += 1;
    const { power } = fall;
    sound(power > 0.6 ? 'thud' : 'plank');
    sound('tick');
    shake = 0.2 + power * 0.35;
    const at = head();
    fx.stars([at[0], at[1] + 0.05, at[2]], 3 + Math.round(power * 6));
    if (blows === 2) {
      goud.hop(0.04);
      pip.hop(0.14);
      sound('boing');
    }
    if (blows === 3) {
      // Dust from the ceiling, and it stands: a little lopsided.
      for (const dx of [-0.8, 0.1, 0.9]) fx.dust(X + dx, Z, 0.9, 2.6);
      sound('yay');
    }
  }

  return {
    quiet: true,
    get steps() {
      return blows;
    },
    get done() {
      return done;
    },
    start() {
      theatre.box(X + 0.15, 0.95, 3.8, 2.4, [X - 0.1, 1.05, 4.4, 3]);
      chair.position.set(X, 0, Z);
      chair.rotation.z = 0.13;
      cast.carries(['hanky']);
      hammer.visible = true;
      nail.visible = true;
      stand();
      nail.scale.setScalar(BIG.nail);
      hammer.scale.setScalar(BIG.hammer);
      // She holds the leg, with her eyes shut.
      goud.want = { upRx: 1.1, elR: 0.5, pitch: 0.2 };
      goud.asleep = true;
      pip.look(head());
    },
    touch(px, py, first) {
      if (done || fall) return false;
      if (first) {
        grip = { py };
        return true;
      }
      if (!grip) return false;
      lift = clamp((grip.py - py) / 110);
      return true;
    },
    lift() {
      if (grip) strike(lift);
    },
    step: () => strike(0.6),
    byItself: () => strike(0.6),
    help() {
      shake = 0.2;
      sound('soft');
    },
    coach() {
      if (done || fall || grip || blows >= 3) return null;
      const at = head();
      const to = theatre.onScreen(at[0] + HANDLE, at[1] + 0.75, at[2]);
      return { kind: 'drag', at: [ring(theatre, [at[0] + 0.1, at[1] + 0.15, at[2]], 0.35)], to: { x: to.x, y: to.y } };
    },
    update(dt) {
      time += dt;
      shake = Math.max(0, shake - dt);
      let angle = REST - lift * 1.1;
      if (fall) {
        fall.t += dt * (3 + fall.power * 4);
        const k = Math.min(1, fall.t);
        angle = fall.from + (Math.PI / 2 - fall.from) * k * k;
        if (k >= 1 && !fall.landed) {
          fall.landed = true;
          hit();
        }
        if (fall.t > 2.2) fall = null;
        else if (fall.landed) angle = Math.PI / 2 - Math.max(0, fall.t - 1) * 0.9;
      } else if (!grip && !theatre.calm) angle += Math.sin(time * 2.6) * 0.06;
      const straight = blows >= 3 ? 0.028 : 0.13 - blows * 0.03;
      chair.rotation.z = straight + (theatre.calm ? 0 : Math.sin(shake * 45) * shake * 0.09);
      // The nail goes with the chair. The grip is to the right of it, so that the head comes down on it.
      stand();
      // Crooked after the first blow.
      nail.rotation.z = chair.rotation.z + (blows === 1 ? 0.42 : 0);
      const at = head();
      hammer.position.set(at[0] + HANDLE, at[1] + HEAD, at[2]);
      hammer.rotation.z = angle;
      if (blows >= 3 && !done) {
        after += dt;
        if (after > 0.9) {
          done = true;
          goud.asleep = false;
          goud.want = { upLz: 0.3, upRz: 0.3 };
          hammer.visible = false;
          cast.carries(['hanky', 'hammer']);
        }
      }
    },
    stop() {
      hammer.visible = false;
      hammer.scale.setScalar(1);
      nail.visible = false;
    },
  };
}
