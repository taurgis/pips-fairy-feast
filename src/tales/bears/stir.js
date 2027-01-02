/**
 * @file Stir the porridge: round and round. It bubbles and thickens, and the spoon gets slow and heavy,
 * until it stands upright by itself and the whole pot turns along. Then everybody has a bowl and eats, and
 * the last blob is for Pip, on his nose.
 */

import { Euler, Quaternion, Vector3 } from 'three';
import { clamp, onHead, ring } from './kit.js';

export const POT = Object.freeze([-0.2, 0, 0.75]);
const RIM = 0.5;
const WIDE = 0.27;
/** So far round in all, three times and a bit. */
const ENOUGH = Math.PI * 6;
const WHO = /** @type {const} */ (['b1', 'b2', 'b3']);
/** Who holds a bowl to their mouth, and where that is, in the measures of their head. */
const EATERS = Object.freeze({
  b1: [0, 0.07, 0.36],
  b2: [0, 0.07, 0.36],
  b3: [0, 0.07, 0.36],
  goud: [0.02, 0.06, 0.52],
});
/** How they hold it, and how pleased they look. */
const HOLDS = Object.freeze({ upLx: 1.15, upRx: 1.15, elL: 1.25, elR: 1.25, mouth: 0.45, glee: 1 });
/** Pip cannot hold one: his stands on the floor before him. */
const PIPS = Object.freeze([1.72, 0, 1.08]);
/** On the tip of Pip's nose, in the measures of his head. */
const NOSE = Object.freeze([0, -0.03, 0.48]);
const TURN = new Quaternion();
const TIP = new Euler(0, 0, 0, 'YXZ');

