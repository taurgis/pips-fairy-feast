/** @file The trunk of a person of one piece and what is worn on it: neck, skirt or coat, apron, shawl and cape. */

import { Group } from 'three';
import { apronCut, bowShape, capeCut, sash, skirtCut, trunkRings } from './body.js';
import { loft } from './loft.js';
import { laid, placed, solid } from './shapes.js';

const { max, min, cos } = Math;

/** What lies round the neck, from the neck itself to a collar and a shawl. */
const neck = (skin) => loft([{ y: 0.94, rx: 0.07 }, { y: 0.86, rx: 0.074 }, { y: 0.79, rx: 0.08 }, { y: 0.74, rx: 0.09 }], skin, { around: 10, steps: 1, least: 7 });
const collarCut = (colour) => loft([{ y: 0.772, rx: 0.088, rz: 0.088 }, { y: 0.79, rx: 0.108, rz: 0.106 }, { y: 0.758, rx: 0.15, rz: 0.136 }, { y: 0.74, rx: 0.145, rz: 0.128 }], colour, { around: 16, steps: 1, least: 9 });
const shawlCut = (colour) => loft(
  [{ y: 0.79, rx: 0.1, rz: 0.1 }, { y: 0.765, rx: 0.145, rz: 0.13 }, { y: 0.69, rx: 0.245, rz: 0.185 }, { y: 0.58, rx: 0.268, rz: 0.205 }, { y: 0.545, rx: 0.262, rz: 0.2 }, { y: 0.56, rx: 0.2, rz: 0.15 }],
  colour, { around: 22, steps: 1, least: 12, fold: (a, k) => 1 + 0.03 * k * cos(a * 8) },
);

/** The seat of the trousers under a short coat, that hangs on the hips. */
const seat = (shape, colour) => loft([{ y: 0.2, rx: shape.hips * 0.96, rz: shape.hips * shape.deep }, { y: 0.06, rx: shape.hips * 1.0, rz: shape.hips * shape.deep * 1.02 }, { y: -0.03, rx: shape.hips * 0.9, rz: shape.hips * 0.7 }, { y: -0.07, rx: shape.hips * 0.5, rz: shape.hips * 0.4 }], colour, { around: 14, steps: 1, least: 8 });

/** A cape that hangs from the neck, with a bone half way down for its end. */
function cloakOf(torso, colour) {
  const cloak = placed(new Group(), 0, 0.735, -0.02);
  const train = placed(new Group(), 0, -0.3, -0.22);
  cloak.add(train);
  cloak.userData.follow = (_x, y) => {
    const k = max(0, min(1, (-0.12 - y) / 0.42));
    const top = max(0, min(1, (y + 0.16) / 0.14));
    return [[torso, top], [cloak, (1 - top) * (1 - k)], [train, (1 - top) * k]];
  };
  cloak.add(solid(capeCut(colour)));
  torso.add(cloak);
  return { cloak, train };
}

/**
 * Puts the clothes of the trunk on `torso`.
 * @param {Group} torso @param {ReturnType<typeof import('./body.js').skeleton>} more
 * @param {any} o the options of `person()`, with `shape` of BUILD, and `skin` and `sock` ready to paint
 * @returns {{ skirt: Group, fall: any, cloak: Group | null, train: Group | null }} `fall`: the cut of the skirt
 */
export function clothe(torso, more, { shape, skin, sock, dress, short, gown, collar, belt, tie, apron, shawl, cape, cut, wear }) {
  const rings = trunkRings(shape, short ? 0.24 : -0.02);
  const skirt = new Group();
  skirt.userData.follow = more.skirt;
  torso.add(skirt);
  torso.add(solid([
    loft(rings, dress, { around: 16, steps: 2, least: 9 }),
    neck(skin),
    ...(collar ? [collarCut(collar)] : []),
    ...(wear?.torso ?? []),
  ], wear?.stitched));
  let fall;
  if (short) {
    // The seat of his trousers, and the coat that flares over it.
    more.pelvis.add(solid([seat(shape, sock)]));
    fall = skirtCut({ top: 0.36, hem: 0.1, waist: shape.waist + 0.004, wide: shape.hips * 1.22, deep: shape.deep + 0.04 + shape.belly * 2, belly: shape.belly, n: 6, fold: 0.018, bell: 0.2, ...cut });
  } else {
    fall = skirtCut({ top: 0.37, hem: gown ? -0.06 : -0.03, waist: shape.waist + 0.002, wide: gown ? 0.34 : 0.4, deep: shape.deep + 0.03, ...cut });
  }
  skirt.add(solid(fall.cloth(dress)));
  if (belt) torso.add(laid([sash(fall, shape, belt, short ? 0.34 : 0.375)]));
  if (tie) torso.add(laid(bowShape([0, 0.735, 0.15], tie)));
  if (apron) {
    const { low, high } = apronCut(fall, shape, rings, apron);
    skirt.add(laid(low));
    torso.add(laid(high));
  }
  if (shawl) torso.add(solid([shawlCut(shawl)]));
  const { cloak, train } = cape ? cloakOf(torso, cape) : { cloak: null, train: null };
  return { skirt, fall, cloak, train };
}
