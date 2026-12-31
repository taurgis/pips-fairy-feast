/** @file What the games of this tale share: a place on the picture for the hand that shows them. */

/** A circle on the picture round a point of the world. @param {any} theatre @param {number[]} at @param {number} [r] in units */
export function spot(theatre, at, r = 0.35) {
  const on = theatre.onScreen(at[0], at[1], at[2]);
  return { x: on.x, y: on.y, r: Math.max(28, r * on.unit), unit: on.unit };
}

export const ease = (k) => {
  const c = Math.max(0, Math.min(1, k));
  return c * c * (3 - 2 * c);
};
