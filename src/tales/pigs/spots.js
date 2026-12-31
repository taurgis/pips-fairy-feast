/** @file Where everybody stands, page by page, so that the direction and the games agree. */

import { PLOTS, SMALL } from './places/clearing.js';
import { GAPS } from './houses/brick.js';
import { HOUSE } from './places/yard.js';

const [hx, hz] = HOUSE;

/** Page 1: the pigs in front of the heaps, mother to the left, Pip to the right. */
export const START = Object.freeze({ p1: [-1.05, 0.35], p2: [-0.05, 0.45], p3: [0.95, 0.35], mama: [-2.15, 0.25], pip: [2.15, 0.7] });
/** Where each of the three lifted things lies. */
export const WEIGHTS = Object.freeze({ straw: [-1.4, 0.14, 1.5], wood: [0.05, 0.13, 1.7], stone: [1.5, 0.2, 1.5] });
/** Page 2: where Pip takes a brick, and where the three go. */
export const PILE = Object.freeze({ pip: [4.55, 0.45], turn: -1.65 });
export const WALL = Object.freeze(GAPS.map(([x, y]) => [PLOTS[2][0] + x * SMALL, y * SMALL, PLOTS[2][1] + 0.68 * SMALL]));
/** Where a pig stands inside a house: behind the half door, or at a window of the stone house. */
export const INSIDE = Object.freeze({ straw: [hx, hz + 0.27], left: [hx - 0.4, hz + 0.27], right: [hx + 0.4, hz + 0.27] });
/** `[x, height of the feet, z]`: the two below stand a little low, so that nobody kicks whom stands above. */
export const WINDOW = Object.freeze({ left: [hx - 0.9, -0.12, hz + 0.26], right: [hx + 0.9, -0.12, hz + 0.26], gable: [hx, 1.24, hz + 0.2] });
export const DOOR = Object.freeze({ out: [hx, hz + 1.2], in: [hx, hz - 0.2] });
/** Where the hen and the two hats are before the wolf draws breath. */
export const LOOSE = Object.freeze({ hen: [-0.15, 0, 1.2], straw_hat: [-1.15, 0, 1.45], cap: [0.55, 0, 1.6] });
