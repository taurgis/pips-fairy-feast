/**
 * @file Round and round! A finger draws the merry-go-round along: it follows with its weight and runs on, the
 * barrel organ plays as fast as it turns, either way, and at full speed the pigs hang flat behind their paws.
 * When it has had enough turns it runs out by itself, and they climb off and do not walk straight.
 */

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const TAU = Math.PI * 2;
/** The fastest it goes, and the fastest for who likes it calm. */
const MOST = 4.2;
const CALM = 2;
/** So far round, all in all, and the ride is over. */
const ENOUGH = TAU * 5;
/** A note of the organ for so much turning. */
const BEAT = 1.1;
/** Where each pig comes to stand, after the ride. */
const DOWN = Object.freeze({ p1: [0.1, 1.15], p2: [2.0, -0.1], p3: [-1.5, -0.1] });
const WHO = /** @type {const} */ (['p1', 'p2', 'p3']);

/**
 * How a pig sits in its seat, and what the speed does to it.
 * @param {number} out how far the seats are out @param {number} flat 0 to 1
 */
export function riding(out, flat) {
  const fast = clamp(out / 0.8, 0, 1);
  return {
    upLx: -1.45 - flat * 1.1,
    upRx: -1.45 - flat * 1.1,
    upLz: 0.3,
    upRz: 0.3,
    elL: 0.3 - flat * 0.25,
    elR: 0.3 - flat * 0.25,
    earL: fast * 1.1,
    earR: fast * 1.1,
    curl: 1 - fast * 0.8,
    glee: flat > 0.6 ? 1 : 0,
    mouth: fast * 0.8,
  };
}

