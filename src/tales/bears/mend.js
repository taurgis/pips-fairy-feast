/**
 * @file Mend the chair: lift the hammer and let it fall, three times. The higher it was, the harder it comes
 * down. The first nail goes crooked, the second hops, at the third the dust falls from the ceiling and the
 * chair stands, a little lopsided.
 */

import { Vector3 } from 'three';
import { clamp, ring } from './kit.js';
import { SEAT } from './things.js';

/** Where the chair stands when it is mended, and where Goldilocks holds its leg. */
export const MEND = Object.freeze([0.9, 0.35]);
const [X, Z] = MEND;
/** Where the nail stands on the seat: over the loose front leg at her side, so that it goes into wood. */
const NAIL = Object.freeze([-0.24, 0.012, 0.2]);
/** How far it goes in with every blow; at the third only its head is left. */
const SINKS = 0.058;
/** The nail is thinner than the leg it goes into; its head is this high above its foot. */
const THIN = 0.9;
const TOP = 0.235;
/** The grip of the hammer up to the middle of its head. */
const REACH = 0.55;
/** How far back Pip holds it, and how much further the child can take it; any more is over his face. */
const SWING = 0.75;
const MORE = 0.45;

/** The loose leg: off on the floor, held against its corner by her, and in: x, y, z, then turned. */
const LEG = Object.freeze({
  floor: [-0.44, 0.09, 0.42, 1.5, 0.5],
  held: [-0.3, SEAT.b3, 0.23, -0.34, 0],
  in: [-0.245, SEAT.b3, 0.2016, 0, 0],
});

/**
 * How the chair stands.
 * @param {any} chair @param {{ tilt: number, back: number, leg: number[] }} how `tilt` 1: down at the corner
 * without a leg; `back` 1: its back hangs loose.
 */
function lean(chair, { tilt, back, leg }) {
  const { legs } = chair.userData;
  legs[0].position.set(leg[0], leg[1], leg[2]);
  legs[0].rotation.set(0, leg[4], leg[3]);
  chair.userData.back.rotation.set(-0.16 * back, 0, 0.4 * back);
  chair.rotation.x = 0.07 * tilt;
  chair.rotation.z = 0.028 + 0.11 * tilt;
  chair.position.set(X, 0.045 * tilt, Z);
}

/**
 * The small chair as it is when they come to mend it: a leg off and its back loose, the nail ready on the seat.
 * @param {any} things
 */
export function unmended(things) {
  const chair = things.chairs.b3;
  lean(chair, { tilt: 1, back: 1, leg: LEG.floor });
  const { nail } = things;
  chair.userData.seat.add(nail);
  nail.position.set(...NAIL);
  nail.rotation.set(0, 0, 0);
  nail.scale.setScalar(THIN);
  nail.visible = true;
}

const HAND = new Vector3();
const PAW = new Vector3();
const HEAD = new Vector3();

/** Where the head of the nail is now. @param {any} nail */
function top(nail) {
  nail.updateWorldMatrix(true, false);
  return nail.localToWorld(HEAD.set(0, TOP, 0)).toArray();
}

/**
 * Keeps the hammer in Pip's paw, which he holds out before him: swung all the way it lands on the nail.
 * @param {any} pip @param {any} things
 */
export function inPaw(pip, things) {
  const { hammer, nail } = things;
  if (pip.pose !== 'point') pip.setPose('point');
  pip.group.updateWorldMatrix(true, true);
  pip.bones.handL.getWorldPosition(HAND);
  pip.bones.pawL.getWorldPosition(PAW);
  hammer.position.addVectors(HAND, PAW).multiplyScalar(0.5);
  const at = top(nail);
  const dx = at[0] - hammer.position.x;
  const dy = at[1] + 0.08 - hammer.position.y;
  hammer.scale.setScalar(clamp(Math.hypot(dx, dy) / REACH, 1, 1.3));
  hammer.rotation.set(0, 0, Math.atan2(-dx, dy) - hammer.userData.swing);
}

/**
 * He takes the hammer from his belt and holds it ready over the nail.
 * @param {ReturnType<typeof import('./cast.js').createCast>} cast
 */
export function takeHammer(cast) {
  const { hammer, nail } = cast.things;
  cast.carries([]);
  hammer.visible = true;
  hammer.userData.held = true;
  hammer.userData.swing = SWING;
  cast.actors.pip.look(top(nail));
  inPaw(cast.actors.pip, cast.things);
}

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
  /** The chair on its way from loose to mended. */
  const now = { tilt: 1, back: 1, leg: [...LEG.floor] };
  const head = () => top(nail);

  function stand(dt) {
    const k = theatre.calm ? 1 : Math.min(1, dt * 14);
    const tilt = [1, 0.55, 0.3, 0][blows];
    const leg = blows ? LEG.in : LEG.held;
    now.tilt += (tilt - now.tilt) * k;
    now.back += ((blows < 2 ? 1 : 0) - now.back) * k;
    now.leg = now.leg.map((v, i) => v + (leg[i] - v) * k);
    lean(chair, now);
    if (!theatre.calm) chair.rotation.z += Math.sin(shake * 45) * shake * 0.09;
    nail.position.y = NAIL[1] - blows * SINKS;
    // Crooked after the first blow.
    nail.rotation.z = blows === 1 ? 0.42 : 0;
  }

  function strike(power) {
    if (done || fall || blows >= 3) return;
    fall = { t: 0, from: SWING + lift * MORE, power: Math.max(0.25, power) };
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
      takeHammer(cast);
      stand(0);
      // She holds the leg, with her eyes shut.
      goud.want = { upRx: 1.1, elR: 0.5, pitch: 0.2 };
      goud.asleep = true;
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
      const { x, y, z } = hammer.position;
      const at = head();
      const to = theatre.onScreen(x - 0.1, y + 0.75, z);
      return { kind: 'drag', at: [ring(theatre, [at[0] + 0.1, at[1] + 0.15, at[2]], 0.35)], to: { x: to.x, y: to.y } };
    },
    update(dt) {
      time += dt;
      shake = Math.max(0, shake - dt);
      let swing = SWING + lift * MORE;
      if (fall) {
        fall.t += dt * (3 + fall.power * 4);
        const k = Math.min(1, fall.t);
        swing = fall.from * (1 - k * k);
        if (k >= 1 && !fall.landed) {
          fall.landed = true;
          hit();
        }
        if (fall.t > 2.2) fall = null;
        else if (fall.landed) swing = clamp((fall.t - 1) * 0.9, 0, SWING);
      } else if (!grip && !theatre.calm) swing += Math.sin(time * 2.6) * 0.06;
      stand(dt);
      hammer.userData.swing = swing;
      if (blows >= 3 && !done) {
        after += dt;
        if (after > 0.9) {
          done = true;
          goud.asleep = false;
          goud.want = { upLz: 0.3, upRz: 0.3 };
          hammer.visible = false;
          hammer.userData.held = false;
          pip.setPose(null);
          cast.carries(['hammer']);
        }
      }
    },
    stop() {
      hammer.visible = false;
      hammer.userData.held = false;
      hammer.scale.setScalar(1);
    },
  };
}
