/**
 * @file The hunter, built like the others of this tale: a short coat with a shoulder cape and a belt, a hat with
 * a brass band and a feather, and a friendly beard.
 */

import { beard } from '../../render/figures/face.js';
import { loft, strand } from '../../render/figures/loft.js';
import { person } from '../../render/figures/person.js';
import { block, solid } from '../../render/figures/shapes.js';

const COAT = '#4f7a3a';
const CAPELET = '#44692f';
const HAT = '#3b5a30';
const BEARD = '#8a5a34';
const LEATHER = '#5a3b28';
const BRASS = '#d9a550';

/** A soft crown that goes over all his hair, a brim, a band and a feather. */
const hat = () => [
  loft([
    { y: 1.0, z: -0.06, rx: 0.06 }, { y: 0.975, z: -0.05, rx: 0.25, rz: 0.24 }, { y: 0.88, z: -0.035, rx: 0.4, rz: 0.39 },
    { y: 0.76, z: -0.02, rx: 0.462, rz: 0.45, tilt: -0.06 }, { y: 0.66, z: -0.015, rx: 0.47, rz: 0.458, tilt: -0.1 },
  ], HAT, { around: 24, steps: 2, least: 12 }),
  loft([
    { y: 0.69, z: -0.015, rx: 0.455, rz: 0.445, tilt: -0.1 }, { y: 0.665, z: -0.01, rx: 0.58, rz: 0.575, tilt: -0.12 },
    { y: 0.64, z: -0.01, rx: 0.59, rz: 0.585, tilt: -0.12 }, { y: 0.63, z: -0.015, rx: 0.44, rz: 0.43, tilt: -0.11 },
  ], HAT, { around: 26, steps: 1, least: 14 }),
  loft([
    { y: 0.765, z: -0.02, rx: 0.466, rz: 0.455, tilt: -0.07 }, { y: 0.745, z: -0.02, rx: 0.484, rz: 0.473, tilt: -0.08 },
    { y: 0.705, z: -0.018, rx: 0.488, rz: 0.477, tilt: -0.09 }, { y: 0.685, z: -0.016, rx: 0.472, rz: 0.46, tilt: -0.1 },
  ], BRASS, { around: 26, steps: 1, least: 14 }),
  strand([[0.44, 0.73, -0.04], [0.53, 0.92, -0.1], [0.48, 1.1, -0.24]], 0.075, '#e07b2c', { flat: 0.28, steps: 7, sides: 8, from: [0, 0.9, 0] }),
];

export const hunter = () => person({
  height: 1.34, skin: '#f7cfae', dress: COAT, short: true, socks: '#8a6a4a', shoes: LEATHER, hair: BEARD,
  build: 'man', style: 'short', shawl: CAPELET, belt: LEATHER, cuff: CAPELET, headSize: 0.88, chin: 0.05, bigger: 1.18,
  face: { size: 0.82, iris: '#4a3520', jaw: 0.1, thick: 1.5, nose: 1.3, brow: BEARD },
  cut: { hem: 0.04 },
  wear: { head: [...beard(BEARD), ...hat()] },
  manner: { quick: 0.95, stride: 0.84, out: 0.1 },
  // The buckle of his belt, cut for the coat as it hangs.
  also: ({ torso, fall }) => {
    const [x, y, z] = fall.at(0, 0.06, 0.03);
    torso.add(solid([
      block([x, y, z], [0.085, 0.075, 0.025], BRASS, 0.012),
      block([x, y, z + 0.012], [0.036, 0.03, 0.008], LEATHER, 0.003),
    ]));
    return {};
  },
});
