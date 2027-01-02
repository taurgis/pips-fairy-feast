/** @file Where things are in grandmother's room, and what the pages there begin with. */

import { DOOR } from './places/room.js';

/** Where the wolf sits in bed: x, z, which way, and how high. */
export const BED = [-2.7, -1.95, 0.1, 0.75];
/** Where he is when he lies back: further down the bed, so that his head comes on the pillow. */
export const DOWN = [-2.7, -0.95, 0.1, 1];
/** About where his tummy is then, for who looks at it and who jumps out of it. */
export const TUMMY = [-2.68, 1.6, -1.15];
/** How round he is after one gulp and after two. */
export const ONE = 1;
export const TWO = 1.22;
/** In the doorway, and a step inside it. */
export const DOORWAY = [DOOR, -2.95];
export const INSIDE = [DOOR - 0.35, -1.6];

/** @param {import('./set.js').Toolbox} S */
export function inRoom(S) {
  const { go, wolf, red, basket, places, cast } = S;
  const { belly } = wolf;
  const here = places.room;
  return {
    inBed(capped) {
      go.wolf.put(BED[0], BED[1], BED[2], BED[3]);
      wolf.cap(capped);
      here.cover(cast.lumps.sitting, 0, true);
    },
    indoors(night = 0) {
      here.door(0, true);
      here.entry(0, true);
      here.night(night, true);
    },
    /** Flat on his back against the pillow, tummy up, asleep. */
    snoring(stones = 0) {
      go.wolf.put(DOWN[0], DOWN[1], DOWN[2], DOWN[3]);
      wolf.cap(true);
      wolf.doze(true);
      wolf.lie(true, true);
      belly.stones(stones);
      here.cover(cast.lumps.lying(stones), 0, true);
    },
    /** The basket that Little Red Riding Hood let go of, with the three flowers still in it. */
    dropped() {
      red.held = null;
      for (const i of [0, 1, 2]) basket.flower(i);
      basket.removeFromParent();
      red.group.parent.add(basket);
      // Its round bottom reaches 18 cm under its own middle: it stands on the rug, not in it.
      basket.position.set(-0.45, 0.2, 0.95);
      // The hand had turned it with her arm; on the floor it stands upright.
      basket.rotation.set(0, 0.5, 0);
    },
  };
}
