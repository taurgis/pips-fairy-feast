/** @file Out of doors in the night, for pages 10 to 12: the pumpkin with its light, and the cock up on the roof. */

import { RIDGE } from './places/yard.js';
import { LANTERN } from './spots.js';

/** The pumpkin with its light and the face the child cut, set down somewhere. */
export function lantern(cast, face, [x, y, z], size = 0.72) {
  cast.drop(cast.items.lantern, [x, y, z]);
  cast.items.lantern.scale.setScalar(size);
  cast.face(face);
}

/**
 * The house from outside, its window broken and its lamp out, with the cock asleep on the roof: where he
 * has been all night. Whoever was indoors is not seen.
 * @param {{ cast: any, places: any, kept: { face: number[] } }} stage
 */
export function onTheRoof({ cast, places, kept }) {
  const { yard } = places;
  yard.reset('night');
  yard.window.reset(true);
  yard.ate(true);
  yard.lit(false);
  for (const actor of Object.values(cast.actors)) /** @type {any} */ (actor).group.visible = false;
  for (const thing of [cast.items.match.object, cast.items.sack, cast.items.scrap, cast.items.flower, ...cast.items.shadows]) thing.visible = false;
  cast.drop(cast.items.stump, [LANTERN[0], 0, LANTERN[1]]);
  lantern(cast, kept.face, [LANTERN[0], 0.46, LANTERN[1]]);
  const cock = cast.actors.cock;
  cast.go.cock.put(RIDGE[0], RIDGE[2], 0.2, RIDGE[1]);
  cock.group.visible = true;
  cock.asleep = true;
  cock.settle();
}
