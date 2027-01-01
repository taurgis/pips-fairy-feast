/**
 * @file Where everything of the wood stands: the six houses, the winding trails between them, the trees and
 * who lives there. Two layouts: `wide` for a screen on its side, `tall` for one that stands up, so that every
 * house stays in sight (docs/design.md section 8, T03 step 1).
 */

import { CatmullRomCurve3, Vector3 } from 'three';

/** How far apart the points are that Pip walks past, along a trail. */
const STEP = 0.4;

/**
 * @typedef {Object} Trail
 * @property {string[]} ends the names of the spots where it begins and ends
 * @property {number[][]} via `[x, z]` of the bends between them
 * @property {number} wide across, in units
 */

/**
 * @typedef {Object} Plan
 * @property {number} pitch how steeply the camera looks down: steeper on a screen that stands up, so that the
 *   names of one row do not cover the houses of the next
 * @property {Record<string, number[]>} houses `[x, z]` of each house, by the name of its tale
 * @property {Record<string, number[]>} spots `[x, z]`: before each door, the start and the forks
 * @property {Trail[]} trails the paths, which fork from one another
 * @property {number[][]} oaks the three big oaks behind grandmother's house, `[x, z, size]`
 * @property {number[][]} trees `[x, z, size, kind]`
 * @property {number[]} owl where the owl sits, `[x, z]`
 * @property {number[]} wolf where the wolf sits, `[x, z, turn]`
 * @property {number[][]} flies where the butterflies come by, `[x, z]`
 */

/**
 * A plan with its trails cut into short pieces, for walking.
 * @typedef {Plan & { points: Record<string, number[]>, pieces: string[][] }} Layout
 */

/** @param {string} from @param {string} to @param {number[][]} [via] @returns {Trail} */
const trail = (from, to, via = [], wide = 0.55) => ({ ends: [from, to], via, wide });
/** A side path to a door. */
const spur = (from, to, via) => trail(from, to, via, 0.42);

/** @param {Plan} plan @param {Trail} one @returns {number[][]} the trail from end to end, bends and all */
export const bends = (plan, { ends: [from, to], via }) => [plan.spots[from], ...via, plan.spots[to]];

/** @param {Plan} plan @returns {Layout} */
function walked(plan) {
  const points = { ...plan.spots };
  const pieces = [];
  plan.trails.forEach((one, n) => {
    const curve = new CatmullRomCurve3(bends(plan, one).map(([x, z]) => new Vector3(x, 0, z)), false, 'centripetal');
    const count = Math.max(1, Math.round(curve.getLength() / STEP));
    let last = one.ends[0];
    for (let i = 1; i < count; i += 1) {
      const at = curve.getPointAt(i / count);
      const name = `${n}.${i}`;
      points[name] = [at.x, at.z];
      pieces.push([last, name]);
      last = name;
    }
    pieces.push([last, one.ends[1]]);
  });
  return { ...plan, points, pieces };
}

/** @type {Plan} */
const WIDE = {
  pitch: 0.74,
  houses: { red: [-5.2, 0], pigs: [-0.7, -0.2], bears: [3.8, 0], cake: [5.4, -6.2], band: [0.9, -6.4], feast: [-3.6, -6.6] },
  spots: {
    start: [-1.5, 4], fork: [-2.4, 2.5], red: [-5.4, 1.55], pigs: [-1.75, 1.45], bears: [3.3, 1.5], cake: [5, -4.6],
    band: [0.5, -4.8], feast: [-3.6, -5.2], east: [1.95, 1.7], west: [-2.95, -3.5], north: [0.2, -3.8], far: [1.8, -3.6],
  },
  trails: [
    trail('start', 'fork', [[-2.1, 3.4]]),
    spur('fork', 'red', [[-3.6, 2.65], [-4.7, 2.25]]),
    spur('fork', 'pigs', [[-1.85, 2.05]]),
    trail('fork', 'east', [[-1.1, 2.35], [0.3, 2.45]]),
    spur('east', 'bears', [[2.55, 2.1]]),
    trail('east', 'far', [[1.85, 0.3], [2.05, -1.7]]),
    trail('fork', 'west', [[-2.95, 1.2], [-2.9, -0.6], [-3.35, -2.1]]),
    trail('west', 'north', [[-1.6, -4.15], [-0.6, -3.65]]),
    trail('north', 'far', [[1, -3.95]]),
    spur('west', 'feast', [[-3.75, -4.2]]),
    spur('north', 'band', [[0.65, -4.25]]),
    spur('far', 'cake', [[3.1, -3.55], [4.35, -4]]),
  ],
  oaks: [[-6.6, -1.9, 0.62], [-5.1, -2.4, 0.7], [-3.9, -2.1, 0.55]],
  trees: [
    [-7.9, -1, 1.1, 0], [-8.2, -3.8, 1.3, 1], [-6.9, -5.2, 1, 2], [-7.6, -7.6, 1.2, 0], [7.3, -1.8, 1.2, 2], [6.9, 1.2, 0.8, 1],
    [8.1, -5.2, 1.3, 0], [7.6, -8.4, 1.2, 1], [-6, -9.2, 1.3, 1], [-1.4, -8.9, 1.1, 0], [3.1, -9.2, 1.2, 2], [5.6, -9.8, 1.4, 0],
    [1.6, -10.4, 1.3, 1], [-3.6, -10.6, 1.4, 2], [-9.4, -10.4, 1.5, 0], [9.2, -11, 1.5, 2], [-1.2, -2.6, 0.55, 2], [3.5, -2.3, 0.5, 0],
    [-7.8, -12.5, 1.6, 1], [7.4, -12.4, 1.6, 1], [-2, -12.8, 1.5, 0], [4, -13, 1.5, 2], [-10.5, -6, 1.4, 1], [10.2, -2.6, 1.3, 0],
    [-5.7, -4.1, 0.8, 3], [-1.7, -6.9, 0.8, 3], [3.2, -6.6, 0.75, 3], [7.2, -3.4, 0.7, 3], [-7.4, 2.9, 0.6, 3], [6.9, 3.6, 0.65, 3],
  ],
  owl: [-3.8, 0.8],
  wolf: [5.3, 3.3, -0.7],
  flies: [[-2.2, 0.4], [2.6, 0.9], [-5.9, 2.8], [3.2, -2.6]],
};

