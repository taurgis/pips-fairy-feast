/**
 * @file The pot under the chimney: push it to the hearth; it stops in its place by itself. Meanwhile the
 * steps on the roof come nearer, and then he comes down.
 */

import { DOWN, ROOF, ROOM } from './places/house.js';

const START = [0.2, 0.9];
const END = [ROOM.hearth, -0.86];
/** How large the wolf is up there, as the direction has him. */
const ON_ROOF = 1.1;
/** Seconds between two steps on the roof while he comes nearer. */
const PACE = 2.6;

/** @param {import('./set.js').Stage} stage */
export function potAct({ theatre, cast, sound }) {
  const { pot } = cast.things;
  const { wolf, p3 } = cast.actors;
  /** How far the pot is pushed, 0 to 1, and where it is on its way there. */
  let want = 0;
  let at = 0;
  let steps = 0;
  let paces = 0;
  let wait = PACE;
  let dive = null;
  let from = null;
  let done = false;
  let wobble = 0;
  let slid = false;
  let there = false;

  const spot = (k) => [START[0] + (END[0] - START[0]) * k, START[1] + (END[1] - START[1]) * k];
  const screen = (k) => theatre.onScreen(spot(k)[0], 0.3, spot(k)[1]);

  /** Every push: the pigs hop along. */
  function cheer() {
    const [a, b] = [cast.actors.p1, cast.actors.p2];
    a.hop(0.1);
    b.hop(0.14);
    sound('oink');
  }

  function push(by) {
    if (want >= 1) return;
    want = Math.min(1, want + by);
    sound('scrape');
    cheer();
  }

  return {
    get steps() {
      return steps;
    },
    get done() {
      return done;
    },
    start() {
      theatre.box(-0.2, 2.15, 6.6, 5.5, [-0.2, 2.1, 5.5, 4.8]);
    },
    /** A drag along the way to the hearth, or a tap on the pot. @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (want >= 1) return false;
      if (down) {
        const p = pot.position;
        const hit = theatre.nearest([{ what: 'pot', at: [p.x, 0.3, p.z], r: 1.2, run() {} }, { what: 'hearth', at: [END[0], 0.4, END[1]], r: 0.8, run() {} }], px, py);
        if (!hit) return false;
        from = { x: px, y: py, k: want, moved: false };
        return true;
      }
      if (!from) return false;
      const a = screen(0);
      const b = screen(1);
      const along = ((px - from.x) * (b.x - a.x) + (py - from.y) * (b.y - a.y)) / ((b.x - a.x) ** 2 + (b.y - a.y) ** 2 || 1);
      if (Math.hypot(px - from.x, py - from.y) > 8) from.moved = true;
      if (from.k + along > want) {
        want = Math.min(1, from.k + along);
        // Almost there is there.
        if (want > 0.82) want = 1;
      }
      if (want >= 1 && !there) {
        there = true;
        cheer();
      }
      return true;
    },
    lift() {
      if (from && !from.moved) push(0.34);
      from = null;
    },
    step: () => push(0.34),
    coach() {
      if (want >= 1 || from) return null;
      const p = pot.position;
      const on = theatre.onScreen(p.x, 0.35, p.z);
      const goal = theatre.onScreen(END[0], 0.35, END[1]);
      return { kind: 'drag', at: [{ x: on.x, y: on.y, r: Math.max(34, on.unit * 0.55) }], to: { x: goal.x, y: goal.y } };
    },
    byItself: () => push(0.5),
    help() {
      wobble = 1.4;
      p3.do('point');
      p3.look([pot.position.x, 0.4, pot.position.z]);
      sound('soft');
    },
    update(dt) {
      wobble = Math.max(0, wobble - dt);
      const before = at;
      at += (want - at) * Math.min(1, dt * 4);
      if (want >= 1 && 1 - at < 0.01) at = 1;
      const [x, z] = spot(at);
      pot.position.set(x, 0, z);
      pot.rotation.z = Math.sin(wobble * 14) * 0.08 * wobble + Math.min(0.1, (at - before) * 3);
      if (Math.abs(at - before) > 0.0005) cast.fx.puff([x, 0.5, z]);
      if (dive === null) {
        wait -= dt;
        // A step nearer, while the pot is not there yet.
        if (wait <= 0 && paces < 3 && at < 1) {
          paces += 1;
          wait = PACE;
          const k = paces / 3;
          const [a, b] = [ROOF.middle, ROOF.near];
          cast.go.wolf.leap(a[0] + (b[0] - a[0]) * k, a[2], a[1] + (b[1] - a[1]) * k, -1.57, 0.3, 0.4);
        }
        if (at === 1) {
          steps = 1;
          dive = 0;
          cast.party([ROOM.hearth + 0.6, 1.2, -0.4]);
          const [tx, ty, tz] = ROOF.top;
          cast.go.wolf.leap(tx, tz, ty, -1.2, 0.9, 0.35);
          sound('boing');
        }
        return;
      }
      // Once he is down the chimney, the story has him.
      if (done) return;
      dive += dt;
      // On the chimney he looks down, turns his face to us, and climbs in, feet first and in two goes.
      if (dive > 1.0) cast.go.wolf.face(0);
      const k = Math.max(0, Math.min(1, (dive - 1.5) / 1.6));
      if (k > 0) {
        const down = k < 0.4 ? (k / 0.4) * 0.45 : k < 0.6 ? 0.45 : 0.45 + ((k - 0.6) / 0.4) ** 2 * 0.55;
        cast.go.wolf.me.y = ROOF.top[1] - down * DOWN;
        const thin = 1 - 0.25 * Math.min(1, k * 3);
        wolf.group.scale.set(ON_ROOF * thin, ON_ROOF, ON_ROOF * thin);
        if (!slid) {
          slid = true;
          sound('scrape');
        }
      }
      if (k >= 1 && !done) {
        done = true;
        wolf.group.visible = false;
      }
    },
    stop() {},
  };
}
