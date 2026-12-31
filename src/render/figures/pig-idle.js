/**
 * @file What a pig does while it has nothing to do: it is never a statue. It shifts its weight from one leg to
 * the other, looks about, flicks an ear, wiggles its snout, and each has a habit of its own.
 */

const { sin, floor, PI } = Math;
const frac = (v) => v - floor(v);

/**
 * How each pig waits: how long between two small things, how far it looks round, and its habit.
 * `quick` cannot stand still, `copy` scratches, `steady` looks first, `slow` is mother.
 */
const TEMPERS = {
  quick: { pace: 0.7, look: 0.5, habit: 'bob', every: 3.4 },
  copy: { pace: 0.95, look: 0.4, habit: 'scratch', every: 5.2 },
  steady: { pace: 1.25, look: 0.45, habit: 'survey', every: 6.5 },
  slow: { pace: 1.35, look: 0.32, habit: 'hips', every: 6 },
};
const LONG = { bob: 0.9, scratch: 1.4, survey: 2.4, hips: 2.6 };

/** @param {keyof typeof TEMPERS} temper @param {number} seed so that no two do the same at once */
export function idling(temper, seed) {
  const me = TEMPERS[temper];
  let t = seed * 7.3;
  let shift = 0;
  let shiftIn = 0.3 + frac(seed * 3.1);
  let glance = 0;
  let glanceIn = 0.8 + frac(seed * 5.7);
  let flick = 1.1 + frac(seed * 2.3) * 2;
  let side = 1;
  let sniff = 2 + frac(seed * 1.9) * 3;
  let habit = 2 + frac(seed * 4.3) * me.every;
  let n = seed;
  /** A number from 0 to 1 that is the same every time the tale is played. */
  const next = () => (n = frac(n * 13.37 + 0.618));

  return {
    /**
     * Adds what it does now to what the pig wants.
     * @param {Record<string, number>} want @param {number} dt @param {boolean} still nothing else asks its arms
     */
    update(want, dt, still) {
      t += dt;
      shiftIn -= dt;
      if (shiftIn < 0) {
        shiftIn = (1.1 + next()) * me.pace;
        shift = shift > 0 ? -1 : shift < 0 ? (next() < 0.5 ? 1 : 0) : 1;
      }
      glanceIn -= dt;
      if (glanceIn < 0) {
        glanceIn = (1.2 + next() * 1.8) * me.pace;
        glance = [-1, -0.4, 0, 0.4, 1][floor(next() * 5)] * me.look;
      }
      flick -= dt;
      if (flick < -0.22) {
        flick = (1.3 + next() * 2) * me.pace;
        side = next() < 0.5 ? 1 : -1;
      }
      sniff -= dt;
      if (sniff < -0.9) sniff = (2.5 + next() * 3) * me.pace;
      habit -= dt;
      want.hipX += shift * 0.032 + sin(t * 1.7) * 0.008;
      want.roll -= shift * 0.04;
      want.headY += glance + sin(t * 0.9) * 0.07;
      want.headR += sin(t * 0.6 + 2) * 0.05 + shift * 0.04;
      want.earL += sin(t * 2.1) * 0.08;
      want.earR += sin(t * 2.1 + 1) * 0.08;
      if (flick < 0) want[side > 0 ? 'earL' : 'earR'] += 0.6;
      if (sniff < 0) want.snout += 1;
      if (habit < 0) {
        const long = LONG[me.habit];
        const k = -habit / long;
        if (k >= 1) habit = me.every * (0.8 + next() * 0.5);
        else if (still) HABITS[me.habit](want, sin(PI * k), k);
      }
    },
  };
}

/** `k` comes and goes, `p` runs from 0 to 1. */
const HABITS = {
  bob(want, k, p) {
    want.hipY -= 0.05 * sin(p * PI * 4) ** 2 * k;
    want.wag += k;
    want.headR += 0.12 * sin(p * PI * 2);
  },
  scratch(want, k, p) {
    want.upRx -= 2.1 * k;
    want.upRz += 0.55 * k;
    want.elR += (1.6 + 0.35 * sin(p * 40)) * k;
    want.headR += 0.22 * k;
    want.earR += 0.3 * sin(p * 40) * k;
  },
  survey(want, k, p) {
    want.headY += 0.7 * sin(p * PI * 2);
    want.headP -= 0.14 * k;
    want.earL -= 0.3 * k;
    want.earR -= 0.3 * k;
  },
  hips(want, k) {
    want.upLz += 0.75 * k;
    want.upRz += 0.75 * k;
    want.elL += 1.25 * k;
    want.elR += 1.25 * k;
    want.headR += 0.12 * k;
  },
};
