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
/** Grandmother in her chair: x, z, which way, and how high. */
export const CHAIR = [2.9, -0.68, -0.4, 0.02];

/** @param {import('./set.js').Toolbox} S */
export function inRoom(S) {
  const { go, wolf, red, basket, places, cast } = S;
  const { belly } = wolf;
  const here = places.room;
  /** The basket out of anybody's hand, upright at a place. Its round bottom reaches 18 cm under its middle. */
  function stand(at, turn) {
    red.held = null;
    basket.removeFromParent();
    red.group.parent.add(basket);
    basket.position.set(at[0], at[1], at[2]);
    basket.rotation.set(0, turn, 0);
    basket.visible = true;
  }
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
      stand([-0.45, 0.2, 0.95], 0.5);
      for (const i of [0, 1, 2]) basket.flower(i);
    },
    stand,
  };
}
