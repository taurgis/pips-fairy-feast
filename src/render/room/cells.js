/** @file Where each painted thing is on `public/wood/indoors.webp`: `[x, y, width, height]` in pixels. Written by the painter in `tools/wood`: do not edit. */

export const SIZE = [1024, 1628];

/** @type {Record<string, number[]>} */
export const INDOORS = {
  child: [0, 0, 220, 270],
  mill: [230, 0, 270, 210],
  clock: [510, 0, 150, 300],
  posy: [670, 0, 220, 200],
  shelf: [0, 310, 470, 250],
  herbs: [480, 310, 540, 250],
  rug: [0, 570, 1020, 640],
  sun: [0, 1220, 560, 400],
  under: [570, 1220, 256, 128],
};
