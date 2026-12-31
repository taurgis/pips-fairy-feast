/** @file Where each painted thing is on `public/wood/things.webp`: `[x, y, width, height]` in pixels. Written by the painter in `tools/wood`: do not edit. */

export const SIZE = 2048;

/** @type {Record<string, number[]>} */
export const CELLS = {
  old: [0, 0, 440, 480],
  beech: [440, 0, 340, 460],
  birch: [780, 0, 280, 460],
  oak: [1060, 0, 420, 440],
  lime: [1480, 0, 380, 440],
  blue: [0, 480, 360, 440],
  fir: [360, 480, 270, 440],
  apple: [630, 480, 360, 380],
  fir2: [990, 480, 230, 330],
  bells: [1220, 480, 130, 210],
  mist: [1350, 480, 500, 170],
  reeds: [1850, 480, 140, 160],
  bush: [0, 920, 190, 150],
  bush2: [190, 920, 190, 150],
  roses: [380, 920, 190, 150],
  fern: [570, 920, 230, 150],
  log: [800, 920, 260, 130],
  daisy: [1060, 920, 130, 110],
  pinks: [1190, 920, 130, 110],
  blues: [1320, 920, 130, 110],
  toads: [1450, 920, 130, 110],
  rocks: [1580, 920, 180, 110],
  grass: [1760, 920, 110, 90],
};
