/**
 * @file Past the houses: the finger drives the coach along, there and back. Where it has passed a light goes
 * on and somebody comes out to look, and wonders who that is.
 */

import { getLocale } from '../../../i18n/index.js';
import { clamp, shows, spot, timers } from '../../../render/stage/kit.js';
import { CASTLE_AT, FROM, HOUSE_AT, ROAD_Z, TO } from '../places/road.js';
import { place, team } from '../team.js';
import { finger } from './finger.js';

/** The horses can only go so fast. */
const FASTEST = 5.5;
/** Who looks out of each house: of a tale that was read, or if not, somebody else. */
const LOOKERS = Object.freeze({ red: ['gran', 'wolf'], pigs: ['pig1', 'baker'], bears: ['babybear', 'hatter'], cake: ['gretel', null], band: ['rooster', null] });
/** The question is not asked at every house, and in three heights. */
const ASKS = Object.freeze({ red: 'wie-hoog', bears: 'wie-laag', cake: 'wie-gewoon' });
const DOORSTEP = 0.15;

/** @param {import('../set.js').Stage} stage */
export function driveAct({ theatre, cast, places, sound, clip }) {
  const { pip, wolf } = cast.actors;
  const car = cast.coach;
  const road = places.road;
  const clock = timers();
  const hand = finger();
  let x = FROM;
  let want = FROM;
  let speed = 0;
  let after = -1;
  let passed = 0;

  function look(id) {
    road.light(id);
    passed += 1;
    sound('pop');
    const who = LOOKERS[id].find((name) => name && cast.actors[name]);
    const at = HOUSE_AT[id] + (id === 'band' ? -0.5 : 0.35);
    cast.spark([HOUSE_AT[id], 1.6, -0.6], 10);
    if (who) {
      const actor = cast.actors[who];
      cast.go[who].put(at, DOORSTEP - 0.6, 0.2);
      actor.look?.([x, 1, ROAD_Z]);
      clock.later(0.3, () => {
        actor.do?.('gasp');
        if (who === 'wolf') actor.setPose('oops');
      });
    }
    if (ASKS[id]) clock.later(0.6, () => clip(`voice/feast/${getLocale()}/los/${ASKS[id]}.mp3`));
    // The horses still squeak like mice.
    if (passed % 2 === 0) clock.later(0.9, () => sound('squeak'));
  }

  const handle = () => [x + 1, 0.9, ROAD_Z + 0.4];

  return {
    get steps() {
      return passed;
    },
    get done() {
      return after >= 2.2;
    },
    start() {
      theatre.slant(0.34);
      this.frame();
    },
    /** The camera goes along with the coach. */
    frame() {
      theatre.box(x + 1.9, 1.5, 7.4, 4.2, [x + 1.4, 1.4, 5.2, 5.4]);
    },
    touch(px, py, down) {
      if (after >= 0) return false;
      const at = theatre.atDepth(px, py, ROAD_Z)[0];
      if (down) {
        // The finger takes the coach where it is: it need not be touched.
        hand.down(px, py, { from: at, coach: x });
        return true;
      }
      const held = hand.held;
      if (!held || !hand.move(px, py)) return false;
      // The camera moves along, so each step of the finger counts from where it was.
      const step = at - theatre.atDepth(px - (px - held.x), py, ROAD_Z)[0];
      want = clamp(held.coach + step * 1.5, FROM, TO);
      return true;
    },
    lift() {
      const held = hand.up();
      if (held?.tap) this.step();
    },
    step() {
      want = clamp(want + 3, FROM, TO);
    },
    byItself() {
      this.step();
    },
    coach() {
      if (after >= 0 || hand.held || Math.abs(want - x) > 0.3) return null;
      const from = spot(theatre, handle(), 0.6);
      return { kind: 'drag', at: [from], to: { x: from.x + Math.max(120, from.r * 2.5), y: from.y } };
    },
    help() {
      shows(pip, handle(), sound);
      cast.spark(handle(), 8);
    },
    update(dt) {
      clock.update(dt);
      if (after >= 0) after += dt;
      const off = want - x;
      speed = clamp(off * 3, -FASTEST, FASTEST);
      if (Math.abs(off) < 0.01) speed = 0;
      x = clamp(x + speed * dt, FROM, TO);
      car.group.position.x = x;
      car.roll(x - FROM);
      for (let i = 0; i < 6; i += 1) {
        const [at, z] = place(i, x);
        const horse = cast.horses[i];
        horse.follow(() => [at, z, Math.abs(speed) + 0.4]);
        // Far behind after a quick pull: they are put back in harness.
        if (Math.abs(horse.at.x - at) > 0.35) team(cast, i, x);
        horse.face(Math.PI / 2);
      }
      // Well before it gets there, so that who looks out is seen before the coach is in front of the door.
      for (const [id, at] of Object.entries(HOUSE_AT)) if (!road.lit(id) && x + 3.4 >= at) look(id);
      if (after < 0 && x >= TO - 0.05) {
        after = 0;
        sound('tune5');
        cast.spark([CASTLE_AT, 3.4, -1], 20, 2.4);
        wolf.setPose(null);
      }
      this.frame();
    },
    stop() {
      clock.clear();
      hand.up();
    },
  };
}
