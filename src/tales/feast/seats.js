/** @file Who sits where at the long table, whatever tales were read. */

import { SEATS } from './places/hall.js';

/** Who sits behind the table, from left to right; the middle chair stays free for her, and the prince stands. */
const ROW = ['hatter', 'baker', 'tall', 'belle', 'small', 'king', null];
/** At the wedding the prince sits beside her, and the three chairs by the door wait for her stepmother and her sisters. */
export const WEDDING = Object.freeze(['baker', 'king', 'prince', 'belle', null, null, null]);
/** Sits somebody down on chair `i`. @param {ReturnType<typeof import('./cast.js').createCast>} cast */
export function sit(cast, who, i) {
  const [x, z] = SEATS[i];
  cast.go[who].put(x, z, -x * 0.08);
  const actor = cast.actors[who];
  actor.sit = true;
  actor.settle();
}

/**
 * Puts the family and the court on their chairs, and the guests of the tales that were read on the steps behind them.
 * @param {ReturnType<typeof import('./cast.js').createCast>} cast
 * @param {{ skip?: number, row?: string[] }} [how] `skip`: a chair that stays empty
 */
export function seatAll(cast, { skip = -1, row = ROW } = {}) {
  row.forEach((who, i) => {
    if (i === skip || !who || who === 'belle') return;
    sit(cast, who, i);
  });
  cast.gather();
}
