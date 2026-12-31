/** @file The three pigs in the wood: before their tale each before his own house, after it at the three windows. */

import { Group } from 'three';
import { actorInk } from 'pips-engine/look/materials.js';
import { pig, PIGS } from '../figures/pig.js';
import { setDetail } from '../figures/shapes.js';
import { BEFORE, WINDOWS } from './houses/pigs.js';

/** How large they are beside the little houses; at a window only the head is seen. */
const SIZE = 0.72;
const AT_WINDOW = 0.64;
/** From a pig's feet to the middle of his head, when he is 1 large. */
const HEAD = 0.95;

/**
 * They stand a few dozen pixels high here, so they are made more coarsely than in the tale, and without an
 * ink line on the lighter qualities, as the houses are.
 *
 * @param {{ calm(): boolean, preset?: 'high'|'balanced'|'saver' }} world
 */
export function piggies({ calm, preset = 'high' }) {
  const group = new Group();
  setDetail(preset === 'high' ? 'balanced' : 'far');
  const all = PIGS.map((look) => pig(look));
  setDetail(preset);
  for (const one of all) {
    group.add(one.group);
    if (preset !== 'high') one.group.traverse((part) => {
      if (/** @type {any} */ (part).material === actorInk) part.visible = false;
    });
  }
  let wait = 2;
  let turn = 0;

  return {
    group,
    all,
    /** @param {number[]} house `[x, z]` of their house @param {'before'|'after'} look */
    place(house, look) {
      all.forEach((one, i) => {
        const size = PIGS[i].scale * (look === 'after' ? AT_WINDOW / 0.9 : SIZE);
        one.group.scale.setScalar(size);
        if (look === 'after') {
          const [x, y, z] = WINDOWS[i];
          // His body is inside the wall, his head looks out.
          one.group.position.set(house[0] + x, y - HEAD * size, house[1] + z - 0.1);
          one.group.rotation.set(0, 0, 0);
        } else {
          const [x, z, face] = BEFORE[i];
          one.group.position.set(house[0] + x, 0, house[1] + z);
          one.group.rotation.set(0, face, 0);
        }
        // What lies on the ground under him is not seen through a wall.
        one.spot.visible = look === 'before';
        one.calm = calm();
        one.settle();
      });
    },
    /** @param {number} dt */
    update(dt) {
      const still = calm();
      wait -= dt;
      if (wait <= 0 && !still) {
        // Now and then one of them roots, listens or waves.
        all[turn % 3].do(['root', 'listen', 'wave'][Math.floor(turn / 3) % 3]);
        turn += 1;
        wait = 3.4;
      }
      for (const one of all) {
        one.calm = still;
        one.update(dt);
      }
    },
  };
}
