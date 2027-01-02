/**
 * @file The house of cake in its clearing: a roof of biscuits, a door that opens, and pieces that come
 * off. Flowers at its feet, the deep wood round it.
 */

import { Group } from 'three';
import { createLand } from '../../../render/land/land.js';
import { reseed } from '../../../render/scenery.js';
import { cakeHouse, HOUSE, LARGE } from './cake-house.js';

export const HOME_Z = -0.6;
/** Where somebody stands in the doorway, and on the path before it. */
export const DOOR = Object.freeze([HOUSE.door * LARGE, HOME_Z + HOUSE.front * LARGE - 0.35]);
export const STEP = Object.freeze([HOUSE.door * LARGE, HOME_Z + HOUSE.front * LARGE + 0.7]);

export function sweet() {
  reseed(289);
  const g = new Group();
  const land = createLand({
    far: 'deep',
    path: [[STEP[0], STEP[1] - 0.5], [-0.8, 2], [0.2, 3.4], [1.2, 5.5], [1.8, 9]],
    wide: 0.55,
    // No grass through the floor of the house.
    mown: [[0, HOME_Z - 0.75, 2.5, 1.4]],
    trees: [[-5.4, -2.4, 1.1], [5.2, -2, 1.2, 'beech'], [-3.6, -4.8, 1.3, 'fir'], [3.4, -4.8, 1.2, 'blue'], [7.6, -4, 1], [-8, -3, 1.1, 'lime'], [0, -7.5, 1.2, 'fir']],
    bushes: [[-4.2, -0.8, 0.9], [4.1, -0.5, 0.85], [-5.8, 1.6, 0.75], [6, 1.4, 0.8]],
    more: [[-3.3, 0.9, 1, 'pinks'], [3.2, 0.7, 1, 'blues'], [3.9, 1.5, 1, 'daisy'], [-4, 1.9, 1, 'bells'], [-4.6, 3.8, 1, 'verge'], [4.8, 3.8, 1, 'verge']],
    free: [[0, HOME_Z, 2.8, 1.8], [0, 1.8, 2.2, 1.4]],
    shade: [[0, HOME_Z + 0.2, 6]],
  });
  g.add(land.group);
  const house = cakeHouse();
  house.group.position.z = HOME_Z;
  g.add(house.group);
  const { door, shutter, knob, tile, morsels } = house;
  /** Where the loose pieces sit, to put them back. */
  const home = [tile, shutter, knob, morsels.gretel.piece, morsels.hans.piece].map((piece) => ({ piece, parent: piece.parent, at: piece.position.clone(), turn: piece.rotation.clone(), size: piece.scale.clone() }));
  return {
    group: g,
    land,
    house,
    /** Puts every piece back, and the door to. @param {'day'|'dawn'|'night'} [light] */
    reset(light = 'day') {
      land.light(light);
      door.rotation.y = 0;
      house.bite.visible = true;
      for (const { piece, parent, at, turn, size } of home) {
        parent.add(piece);
        piece.position.copy(at);
        piece.rotation.copy(turn);
        piece.scale.copy(size);
        piece.visible = true;
      }
      for (const { gap } of Object.values(morsels)) gap.visible = false;
    },
    /** What was eaten on the page before is gone. */
    eaten() {
      for (const { piece } of home) piece.visible = false;
      for (const { gap } of Object.values(morsels)) gap.visible = true;
    },
    update(t, calm) {
      land.update(t, calm);
    },
  };
}
