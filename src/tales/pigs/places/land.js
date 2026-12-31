/** @file The butterflies that the places out of doors share. What grows there is in `render/land`. */

import { butterflies } from 'pips-engine/world/life/butterflies.js';

export function flutterers() {
  const fly = butterflies({ spots: [[-3.2, -1], [3.4, -1.2], [2.8, -0.6]], kinds: [0, 2], size: 0.55, seed: 4 });
  fly.object.position.z = 0.8;
  return fly;
}
