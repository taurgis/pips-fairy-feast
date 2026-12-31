/**
 * @file What follows from the tales that were read: what Pip has with him, which house has the light, how
 * each house looks and who sits at the feast. Nothing of this is stored (docs/architecture.md section 5).
 */

/** The tales in the order of the wood. Each gives Pip what the next one needs (docs/design.md section 1). */
export const ORDER = Object.freeze(['red', 'pigs', 'bears', 'cake', 'band', 'feast']);

/** What Pip is given, and who takes it from him again: the tale in which it is used up. */
const THINGS = Object.freeze([
  { thing: 'hanky', from: 'red', until: ['pigs'] },
  { thing: 'hammer', from: 'pigs', until: ['bears'] },
  { thing: 'porridge', from: 'bears', until: ['cake'] },
  // In the fifth tale the pumpkin gets a face; from then on it is a lantern.
  { thing: 'pumpkin', from: 'cake', until: ['band', 'feast'] },
  { thing: 'lantern', from: 'band', until: ['feast'] },
  { thing: 'spoons', from: 'band', until: ['feast'] },
]);

/**
 * @typedef {Object} Journey
 * @property {string[]} things what Pip carries
 * @property {string | null} light the house whose window is lit: the first tale that can be told and was not
 * @property {Record<string, 'before' | 'after'>} houses how each house looks
 * @property {string[]} feast the tales whose people sit at the table
 */

/**
 * @param {readonly string[]} read the tales read to the end, in any order; a name that is not known is kept out
 * @param {readonly string[]} [made] the tales that can be told now
 * @returns {Journey}
 */
export function journey(read, made = ORDER) {
  const done = new Set(ORDER.filter((id) => read.includes(id)));
  return {
    things: THINGS.filter(({ from, until }) => done.has(from) && !until.some((id) => done.has(id))).map(({ thing }) => thing),
    light: ORDER.find((id) => made.includes(id) && !done.has(id)) ?? null,
    houses: Object.fromEntries(ORDER.map((id) => [id, done.has(id) ? 'after' : 'before'])),
    feast: ORDER.filter((id) => done.has(id)),
  };
}
