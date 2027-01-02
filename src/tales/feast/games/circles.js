/**
 * @file Circles round the pumpkin: sparks go along with the finger, and with every round it swells and grows
 * something: wheels, then windows and a door, then its lamps. A tap counts for a round too.
 */

import { shows, spot, timers } from '../../../render/stage/kit.js';
import { COACH_SIZE } from '../coach.js';
import { FROM, ROAD_Z } from '../places/road.js';
import { finger } from './finger.js';

const ROUNDS = 3;
const FULL = Math.PI * 2;
/** How large the pumpkin is before the first round. */
export const SMALL = COACH_SIZE * 0.62;
/** How large the pumpkin is at each round, from the ground to the top. */
const HIGH = [0.5, 0.75, 1, 1.2];

/** @param {import('../set.js').Stage} stage */
export function circlesAct({ theatre, cast, sound }) {
  const { pip, fairy, cinders } = cast.actors;
  const car = cast.coach;
  const clock = timers();
  const hand = finger();
  /** Rounds drawn, with their part; and how many of them the pumpkin has answered. */
  let turned = 0;
  let round = 0;
  let shown = 0;
  let t = 0;
  let after = -1;
  let hinted = 0;

  const middle = () => [FROM, HIGH[round] * 0.75, ROAD_Z];

  function next() {
    if (round >= ROUNDS) return;
    round += 1;
    sound(['pop', 'tune4', 'yay'][round - 1]);
    cast.spark(middle(), 16, 1.8);
    cast.cloud.at(FROM, ROAD_Z + 0.2, 6, 0.9 + round * 0.2, 0.2);
    // She lifts her feet to let the wheels pass.
    fairy.hop(0.22);
    // Both hands up, and a step back out of the way of what grows.
    cinders.do('gasp');
    const { me } = cast.go.cinders;
    cast.arc(me, { x: me.x - 0.14, y: me.y, z: me.z + 0.04 }, 0.45, 0.04);
    pip.look(middle());
    if (round === ROUNDS) {
      after = 0;
      clock.later(0.8, () => {
        cinders.do('big');
        fairy.do('big');
        pip.poke(1);
      });
    }
  }

  /** The circle the hand draws. */
  function ring() {
    const at = spot(theatre, middle(), 1.1);
    return Array.from({ length: 13 }, (_, i) => ({ x: at.x + Math.cos((i / 12) * FULL - FULL / 4) * at.r, y: at.y + Math.sin((i / 12) * FULL - FULL / 4) * at.r }));
  }

  return {
    get steps() {
      return round;
    },
    get done() {
      return after >= 2;
    },
    start() {
      theatre.box(FROM - 0.4, 1.1, 5.2, 3.2, [FROM - 0.5, 1.1, 3.6, 4.4]);
      fairy.look(middle());
      cinders.look(middle());
      // Nobody in it yet. Only here: this goes on after the game, and the page puts her in it later.
      car.seat(false);
    },
    touch(px, py, down) {
      if (round >= ROUNDS) return false;
      const on = spot(theatre, middle(), 1);
      const angle = Math.atan2(py - on.y, px - on.x);
      if (down) {
        hand.down(px, py, { angle });
        return true;
      }
      const held = hand.held;
      if (!held || !hand.move(px, py)) return false;
      let by = angle - held.angle;
      by -= Math.round(by / FULL) * FULL;
      held.angle = angle;
      // Only a turn that is a circle counts: too near the middle, a finger jumps from side to side.
      if (Math.hypot(px - on.x, py - on.y) > 14) turned = Math.min(ROUNDS, turned + Math.abs(by) / FULL);
      if (Math.floor(turned + 0.02) > round) next();
      const at = theatre.atDepth(px, py, ROAD_Z + 0.7);
      cast.fx.sparks.emit({ at, speed: [(Math.random() - 0.5) * 0.3, 0.25, 0], size: 1.1, long: 0.7 });
      return true;
    },
    lift() {
      const held = hand.up();
      if (held?.tap && round < ROUNDS) this.step();
    },
    step() {
      turned = round + 1;
      next();
    },
    byItself() {
      this.step();
    },
    coach() {
      if (round >= ROUNDS || hand.held) return null;
      const path = ring();
      return { kind: 'drag', at: [{ ...path[0], r: 36 }], path };
    },
    help() {
      shows(pip, middle(), sound);
      hinted = 1;
    },
    update(dt) {
      t += dt;
      clock.update(dt);
      if (after >= 0) after += dt;
      shown += (round - shown) * Math.min(1, dt * 3.5);
      car.grow(shown > ROUNDS - 0.01 ? ROUNDS : shown);
      // The pumpkin rocks on its stalk and asks, and swells along with the finger.
      const want = round < ROUNDS && !theatre.calm ? Math.sin(t * 5) * 0.06 : 0;
      car.group.rotation.z = want;
      car.group.scale.setScalar(SMALL + (Math.min(ROUNDS, turned) / ROUNDS) * (COACH_SIZE - SMALL));
      hinted = Math.max(0, hinted - dt);
      if (round < ROUNDS && (t % 0.5 < dt || hinted > 0.8)) {
        const a = t * 2.4;
        cast.fx.sparks.emit({ at: [FROM + Math.cos(a) * 0.9, HIGH[round] * 0.7 + Math.sin(a) * 0.7, ROAD_Z + 0.5], speed: [0, 0.1, 0], size: 0.9, long: 0.6 });
      }
    },
    stop() {
      clock.clear();
      hand.up();
    },
  };
}