/** @param {import('./set.js').Stage} stage */
export function rideAct({ theatre, cast, places, sound }) {
  const { fair } = places;
  const { go } = cast;
  const [px, pz] = fair.pole;
  /** 'ride', 'stopping', 'settling' or 'off'. */
  let phase = 'ride';
  let phi = 0;
  let speed = 0;
  let out = 0;
  let flat = 0;
  let turned = 0;
  let beat = 0;
  let note = 0;
  let time = 0;
  let finger = null;
  /** How far the finger has drawn it since the last step of time. */
  let drawn = 0;
  /** How long the finger has not moved. */
  let rest = 0;
  let off = 0;
  let said = false;
  let soon = [];
  const later = (wait, run) => soon.push({ wait, run });

  const push = (by) => {
    if (phase !== 'ride') return;
    const most = theatre.calm ? CALM : MOST;
    speed = clamp(speed + by * (speed < 0 ? -1 : 1), -most, most);
    sound('boing');
  };

  /** The angle of a finger round the pole, as it lies on the meadow. */
  const around = (x, y) => {
    const c = theatre.onScreen(px, 1.2, pz);
    return { a: Math.atan2((y - c.y) * 2.2, x - c.x), near: clamp(Math.hypot(x - c.x, (y - c.y) * 2.2) / (c.unit * 0.9), 0, 1), unit: c.unit };
  };

  /**
   * As one pushes a heavy wheel: every stroke adds to what it has, a stroke the other way brakes it and turns
   * it round, and a finger that rests holds it.
   */
  function shove(dt) {
    const most = theatre.calm ? CALM : MOST;
    if (Math.abs(drawn) > 0.004) {
      rest = 0;
      const against = speed && Math.sign(drawn) !== Math.sign(speed);
      speed = clamp(speed + drawn * (against ? 3 : 2.2), -most, most);
    } else {
      rest += dt;
      if (rest > 0.25) speed *= Math.exp(-dt * 3);
    }
    drawn = 0;
  }

  function play(dt) {
    beat += Math.abs(speed) * dt;
    if (Math.abs(speed) < 0.35 || beat < BEAT) return;
    beat = 0;
    note += Math.sign(speed);
    sound(`tune${((note % 8) + 8) % 8}`);
  }

  /** Off their seats, down to the grass, and round in circles. */
  function climbOff() {
    phase = 'off';
    const riders = [...fair.riders];
    fair.leave(cast.scene);
    for (const [i, actor] of riders.entries()) {
      const who = WHO[i];
      const pig = cast.actors[who];
      const at = actor.group.position;
      const [x, z] = DOWN[who];
      go[who].put(at.x, at.z, Math.atan2(x - px, z - pz), at.y);
      pig.want = {};
      pig.spot.visible = true;
      cast.arc(go[who].me, { x, y: 0, z }, 0.5 + i * 0.1, 0.35);
      later(0.75 + i * 0.1, () => {
        pig.want = { headR: 0.35, lids: 0.6, mouth: 0.4 };
        // Dizzy: round in a little circle, and the first one straight into the post.
        const round = [[x + 0.3, z + 0.15], [x + 0.1, z + 0.4], [x - 0.3, z + 0.2], [x, z]];
        if (who === 'p1') go[who].go([[x - 0.5, z - 0.2], [px - 0.1, pz + 1.05]], Math.PI, 0.9);
        else go[who].go(round, i === 1 ? -0.5 : 0.5, 0.8);
      });
      later(2.2 + i * 0.2, () => {
        pig.want = {};
        if (who === 'p1') {
          sound('thud');
          pig.hop(0.1);
          later(0.5, () => {
            pig.do('nod');
            sound('oink');
          });
        } else pig.do('laugh');
      });
    }
  }

  return {
    // One when it goes round, so that the story says so, and two when they are off it.
    get steps() {
      if (phase === 'off' && off > 2.6) return 2;
      return said ? 1 : 0;
    },
    get done() {
      return phase === 'off' && off > 2.6;
    },
    start() {
      fair.drive(true);
      sound('oink');
    },
    /** @param {number} x @param {number} y @param {boolean} down */
    touch(x, y, down) {
      if (phase !== 'ride') return false;
      if (down) {
        finger = { ...around(x, y), x0: x, y0: y, x, y };
        rest = 0;
        sound('soft');
        return true;
      }
      if (!finger) return false;
      const now = around(x, y);
      const turn = ((now.a - finger.a + Math.PI * 3) % TAU) - Math.PI;
      // Round the pole the finger draws it by the angle; close to the pole, simply left and right.
      drawn += -turn * now.near + ((x - finger.x) / (now.unit * 1.5)) * (1 - now.near);
      Object.assign(finger, { a: now.a, x, y });
      return true;
    },
    lift() {
      if (!finger) return;
      const long = Math.hypot(finger.x - finger.x0, finger.y - finger.y0);
      // A tap is a little push; a stroke keeps at least a walking pace.
      if (long < 16) push(0.8);
      else if (Math.abs(speed) < 1.2) speed = 1.2 * (Math.sign(speed + drawn) || 1);
      finger = null;
    },
    step() {
      push(1.5);
    },
    byItself() {
      push(1.5);
    },
    coach() {
      if (phase !== 'ride' || finger) return null;
      const from = theatre.onScreen(px - 1.1, 0.8, pz + 1.3);
      const to = theatre.onScreen(px + 1.1, 0.8, pz + 1.3);
      return { kind: 'drag', at: [{ x: from.x, y: from.y, r: Math.max(34, from.unit * 0.3) }], to: { x: to.x, y: to.y } };
    },
    help() {
      sound('oink');
    },
    update(dt) {
      time += dt;
      for (const one of soon) one.wait -= dt;
      const due = soon.filter((one) => one.wait <= 0);
      soon = soon.filter((one) => one.wait > 0);
      for (const one of due) one.run();
      if (phase === 'off') {
        off += dt;
        fair.mill.turn(phi, 0.02, 0, time);
        return;
      }
      if (finger) shove(dt);
      else speed *= Math.exp(-dt * (phase === 'ride' ? 0.22 : 0.9));
      if (phase === 'ride') {
        turned += Math.abs(speed) * dt;
        if (Math.abs(speed) > 2 || turned > ENOUGH / 2) said = true;
        if (turned > ENOUGH) {
          phase = 'stopping';
          finger = null;
        }
      } else if (phase === 'stopping' && Math.abs(speed) < 0.5) {
        phase = 'settling';
      }
      if (phase === 'settling') {
        // On to where one seat hangs in front and the other two at the sides.
        const third = TAU / 3;
        const to = Math.ceil((phi - 0.001) / third) * third;
        speed = Math.min(0.5, Math.max(0.12, (to - phi) * 1.5));
        if (to - phi < 0.02) {
          phi = to;
          speed = 0;
          if (out < 0.06) climbOff();
        }
      }
      phi += speed * dt;
      const target = theatre.calm ? Math.min(0.35, speed * speed * 0.05) : Math.min(0.95, speed * speed * 0.075);
      out += (target - out) * Math.min(1, dt * 2.5);
      flat = theatre.calm ? 0 : clamp((out - 0.66) / 0.24, 0, 1);
      play(dt);
      if (phase !== 'off') {
        for (const [i] of fair.riders.entries()) cast.actors[WHO[i]].want = riding(out, flat);
        fair.mill.turn(phi, out, flat, time * 3);
      }
    },
    stop() {
      fair.drive(false);
    },
  };
}
