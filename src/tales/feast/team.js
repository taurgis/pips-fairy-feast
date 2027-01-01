/** @file Where the six horses are before the coach: three pairs, and they go where it goes. */

/** How far before the middle of the coach each pair walks, and how far to the side. */
const AHEAD = [1.65, 2.5, 3.35];
const ASIDE = 0.34;
const ROAD = 0.9;

/** Where horse `i` is when the coach is at `x`. @returns {[number, number]} */
export const place = (i, x) => [x + AHEAD[Math.floor(i / 2)], ROAD + (i % 2 ? ASIDE : -ASIDE)];

/** Puts horse `i` in its place, facing on. @param {ReturnType<typeof import('./cast.js').createCast>} cast */
export function team(cast, i, x) {
  const [at, z] = place(i, x);
  cast.horses[i].place(at, z, Math.PI / 2);
  cast.seen(cast.horses[i], true);
}
