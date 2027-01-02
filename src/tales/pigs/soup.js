/**
 * @file The morning after the turnips: a bowl of soup with a spoon for each window of the stone house, and
 * before the door all that is left of the turnip, its leaves and a curl of peel.
 */

import { Group } from 'three';
import { ball, rod, rope, solid } from '../../render/figures/shapes.js';
import { turnip } from './turnip.js';

/** A blue bowl, flat on top, with the soup in it and the spoon standing out. */
export function bowl() {
  const object = new Group();
  object.add(solid(
    [
      ball([0, 0, 0], [0.13, 0.09, 0.13], '#5b8fc9', (v) => {
        if (v.y > 0) v.y *= 0.08;
      }),
      rod([0.12, 0.05, 0.02], 0.012, 0.17, '#a86f45', { rot: [0, 0, -0.9] }),
      ball([0.19, 0.105, 0.02], [0.024, 0.032, 0.018], '#a86f45'),
    ],
    [ball([0, 0.008, 0], [0.105, 0.012, 0.105], '#f0c95c'), ball([-0.035, 0.018, 0.03], [0.03, 0.006, 0.03], '#fbf3e2')],
  ));
  return object;
}

/** What is not in the pot: the cut-off leaves, lying, and the peel in a curl. */
export function scraps() {
  const object = new Group();
  const { leaves } = turnip(0.34, 3);
  leaves.position.set(0, 0.04, 0);
  leaves.rotation.set(-1.45, 0, 0.7);
  leaves.scale.setScalar(0.75);
  const curl = Array.from({ length: 12 }, (_, i) => {
    const a = i * 0.75;
    const r = 0.17 - i * 0.008;
    return [0.4 + Math.cos(a) * r, 0.035 + Math.sin(i * 1.3) * 0.015 + i * 0.002, 0.1 + Math.sin(a) * r];
  });
  object.add(leaves, solid([rope(curl, 0.032, '#9a4f8f', 30)]));
  return object;
}