/** @param {import('./set.js').Stage} stage */
export function stirAct({ theatre, cast, sound }) {
  const { actors, things, fx } = cast;
  const { pip } = actors;
  const { pot, ladle, blob } = things;
  let finger = null;
  /** Where the finger came down, as long as it has not gone round: a tap. @type {{ x: number, y: number }|null} */
  let tapped = null;
  /** Where the spoon is, where it is asked to go, and how far round it has been. */
  let angle = 0.8;
  let want = 0.8;
  let round = 0;
  let bubble = 0;
  let after = -1;
  let done = false;
  let time = 0;
  const snout = new Vector3();
  const lip = new Vector3();
  const { cups } = things;
  const bowlOf = (who) => (who === 'goud' ? cups.goud : things.bowls[who]);
  let laughed = false;
  let licked = false;
  let slurp = 0;

  const thick = () => clamp(round / ENOUGH);
  const where = (a, r = WIDE) => [POT[0] + Math.cos(a) * r, RIM, POT[2] + Math.sin(a) * r * 0.6];

  /** The finger's way round the pot, as it is seen. */
  function turnTo(px, py) {
    const c = theatre.onScreen(POT[0], RIM, POT[2]);
    const a = Math.atan2((py - c.y) * 1.8, px - c.x);
    if (finger !== null) {
      let by = a - finger;
      if (by > Math.PI) by -= Math.PI * 2;
      if (by < -Math.PI) by += Math.PI * 2;
      want += by;
    }
    finger = a;
  }

  /** Where a bowl is held: under their chin, its top tipped to their mouth by `sip`, 0 to 1. */
  function held(who, sip) {
    const actor = actors[who];
    const b = bowlOf(who);
    const yaw = actor.group.rotation.y;
    const size = actor.group.scale.x;
    const mouth = onHead(actor, EATERS[who]);
    const out = b.userData.r * 0.8;
    return {
      x: mouth[0] + Math.sin(yaw) * out,
      y: mouth[1] - b.userData.high - (0.14 - sip * 0.09) * size,
      z: mouth[2] + Math.cos(yaw) * out,
    };
  }

  const filled = () => [...Object.keys(EATERS).map(bowlOf), cups.pip];

  function serve() {
    after = 0;
    sound('clink');
    filled().forEach((b, i) => {
      const who = Object.keys(EATERS)[i];
      b.visible = true;
      b.userData.left(1);
      b.rotation.set(0, 0, 0);
      b.position.set(POT[0], RIM, POT[2]);
      const to = who ? held(who, 0) : { x: PIPS[0], y: PIPS[1], z: PIPS[2] };
      cast.arc(b.position, to, 0.6 + i * 0.15, 0.7);
    });
  }

  /** Everybody eats: the bowls go with their paws, and up to their mouths. */
  function eat(dt) {
    Object.keys(EATERS).forEach((who, i) => {
      // Still on its way, or put away again: the meal is over.
      const b = bowlOf(who);
      if (after < 0.62 + i * 0.15 || !b.visible || b.userData.down) return;
      const actor = actors[who];
      actor.want = who === 'goud' ? { upLx: 1, upRx: 1, elL: 1.4, elR: 1.4, mouth: 0.5 } : HOLDS;
      const sip = theatre.calm ? 0.6 : 0.5 - 0.5 * Math.cos(time * 4 + i * 1.7);
      const to = held(who, sip);
      const k = Math.min(1, dt * 14);
      b.position.set(b.position.x + (to.x - b.position.x) * k, b.position.y + (to.y - b.position.y) * k, b.position.z + (to.z - b.position.z) * k);
      b.quaternion.setFromEuler(TIP.set(-0.55 * sip, actor.group.rotation.y, 0));
      b.userData.left(Math.max(0.3, 1 - (after - 1) * 0.12));
    });
    // Pip puts his nose to his.
    if (after > 1.4 && cups.pip.visible) {
      pip.look([PIPS[0], 0.05, PIPS[2]]);
      slurp -= dt;
      if (slurp <= 0) {
        slurp = 1.1;
        pip.say(0.5);
      }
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
      theatre.box(0.1, 1.05, 5.4, 2.7, [0.1, 1.05, 5.5, 2.9]);
      for (const b of filled()) b.visible = false;
    },
    touch(px, py, first) {
      if (done || after >= 0) return false;
      if (first) {
        finger = null;
        tapped = { x: px, y: py };
      } else if (tapped && Math.hypot(px - tapped.x, py - tapped.y) > 8) tapped = null;
      turnTo(px, py);
      return true;
    },
    lift() {
      finger = null;
      // A tap pushes the spoon on a quarter of the way round: stirring needs no finger that goes round.
      if (!done && tapped) want += Math.PI / 2;
      tapped = null;
    },
    step() {
      want += Math.PI;
    },
    byItself() {
      this.step();
    },
    help() {
      want += 1;
      sound('blub');
    },
    coach() {
      if (done || after >= 0 || finger !== null) return null;
      const round_ = Array.from({ length: 13 }, (_, i) => {
        const on = theatre.onScreen(...where(angle + (i / 12) * Math.PI * 2, 0.55));
        return { x: on.x, y: on.y };
      });
      return { kind: 'drag', at: [ring(theatre, where(angle, 0.55), 0.35)], via: round_[3], to: round_[6], path: round_ };
    },
    update(dt) {
      time += dt;
      const heavy = thick();
      if (after < 0) {
        // It follows the finger, slower the thicker it gets, and turns a little by itself.
        const most = (7 - heavy * 4) * dt;
        const by = clamp(want - angle, -most, most);
        angle += by + (finger === null ? dt * 0.25 * (1 - heavy) : 0);
        want = finger === null && Math.abs(want - angle) < 0.3 ? angle : want;
        round += Math.abs(by);
        bubble -= Math.abs(by);
        if (bubble <= 0) {
          bubble = 1.6 + heavy;
          sound('blub');
          fx.steam(where(angle + Math.PI, 0.2), 0.9);
        }
        if (heavy >= 1) serve();
      } else {
        after += dt;
        if (!theatre.calm) angle += dt * 0.7;
        eat(dt);
        if (after > 1.8 && !blob.visible && !licked) {
          blob.visible = true;
          sound('puff');
        }
        if (after > 2.7 && !laughed) {
          laughed = true;
          sound('giggle');
          for (const who of Object.keys(EATERS)) actors[who].do('laugh');
        }
        if (after > 3.5 && !licked) {
          licked = true;
          pip.say(0.6);
          pip.poke(1);
          sound('yip');
        }
        if (after > 4.6) done = true;
      }
      const up = after >= 0 ? clamp(after / 0.5) : 0;
      const p = where(angle, WIDE * (1 - up));
      ladle.position.set(p[0], p[1], p[2]);
      // It leans the way it goes, and at the end it stands by itself.
      ladle.rotation.z = -Math.cos(angle) * 0.34 * (1 - up);
      ladle.rotation.x = Math.sin(angle) * 0.2 * (1 - up);
      pot.userData.swirl.rotation.y = -angle;
      pot.userData.porridge.scale.y = 1 + heavy * 1.6;
      pot.rotation.y = up ? -angle * 0.3 : 0;
      if (blob.visible) {
        // Flies out of the pot on to the tip of Pip's nose, and from there he licks it off.
        const k = clamp((after - 1.8) / 0.7);
        const lick = clamp((after - 3.6) / 0.4);
        pip.group.updateWorldMatrix(true, true);
        const nose = pip.bones.head.localToWorld(snout.set(...NOSE));
        blob.position.set(POT[0] + (nose.x - POT[0]) * k, RIM + (nose.y - RIM) * k + Math.sin(Math.PI * k) * 0.8, POT[2] + (nose.z - POT[2]) * k);
        if (lick > 0) blob.position.lerp(pip.bones.head.localToWorld(lip.set(NOSE[0], NOSE[1] - 0.09, NOSE[2] - 0.08)), lick);
        const size = 1 - lick;
        blob.scale.set(size, (k >= 1 ? 0.7 + (theatre.calm ? 0 : Math.sin(time * 9) * 0.06) : 1) * size, size);
        if (lick >= 1) blob.visible = false;
      }
    },
    stop() {
      blob.visible = false;
      for (const who of Object.keys(EATERS)) actors[who].want = {};
      pot.rotation.y = 0;
      pot.userData.porridge.scale.y = 1;
    },
  };
}
