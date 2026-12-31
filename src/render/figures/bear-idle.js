/**
 * @file What a bear does while it has nothing to do: it is never a statue. It puts its weight from one leg to
 * the other, its head goes slowly from side to side, an ear flicks, and each of the three has a habit.
 */

const { sin, floor, PI } = Math;
const frac = (v) => v - floor(v);

/** How each waits: how long between two small things, how far it looks round, and its habit. */
const TEMPERS = {
  slow: { quick: 0.8, pace: 1.4, look: 0.3, habit: 'belly', every: 7 },
  neat: { quick: 1, pace: 1.1, look: 0.4, habit: 'smooth', every: 6 },
  quick: { quick: 1.35, pace: 0.75, look: 0.5, habit: 'heels', every: 3.6 },
};
/** How fast each moves: the large one is slow, the small one quick. */
export const TEMPO = Object.freeze({ slow: TEMPERS.slow.quick, neat: TEMPERS.neat.quick, quick: TEMPERS.quick.quick });
const LONG = { belly: 2.2, smooth: 1.8, heels: 1.1 };

/** `k` comes and goes, `p` runs from 0 to 1. */
const HABITS = {
  /** A slow scratch of the belly. */
  belly(want, k, p) {
    want.upRx += 0.55 * k;
    want.upRz += -0.1 * k;
    want.elR += (1.15 + 0.3 * sin(p * 26)) * k;
    want.headP += 0.14 * k;
  },
  /** Smooths its apron with both paws. */
  smooth(want, k, p) {
    want.upLx += (0.45 - 0.2 * sin(p * PI * 2)) * k;
    want.upRx += (0.45 - 0.2 * sin(p * PI * 2)) * k;
    want.upLz -= 0.1 * k;
    want.upRz -= 0.1 * k;
    want.elL += 0.5 * k;
    want.elR += 0.5 * k;
    want.headP += 0.3 * k;
  },
  /** Rocks up on its toes and down, twice. */
  heels(want, k, p) {
    want.tall += 0.05 * sin(p * PI * 4) * k;
    want.pitch += 0.08 * sin(p * PI * 4) * k;
    want.upLx -= 0.25 * k;
    want.upRx -= 0.25 * k;
  },
};

/** @param {keyof typeof TEMPERS} temper @param {number} seed so that no two do the same at once */
export function bearIdle(temper, seed) {
  const me = TEMPERS[temper];
  let t = seed * 6.1;
  let shift = 0;
  let shiftIn = frac(seed * 2.7);
  let glance = 0;
  let glanceIn = 1 + frac(seed * 4.1);
  let flick = 2;
  let side = 1;
  let habit = 2 + frac(seed * 6.3) * me.every;
  let n = seed;
  /** A number from 0 to 1 that is the same every time the tale is played. */
  const next = () => (n = frac(n * 13.37 + 0.618));

  return {
    /**
     * Adds what it does now to what the bear wants.
     * @param {Record<string, number>} want @param {number} dt
     * @param {{ stands: boolean, free: boolean }} now on its two feet; and nothing else asks its paws
     */
    update(want, dt, { stands, free }) {
      t += dt;
      shiftIn -= dt;
      if (shiftIn < 0) {
        shiftIn = (1.4 + next()) * me.pace;
        shift = shift > 0 ? -1 : 1;
      }
      glanceIn -= dt;
      if (glanceIn < 0) {
        glanceIn = (1.6 + next() * 2) * me.pace;
        glance = [-1, -0.4, 0, 0.4, 1][floor(next() * 5)] * me.look;
      }
      flick -= dt;
      if (flick < -0.24) {
        flick = (2 + next() * 2.5) * me.pace;
        side = next() < 0.5 ? 1 : -1;
      }
      habit -= dt;
      if (stands) {
        want.hipX += shift * 0.028;
        want.roll -= shift * 0.035;
      }
      want.headY += glance + sin(t * 0.8) * 0.08;
      want.headR += sin(t * 0.55 + 2) * 0.055 + shift * 0.035;
      want.headP += sin(t * 0.7) * 0.03;
      if (flick < 0) want[side > 0 ? 'earL' : 'earR'] += 0.55;
      if (habit < 0) {
        const long = LONG[me.habit];
        const k = -habit / long;
        if (k >= 1) habit = me.every * (0.8 + next() * 0.5);
        else if (free) HABITS[me.habit](want, sin(PI * k), k);
      }
    },
  };
}
