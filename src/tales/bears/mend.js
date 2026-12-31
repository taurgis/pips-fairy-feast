/**
 * @file Mend the chair: lift the hammer and let it fall, three times. The higher it was, the harder it comes
 * down. The first nail goes crooked, the second hops, at the third the dust falls from the ceiling and the
 * chair stands, a little lopsided.
 */

import { clamp, ring } from './kit.js';
import { MEND } from './sheets-late.js';
import { SEAT } from './things.js';

const [X, Z] = MEND;
/** Where the nail stands, and how far it goes in with every blow. */
const NAIL = Object.freeze([X + 0.13, SEAT.b3 + 0.02, Z + 0.14]);
const SINKS = 0.11;
/** Larger than in the pocket: a child has to see the head come down on the nail. */
const BIG = Object.freeze({ hammer: 1.35, nail: 1.75 });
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

  const height = () => NAIL[1] + 0.23 * BIG.nail - blows * SINKS;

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
    fx.stars([NAIL[0], height() + 0.05, NAIL[2]], 3 + Math.round(power * 6));
    nail.position.y = NAIL[1] - blows * SINKS;
    if (blows === 1) nail.rotation.z = 0.4;
    if (blows === 2) {
      nail.rotation.z = -0.08;
      goud.hop(0.04);
      pip.hop(0.14);
      sound('boing');
    }
    if (blows === 3) {
      nail.rotation.z = 0;
      // Dust from the ceiling, and it stands: a little lopsided.
      for (const dx of [-0.8, 0.1, 0.9]) fx.dust(X + dx, Z, 0.9, 2.6);
      sound('yay');
    }
  }

  return {
    get steps() {
      return blows;
    },
    get done() {
      return done;
    },
    start() {
      theatre.box(X + 0.1, 0.85, 3.4, 2.1, [X + 0.05, 0.85, 3, 2.4]);
      chair.position.set(X, 0, Z);
      chair.rotation.z = 0.13;
      cast.carries(['hanky']);
      hammer.visible = true;
      nail.visible = true;
      nail.position.set(NAIL[0], NAIL[1], NAIL[2]);
      nail.scale.setScalar(BIG.nail);
      hammer.scale.setScalar(BIG.hammer);
      // She holds the leg, with her eyes shut.
      goud.want = { upRx: 1.1, elR: 0.5, pitch: 0.2 };
      goud.asleep = true;
      pip.look([NAIL[0], NAIL[1], NAIL[2]]);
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
      const to = theatre.onScreen(NAIL[0] + HANDLE, height() + 0.75, NAIL[2]);
      return { kind: 'drag', at: [ring(theatre, [NAIL[0] + 0.1, height() + 0.15, NAIL[2]], 0.35)], to: { x: to.x, y: to.y } };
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
      // The grip is to the right of the nail, so that the head comes down on it.
      hammer.position.set(NAIL[0] + HANDLE, height() + HEAD, NAIL[2]);
      hammer.rotation.z = angle;
      const straight = blows >= 3 ? 0.028 : 0.13 - blows * 0.03;
      chair.rotation.z = straight + (theatre.calm ? 0 : Math.sin(shake * 45) * shake * 0.09);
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
