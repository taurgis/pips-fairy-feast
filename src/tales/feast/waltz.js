/**
 * @file A waltz: two people hold each other and go round, one, two, three, and over the floor, their feet
 * stepping under them. The more there is to it, the faster they turn and the wider they go.
 */

const { acos, asin, atan2, cos, hypot, max, min, sin, PI } = Math;
/** A waltz counts 176 to the minute. */
export const BEAT = 60 / 176;

/**
 * Who dances with whom: the one who leads, the other, where they dance, and how far apart they stand. For each
 * of the two: how big, and how far the arms hang out over their clothes.
 */
const PAIRS = Object.freeze([
  { lead: 'prince', follow: 'belle', x: 0.02, z: 0.75, apart: 0.9, way: 0.55, big: [1.36, 1.16], out: [0, 0.45] },
  { lead: 'king', follow: 'tall', x: -2, z: -0.95, apart: 0.82, way: 0.22, big: [1.4, 1.24], out: [0.3, 0.25] },
  { lead: 'baker', follow: 'small', x: 2, z: -0.95, apart: 0.87, way: 0.22, big: [1.3, 1.1], out: [0, 0.3] },
]);
export const DANCING = Object.freeze(PAIRS.flatMap((p) => [p.lead, p.follow]));

/** Upper arm, and forearm to the middle of the hand; and how an arm hangs when nothing is asked of it. */
const UPPER = 0.2;
const FORE = 0.21;
const HANGS = { z: 0.16, el: 0.28 };
/** Both lean in, he more than she. */
const LEAN = Object.freeze([0.06, 0]);

/**
 * What to ask of one arm so that its hand comes to a point, counted from the dancer's own feet.
 * @param {number} big the dancer @param {number} out @param {number} lean
 * @param {number} side 1 is the left arm, -1 the right @param {number[]} to
 */
function reach(big, out, lean, side, [x, y, z]) {
  // Seen from the chest, which leans over the hips.
  const high = y / big - 0.465;
  const ahead = z / big;
  const tx = x / big - 0.25 * side;
  const ty = high * cos(lean) + ahead * sin(lean) - 0.665;
  const tz = ahead * cos(lean) - high * sin(lean) - 0.03;
  const far = hypot(tx, ty, tz);
  const short = min(1, (UPPER + FORE - 0.004) / far);
  const elbow = acos(max(-1, min(1, ((far * short) ** 2 - UPPER ** 2 - FORE ** 2) / (2 * UPPER * FORE))));
  const along = UPPER + FORE * cos(elbow);
  const aside = asin(max(-1, min(1, (tx * short) / along)));
  let round = atan2(tz, ty) - atan2(FORE * sin(elbow), -along * cos(aside));
  round = atan2(sin(round), cos(round));
  const a = side > 0 ? 'L' : 'R';
  return { [`up${a}x`]: -round, [`up${a}z`]: side * aside - HANGS.z - out, [`el${a}`]: elbow - HANGS.el };
}

/**
 * His left hand holds her right one out to the side, his right hand is at her waist and her left one lies on
 * his arm. They always face each other, so this is worked out once.
 */
function hold({ apart, big: [his, hers], out }) {
  const high = 1.1 * hers;
  const lead = (side, to) => reach(his, out[0], LEAN[0], side, to);
  const follow = (side, to) => reach(hers, out[1], LEAN[1], side, to);
  return {
    lead: { pitch: LEAN[0], ...lead(1, [0.4, high + 0.02, apart / 2]), ...lead(-1, [-0.23 * hers, high - 0.14, apart - 0.2]) },
    follow: { pitch: LEAN[1], ...follow(-1, [-0.4, high - 0.02, apart / 2]), ...follow(1, [0.29 * his, high + 0.05, apart - 0.35]) },
  };
}
const HOLDS = PAIRS.map(hold);

/** @param {Record<string, any>} go the walkers @param {Record<string, any>} actors */
export function createWaltz(go, actors) {
  let on = false;
  let t = 0;
  let turn = 0;
  let level = 0;
  let spin = 0;
  /** How much of the way to their places the dancers have gone. */
  let near = 0;
  const from = {};
  /** Where each pair dances. */
  let spots = PAIRS.map((pair) => [pair.x, pair.z]);

  return {
    get on() {
      return on;
    },
    /** @param {number[][]} [at] a place for each pair, when the floor is another than the ball's */
    start(at) {
      if (on) return;
      spots = at ?? PAIRS.map((pair) => [pair.x, pair.z]);
      on = true;
      t = 0;
      // Who is given a floor of their own stands on it already, and holds from the first step.
      near = at ? 1 : 0;
      for (const name of DANCING) {
        const { x, z } = go[name].me;
        from[name] = [x, z];
        actors[name].look(null);
        go[name].face(null);
      }
    },
    /** From 0, swaying, to 1, the whole floor. @param {number} much */
    lively(much) {
      level = min(1, much);
    },
    /** A turn twice as fast for a moment. */
    whirl() {
      spin = 1;
    },
    stop() {
      on = false;
      level = 0;
      turn = 0;
      spin = 0;
    },
    /** @param {number} dt @param {boolean} calm */
    update(dt, calm) {
      if (!on) return;
      t += dt;
      spin = Math.max(0, spin - dt * 0.8);
      near = min(1, near + dt * 1.6);
      turn += dt * (calm ? 0.5 : 0.9 + level * 1.8 + spin * 3);
      // Down on the one, up on the two and the three, and her skirt sways from bar to bar.
      const one = 0.5 + 0.5 * cos((t / (BEAT * 3)) * 2 * PI);
      const dip = calm ? 0 : one * (0.03 + level * 0.025);
      const sway = calm ? 0 : sin((t / (BEAT * 3)) * PI);
      PAIRS.forEach((pair, i) => {
        const wide = calm ? 0 : pair.way * (0.3 + level * 0.7);
        const cx = spots[i][0] + sin(turn * 0.31 + i * 2.1) * wide;
        const cz = spots[i][1] + sin(turn * 0.47 + i) * wide * 0.4;
        const a = turn + i * 1.3;
        [pair.lead, pair.follow].forEach((name, side) => {
          const s = side ? -1 : 1;
          const ox = (cos(a) * s * pair.apart) / 2;
          const oz = (-sin(a) * s * pair.apart) / 2;
          const [fx, fz] = from[name];
          const me = go[name].me;
          go[name].carried(fx + (cx + ox - fx) * near, dip, fz + (cz + oz - fz) * near);
          me.turn = atan2(-ox, -oz);
          const actor = actors[name];
          Object.assign(actor.want, side ? HOLDS[i].follow : HOLDS[i].lead);
          actor.want.hipY = side ? -dip * 0.6 : -dip;
          actor.want.roll = sway * (side ? 0.07 : 0.03);
          actor.want.flare = calm ? 0 : level * 0.3 + spin * 0.2 + one * 0.12;
        });
      });
    },
  };
}
