/**
 * @file A waltz: two people hold each other and go round, one, two, three, and over the floor, their feet
 * stepping under them. The more there is to it, the faster they turn and the wider they go.
 */

const { abs, atan2, cos, min, sin, PI } = Math;
/** A waltz counts 176 to the minute. */
export const BEAT = 60 / 176;

/** Who dances with whom: the one who leads, the other, where they dance, and how far apart they stand. */
const PAIRS = Object.freeze([
  { lead: 'prince', follow: 'belle', x: 0.02, z: 0.75, apart: 0.96, way: 0.55 },
  { lead: 'king', follow: 'tall', x: -1.85, z: -0.85, apart: 0.88, way: 0.22 },
  { lead: 'baker', follow: 'small', x: 1.85, z: -0.85, apart: 0.94, way: 0.22 },
]);
export const DANCING = Object.freeze(PAIRS.flatMap((p) => [p.lead, p.follow]));

/** His left and her right hand held out together, the others round each other. */
const HOLD = Object.freeze({
  lead: { upLx: 0.55, upLz: 1.05, elL: 0.35, upRx: 1.15, upRz: 0.1, elR: 0.45 },
  follow: { upRx: 0.55, upRz: 1.05, elR: 0.35, upLx: 1.3, upLz: 0.1, elL: 0.3 },
});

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

  return {
    get on() {
      return on;
    },
    start() {
      if (on) return;
      on = true;
      t = 0;
      near = 0;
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
      // Down on the one, up on the two and the three.
      const bar = (t / (BEAT * 3)) % 1;
      const dip = calm ? 0 : abs(sin(bar * PI)) * (0.02 + level * 0.025);
      PAIRS.forEach((pair, i) => {
        const wide = calm ? 0 : pair.way * (0.3 + level * 0.7);
        const cx = pair.x + sin(turn * 0.31 + i * 2.1) * wide;
        const cz = pair.z + sin(turn * 0.47 + i) * wide * 0.4;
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
          Object.assign(actor.want, side ? HOLD.follow : HOLD.lead);
          actor.want.hipY = -dip;
          actor.want.flare = calm ? 0 : level * 0.8 + spin * 0.4;
        });
      });
    },
  };
}
