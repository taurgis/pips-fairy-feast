/** @file Where each painted thing is on `public/wood/land.webp`: `[x, y, width, height]` in pixels. Written by the painter in `tools/wood`: do not edit. */

/** @type {Record<string, number[]>} */
export const LAND = {
  deep: [0, 0, 2048, 620],
  hills: [0, 620, 2048, 330],
  trunk: [0, 950, 330, 700],
  trunk2: [330, 950, 260, 700],
  bough: [600, 950, 720, 330],
  verge: [600, 1290, 640, 170],
  cloud: [600, 1470, 440, 190],
  cloud2: [1050, 1470, 330, 140],
  dapple: [1330, 950, 420, 200],
  canopy: [1330, 1160, 710, 480],
};
