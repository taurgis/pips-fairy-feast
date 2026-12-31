/** @file The butterflies that the places out of doors share. What grows there is in `render/land`. */

import { butterflies } from 'pips-engine/world/life/butterflies.js';

export function flutterers() {
  const fly = butterflies({ spots: [[-3.4, -1.1], [3.6, -1], [3, -0.4]], kinds: [1, 2], size: 0.55, seed: 9 });
  fly.object.position.z = 0.8;
  return fly;
}