/** @type {Plan} */
const TALL = {
  pitch: 0.86,
  houses: { red: [-2.05, 0], pigs: [2.05, -0.2], cake: [-2.05, -6.2], bears: [2.05, -6], band: [-2.05, -12.2], feast: [2.05, -12.5] },
  spots: {
    start: [0, 3.8], low: [0.05, 2.2], mid: [-0.05, -4], high: [0, -10.2], red: [-2.2, 1.55], pigs: [0.95, 1.65],
    cake: [-2.2, -4.6], bears: [1.55, -4.5], band: [-2.2, -10.55], feast: [1.95, -11],
  },
  trails: [
    trail('start', 'low', [[0.35, 3]]),
    trail('low', 'mid', [[-0.35, 1], [-0.35, -0.3], [0.15, -1.7], [-0.25, -2.8]]),
    trail('mid', 'high', [[0.3, -5.6], [-0.3, -7.4], [0.25, -9]]),
    spur('low', 'red', [[-1, 2.15]]),
    spur('low', 'pigs', [[0.6, 1.8]]),
    spur('mid', 'cake', [[-1.1, -4.25]]),
    spur('mid', 'bears', [[0.8, -4.1]]),
    spur('high', 'band', [[-1.1, -10.35]]),
    spur('high', 'feast', [[0.9, -10.55]]),
  ],
  oaks: [[-3.5, -1.9, 0.6], [-2.2, -2.3, 0.65], [-1.05, -2, 0.5]],
  trees: [
    [-4.5, -0.4, 1, 0], [4.5, -1.4, 1.1, 2], [-4.7, -4.6, 1.2, 1], [4.6, -4.4, 1.1, 0], [-4.6, -8.4, 1.2, 2], [4.7, -8.6, 1.3, 1],
    [-4.8, -12.6, 1.3, 0], [4.8, -13, 1.2, 2], [-3.2, -15, 1.3, 1], [0.2, -14.6, 1.2, 0], [3.2, -15.4, 1.3, 2], [1.3, -8.4, 0.5, 2],
    [-1.2, -14, 1, 2], [-6, -2, 1.3, 1], [6, -6.8, 1.4, 0], [-6, -10.2, 1.4, 2], [6, -13.6, 1.5, 1], [-5.5, -16.6, 1.6, 0],
    [0.8, -17.6, 1.6, 1], [5.4, -17.6, 1.6, 0], [-2.4, -18, 1.5, 2], [2.6, -19.6, 1.6, 1], [-6.4, -19.6, 1.7, 1], [6.6, -20.6, 1.7, 2],
    [3.4, -2.9, 0.65, 3], [-3.6, -8.7, 0.7, 3], [1.5, -2.3, 0.45, 3], [-3.8, 5, 0.6, 3], [3.9, 4.6, 0.6, 3],
  ],
  owl: [-2.6, 3.7],
  wolf: [2.05, 3.55, -0.7],
  flies: [[-3.2, 2.9], [2.6, 3.1], [0.9, -5.6], [-0.9, -11.6]],
};

export const LAYOUTS = Object.freeze({ wide: walked(WIDE), tall: walked(TALL) });

/** Which layout a picture of this shape takes. @param {number} aspect width over height */
export const layoutFor = (aspect) => (aspect < 1 ? 'tall' : 'wide');
