/**
 * @file The pot under the chimney. The wolf climbs in above; soot falls, and his feet dangle over the fire.
 * The pot is heavy: it slides in jerks and slops, and clicks into its place. The feet look for a hold,
 * find the nose of the third pig, follow it a little way, and find nothing.
 */

import { DOWN, ROOF, ROOM } from './places/house.js';

const START = [0.2, 0.9];
const END = [ROOM.hearth, -0.86];
/** How large the wolf is up there, as the direction has him. */
const ON_ROOF = 1.1;
/** So many jerks on the way. */
const JERKS = 4;
/** Where the hips are, behind the front of the chimney, and how long a leg hangs. */
export const HIP = Object.freeze([ROOM.hearth, 1.05, -0.86]);
const HANG = 0.55;
/** Where the third pig looks up the chimney, and where he goes when he has had enough. */
const PEEK = [-0.98, -0.56];
const ASIDE = [-0.76, -0.5];
const BACK = [0.65, 0.2];

/** @param {import('./set.js').Stage} stage */
export function potAct({ theatre, cast, sound }) {
  const { pot, feet } = cast.things;
  const { wolf, p3 } = cast.actors;
  const [left, right] = feet.userData.legs;
  /** How far the pot is pushed, 0 to 1; which jerk it has reached; and where it is. */
  let want = 0;
  let jerk = 0;
  let at = 0;
  let time = 0;
  let from = null;
  let done = false;
  let wobble = 0;
  let there = 0;
  /** Where the third pig is in his little part: 0 on his way, 1 nose found, 2 aside, 3 gone. */
  let nose = 0;
  let found = 0;
  let sooted = false;
  let smoke = 0;

  const spot = (k) => [START[0] + (END[0] - START[0]) * k, START[1] + (END[1] - START[1]) * k];
  const screen = (k) => theatre.onScreen(spot(k)[0], 0.3, spot(k)[1]);
  const stepOf = (k) => (k >= 1 ? JERKS : Math.floor(k * JERKS + 0.02));

  /** The pigs by the pot hop along. */
  function cheer() {
    const [a, b] = [cast.actors.p1, cast.actors.p2];
    a.hop(0.1);
    b.hop(0.14);
    sound('oink');
  }

  function push(by) {
    if (want >= 1) return;
    want = Math.min(1, want + by);
    if (stepOf(want) === jerk) sound('creak');
  }

  /** The nose has had enough of it. */
  function goBack() {
    if (nose === 3) return;
    nose = 3;
    cast.go.p3.go([[BACK[0], BACK[1]]], -1.2, 1.9);
    p3.look([ROOM.hearth, 0.9, -0.8]);
  }

  function stepAside() {
    if (nose !== 1) return;
    nose = 2;
    found = time;
    cast.go.p3.go([[ASIDE[0], ASIDE[1]]], -Math.PI / 2, 0.8);
    sound('oink');
  }

  /** Where the feet want to be: the hips stay, the legs reach and search. */
  function dangle(dt) {
    if (time < 1.1 || !feet.visible) return;
    const calm = theatre.calm;
    const reach = Math.min(1, (time - 1.1) / 0.7);
    // Once the story takes them, it says where they are.
    if (!done) feet.position.set(HIP[0], HIP[1], HIP[2]);
    const kick = calm ? 0.12 : 0.34;
    // Towards the nose, while there is one to find.
    let aim = null;
    if (nose === 1 || nose === 2) {
      const p = p3.group.position;
      aim = [p.x - 0.4, 0.83 * p3.height + p.y, p.z];
    }
    let long = HANG * reach;
    let side = 0;
    let fore = 0;
    if (aim) {
      const d = [aim[0] - HIP[0], aim[1] - HIP[1], aim[2] - HIP[2]];
      const far = Math.hypot(...d);
      long = Math.min(0.85, far);
      side = Math.atan2(d[0], -d[1]);
      fore = -Math.atan2(d[2], Math.hypot(d[0], d[1]));
    }
    feet.scale.set(1.35, long, 1.35);
    const beat = time * (calm ? 2.5 : 7);
    // Never out past the stones of the hearth.
    const within = (a) => Math.max(-0.22, Math.min(0.22, a));
    // One foot feels about while the other rests on the find.
    right.rotation.set(within(fore) + (aim ? 0 : Math.sin(beat) * kick), 0, within(side) + (aim ? 0 : Math.sin(beat * 0.5) * 0.08));
    left.rotation.set(Math.sin(beat + 2.2) * kick - 0.1, 0, -0.08 + Math.sin(beat * 0.6 + 1) * 0.06);
    // Pulled up and curling: bent at the joint, the soles turned to us, most of all with nothing to stand on.
    const [knee, other] = feet.userData.knees;
    const drawn = aim ? -0.15 : -0.45;
    other.rotation.x = drawn + Math.sin(beat + 1) * 0.35 * (calm ? 0.4 : 1);
    knee.rotation.x = drawn + Math.sin(beat + 3.4) * 0.35 * (calm ? 0.4 : 1);
    if (dt > 0 && time % 1.7 < dt) sound('scrape');
  }

  return {
    get steps() {
      return done ? 1 : 0;
    },
    get done() {
      return done;
    },
    start() {
      theatre.box(-0.55, 1.95, 5.8, 4.8, [-0.55, 1.9, 4.6, 4.3]);
      // Up on the chimney and in, feet first.
      const [x, y, z] = ROOF.top;
      wolf.group.visible = true;
      wolf.onLand = null;
      cast.go.wolf.leap(x, z, y, -1.2, 0.7, 0.45);
      sound('boing');
      cast.go.p3.go([[PEEK[0], PEEK[1]]], -Math.PI / 2, 1.6);
      p3.look([ROOM.hearth, 1.2, -0.8]);
    },
    /** A drag along the way to the hearth, or a tap on the pot; the pig may be nudged too. @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (down) {
        const p = pot.position;
        const q = p3.group.position;
        const list = [];
        if (want < 1) list.push({ what: 'pot', at: [p.x, 0.3, p.z], r: 1.2, run() {} }, { what: 'hearth', at: [END[0], 0.4, END[1]], r: 0.8, run() {} });
        if (nose === 1) list.push({ what: 'pig', at: [q.x, 0.6, q.z], r: 0.7, run() {} });
        const hit = theatre.nearest(list, px, py);
        if (!hit) return false;
        if (hit.what === 'pig') {
          stepAside();
          return true;
        }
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
      return true;
    },
    lift() {
      if (from && !from.moved) push(0.26);
      from = null;
    },
    step: () => push(0.26),
    coach() {
      // Not before the feet are there: first one sees what the pot is for.
      if (want >= 1 || from || time < 2) return null;
      const p = pot.position;
      const on = theatre.onScreen(p.x, 0.35, p.z);
      const goal = theatre.onScreen(END[0], 0.35, END[1]);
      return { kind: 'drag', at: [{ x: on.x, y: on.y, r: Math.max(34, on.unit * 0.55) }], to: { x: goal.x, y: goal.y } };
    },
    byItself: () => push(0.3),
    help() {
      wobble = 1.4;
      sound('soft');
    },
    update(dt) {
      time += dt;
      wobble = Math.max(0, wobble - dt);
      // Down the chimney, out of sight, and there are his feet.
      if (time > 0.8 && time < 2) {
        const k = Math.min(1, (time - 0.8) / 0.8);
        cast.go.wolf.me.y = ROOF.top[1] - k * DOWN;
        // He turns to us as he goes, so that neither nose nor tail sticks out at a side.
        cast.go.wolf.me.turn = -1.2 * (1 - Math.min(1, k * 2));
        // And smaller, so that his ears too are under the rim when he is gone.
        wolf.group.scale.setScalar(ON_ROOF * (1 - 0.5 * k));
        if (k >= 1) {
          wolf.group.visible = false;
          // He is gone: close to the fire, where his feet come down.
          theatre.box(-0.6, 0.95, 3.6, 2.5, [-0.55, 1, 2.9, 2.8]);
        }
      }
      if (time > 1.1 && !sooted) {
        sooted = true;
        feet.visible = true;
        cast.fx.soot([HIP[0], 0.95, HIP[2] + 0.2], 30);
        sound('scrape');
      }
      if (nose === 0 && time > 2.4 && !cast.go.p3.going && want < 0.3) {
        nose = 1;
        found = time;
        p3.do('squeal');
        sound('oink');
        cast.fx.soot([p3.group.position.x - 0.35, 1.05, p3.group.position.z], 8);
      }
      if (nose === 1 && time - found > 1.6) stepAside();
      if (nose === 2 && time - found > 1.3) goBack();
      // The pot is on its way: out of its road.
      if (want >= 0.3) goBack();
      dangle(dt);
      // The pot, one jerk at a time, and water over the edge.
      const reached = stepOf(want);
      if (reached > jerk) {
        jerk = reached;
        const [x, z] = spot(at);
        sound('scrape');
        cast.fx.splash([x, 0.55, z], 9);
        cheer();
      }
      const goal = jerk / JERKS;
      const before = at;
      at += Math.min(goal - at, dt * 1.5 * Math.max(0.12, goal - at) * 5);
      if (goal - at < 0.004) at = goal;
      const [x, z] = spot(at);
      pot.position.set(x, 0, z);
      pot.rotation.z = Math.sin(wobble * 14) * 0.08 * wobble + Math.min(0.14, (at - before) * 4) + Math.sin(time * 23) * (at === goal ? 0 : 0.03);
      if (Math.abs(at - before) > 0.0005) cast.dust(x + 0.3, z, 0.25);
      smoke -= dt;
      if (smoke <= 0) {
        smoke = 0.35;
        cast.fx.puff([x, 0.55, z]);
      }
      if (at === 1) {
        if (!there) {
          there = time;
          sound('clink');
          cast.party([ROOM.hearth + 0.8, 1.2, -0.4]);
          goBack();
        }
        // Long enough to see that it stands right under them.
        if (time - there > 0.7 && time > 3) done = true;
      }
    },
    stop() {},
  };
}
