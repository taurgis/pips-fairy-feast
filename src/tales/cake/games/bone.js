/**
 * @file The little bone: push it through the bars. Hansel holds it by one end all the time. Her fingers
 * already feel about in the air; she feels it with her nose close, measures it with a ruler, tastes it and
 * knocks on it, while Hansel laughs behind it.
 */

import { Vector3 } from 'three';
import { PEN } from '../sheets-house.js';
import { clamp, spot, TAP, timers, shows } from '../../../render/stage/kit.js';

/** Where the bone is at first, just inside the bars, and where her fingers find it. */
const FROM = Object.freeze([PEN.x + 0.5, 1.05, -0.3]);
const TO = Object.freeze([-2.45, 1.12, 0.2]);
export const SIZE = 1.5;
/** Half its length, less the little that his fist is round. */
const HALF = 0.28;
const ALONG = new Vector3(1, 0, 0);
const palm = new Vector3();
const way = new Vector3();

/** His left arm as far out as the bone has come: 0 drawn in, 1 stretched. */
export const holds = (k) => ({ upLx: 0.55 + k * 0.85, elL: 1.5 - k * 1.3 });

/**
 * The bone with one end in his hand and the other towards her.
 * @param {any} who Hansel @param {import('three').Object3D} bone
 */
export function inHand(who, bone) {
  who.group.updateMatrixWorld(true);
  who.hand.getWorldPosition(palm);
  way.set(TO[0], TO[1], TO[2]).sub(palm).normalize();
  bone.position.copy(palm).addScaledVector(way, HALF);
  bone.quaternion.setFromUnitVectors(ALONG, way);
}

/** @param {import('../set.js').Stage} stage */
export function boneAct({ theatre, cast, sound }) {
  const { hans, gretel, witch, pip } = cast.actors;
  const { items, fx } = cast;
  const clock = timers();
  const { bone, ruler } = items;
  let k = 0;
  let shown = 0;
  let pushed = false;
  let finger = null;
  let after = -1;
  let time = 0;
  let taps = 0;

  const at = (v) => [FROM[0] + (TO[0] - FROM[0]) * v, FROM[1] + (TO[1] - FROM[1]) * v, FROM[2] + (TO[2] - FROM[2]) * v];
  /** Where the bone is on the screen, for the finger. */
  const where = () => bone.position.toArray();
  const knock = () => {
    sound('knock');
    fx.spark(at(1), 3);
  };

  /** She has it: what she does with it. */
  function feels() {
    if (pushed) return;
    pushed = true;
    after = 0;
    k = 1;
    finger = null;
    sound('click');
    witch.want = { pitch: 0.3, upRx: 1.35, elR: 0.5, upLx: 1.1, elL: 0.9, headP: 0.05 };
    pip.setPose(null);
    clock.later(0.5, () => {
      ruler.visible = true;
      ruler.position.set(TO[0] - 0.34, TO[1] - 0.16, TO[2] + 0.12);
      ruler.scale.setScalar(1.2);
      sound('scrape');
      witch.do('nod');
      cast.hold('gretel', items.crust, [0, -0.02, 0.08]);
    });
    clock.later(1.5, () => {
      ruler.visible = false;
      witch.do('eat');
      sound('munch');
    });
    clock.later(2.4, () => {
      witch.do('point');
      knock();
      clock.later(0.28, knock);
      hans.do('laugh');
      sound('giggle');
      gretel.do('hush');
    });
  }

  return {
    get steps() {
      return pushed ? 1 : 0;
    },
    get done() {
      return after >= 3.4;
    },
    start() {
      theatre.box(-2.35, 1.2, 3.7, 2.7, [-2.4, 1.25, 3, 3.6]);
      hans.look(at(1));
      pip.look(at(0));
    },
    /** @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (pushed) return false;
      if (down) {
        const hit = theatre.nearest([{ what: 'bone', at: where(), r: 1.1, run() {} }], px, py);
        if (!hit) return false;
        const a = theatre.onScreen(...at(0));
        const b = theatre.onScreen(...at(1));
        finger = { x: px, y: py, dx: b.x - a.x, dy: b.y - a.y, from: k, moved: false };
        sound('creak');
        return true;
      }
      if (!finger) return false;
      const mx = px - finger.x;
      const my = py - finger.y;
      if (Math.hypot(mx, my) > TAP) finger.moved = true;
      // Only the way towards her counts.
      const long = finger.dx ** 2 + finger.dy ** 2;
      k = clamp(finger.from + (mx * finger.dx + my * finger.dy) / Math.max(1, long));
      if (k >= 0.98) feels();
      return true;
    },
    lift() {
      if (!finger) return;
      const tap = !finger.moved;
      finger = null;
      if (tap) {
        taps += 1;
        sound('click');
        k = clamp(k + 0.55);
        if (taps >= 2 || k >= 0.98) feels();
      }
    },
    step() {
      k = clamp(k + 0.55);
      if (k >= 0.98) feels();
      else sound('click');
    },
    byItself() {
      feels();
    },
    coach() {
      if (pushed || finger) return null;
      const from = spot(theatre, where(), 0.4);
      const to = theatre.onScreen(...at(1));
      return { kind: 'drag', at: [from], to: { x: to.x, y: to.y } };
    },
    help() {
      shows(pip, where(), sound);
      shown = 0.8;
    },
    update(dt) {
      time += dt;
      shown = Math.max(0, shown - dt);
      clock.update(dt);
      if (after >= 0) after += dt;
      if (ruler.visible) ruler.rotation.z = Math.sin(time * 6) * 0.06;
      if (pushed) {
        hans.want = holds(1);
        return;
      }
      // Her fingers feel about in the air, and the bone nudges towards them.
      const feel = theatre.calm ? 0 : Math.sin(time * 5);
      witch.want = { pitch: 0.3, upRx: 1.3 + feel * 0.22, elR: 0.7 - feel * 0.25, upLx: 0.5 };
      const asks = finger || theatre.calm ? 0 : Math.max(0, Math.sin(time * 3.4)) * 0.09 + shown * 0.2;
      hans.want = holds(clamp(k + asks));
    },
    stop() {
      clock.clear();
      finger = null;
      witch.want = {};
    },
  };
}
