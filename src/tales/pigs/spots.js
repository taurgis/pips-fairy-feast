/** @file Where everybody stands, page by page, so that the direction and the games agree. */

import { PLOTS, SMALL } from './places/clearing.js';
import { GAPS } from './houses/brick.js';
import { LIFT } from './places/orchard.js';
import { HOUSE } from './places/yard.js';

const [hx, hz] = HOUSE;

/** Page 1: the pigs in front of the heaps, mother to the left, Pip to the right. */
export const START = Object.freeze({ p1: [-1.05, 0.35], p2: [-0.05, 0.45], p3: [0.95, 0.35], mama: [-2.15, 0.25], pip: [2.2, 0.65] });
/** Where each of the three lifted things lies. */
export const WEIGHTS = Object.freeze({ straw: [-1.4, 0.12, 1.75], wood: [0.05, 0.11, 1.85], stone: [1.4, 0.17, 1.75] });
/** Page 2: where Pip takes a brick, and where the three go. */
export const PILE = Object.freeze({ pip: [4.55, 0.45], turn: -0.85 });
export const WALL = Object.freeze(GAPS.map(([x, y]) => [PLOTS[2][0] + x * SMALL, y * SMALL, PLOTS[2][1] + 0.68 * SMALL]));
/** Where a pig stands inside a house: behind the half door, or at a window of the stone house. */
export const INSIDE = Object.freeze({ straw: [hx, hz + 0.27], left: [hx - 0.44, hz + 0.27], right: [hx + 0.44, hz + 0.27] });
/** `[x, height of the feet, z]`: the two below stand a little low, so that nobody kicks whom stands above. */
export const WINDOW = Object.freeze({ left: [hx - 0.9, 0, hz + 0.3], right: [hx + 0.9, -0.07, hz + 0.3], gable: [hx, 1.08, hz + 0.26] });
/** The wolf's way to the door of the stone house: out of the back, past Pip's nose and not behind Pip's head. */
export const ROUND = Object.freeze([[3.0, -3.0], [2.5, -1.1], [2.05, 0.55]]);
export const DOOR = Object.freeze({ out: [hx, hz + 1.2], in: [hx, hz - 0.2] });
/** Where the hen and the two hats are before the wolf draws breath. */
export const LOOSE = Object.freeze({ hen: [-0.15, 0, 1.2], straw_hat: [-1.15, 0, 1.45], cap: [0.55, 0, 1.6] });

/** The turnip field: who helps, in this order, where each waits and where each takes hold. */
export const HELPERS = Object.freeze(/** @type {const} */ (['p1', 'p2', 'p3', 'pip']));
export const WAIT = Object.freeze({ p1: [1.2, -0.65], p2: [2.0, -0.85], p3: [2.8, -0.85], pip: [3.25, 0.35] });
/**
 * The row that pulls runs back and to the right from the big turnip, each close enough to have his arms round the
 * one before him. `back` is where they land when it gives way, and Pip last of all.
 */
export const LINE = Object.freeze({
  at: Object.freeze([[1.0, 1.03], [1.54, 0.53], [2.22, -0.08], [3.07, -0.85]]),
  back: Object.freeze([[1.08, 0.97], [1.72, 0.38], [2.64, -0.48], [3.9, -1.4]]),
  turn: -0.85,
});

/** The order in which they climb and come down. */
export const PIGGIES_ORDER = Object.freeze(/** @type {const} */ (['p1', 'p2', 'p3']));

/** The orchard: where the pigs sit, `[x, height, z, turn]`, and where the wolf waits below. */
export const BRANCH = Object.freeze({ p1: [-2.22, 0.84 + LIFT, 0.12, 0.9], p2: [-0.3, 0.94 + LIFT, 0.12, 0.6], p3: [-1.2, 1.72 + LIFT, 0.2, 0.6] });
export const WOLF_HOME = Object.freeze([1.3, 0.85]);
