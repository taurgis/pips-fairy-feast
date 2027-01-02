/**
 * @file The donkey with the lute and the dog at the drum: where each instrument stands against its player, and
 * where a paw is while it strums or beats. The page and the game both go by these.
 */

import { Vector3 } from 'three';
import { BAND } from './spots.js';

/** The lute in the donkey's own numbers, and how big it is against him: it leans on his chest, neck over his shoulder. */
const LUTE = Object.freeze({ x: 0.28, y: 0.05, z: 0.62, size: 0.74, tilt: -0.22, roll: 0.5, turn: -0.3 });
/** The drum between the dog's front paws, and small enough that a paw reaches its skin. */
const DRUM = Object.freeze({ z: 0.54, size: 0.48 });
/** Height of the drum's skin above its foot, in the drum's own numbers. */
const SKIN = 0.52;

/** A spot in somebody's own numbers, on the ground of the stage. */
function beside([x, z, turn], ox, oz) {
  const c = Math.cos(turn);
  const s = Math.sin(turn);
  return [x + ox * c + oz * s, z - ox * s + oz * c];
}

const drumFoot = beside(BAND.dog, 0, DRUM.z);

/** The drum's skin, where dust and rings start. */
export const DRUM_SKIN = Object.freeze([drumFoot[0], SKIN * DRUM.size, drumFoot[1]]);
/** Where notes start: beside the player's head and a little behind, so that none lies over a face. */
export const LUTE_NOTES = Object.freeze([BAND.donkey[0] - 0.65, 1.4, BAND.donkey[1] - 0.15]);
export const DRUM_NOTES = Object.freeze([drumFoot[0] - 0.5, 0.45, drumFoot[1] - 0.2]);

/** Leans the lute against the donkey and stands the drum between the dog's paws. @param {ReturnType<typeof import('./cast.js').createCast>} cast */
export function instruments(cast) {
  const { lute, drum } = cast.items;
  const [lx, lz] = beside(BAND.donkey, LUTE.x, LUTE.z);
  cast.drop(lute.object, [lx, LUTE.y, lz]);
  lute.object.rotation.set(LUTE.tilt, BAND.donkey[2] + LUTE.turn, LUTE.roll, 'YXZ');
  lute.object.scale.setScalar(LUTE.size);
  cast.drop(drum.object, [drumFoot[0], 0, drumFoot[1]]);
  drum.object.scale.setScalar(DRUM.size);
}

const at = new Vector3();
/** A point on the front of the lute, `x` across and `y` up in its own numbers, in the world. */
export function onLute(cast, x, y) {
  const { object } = cast.items.lute;
  object.updateWorldMatrix(true, false);
  return object.localToWorld(at.set(x, y, 0.16)).toArray();
}

/** A stroke `since` seconds after it began, over `long`: 0, up to 1 in the middle, and 0 again. */
const stroke = (since, long) => (since >= 0 && since < long ? Math.sin((Math.PI * since) / long) : 0);

/** The donkey's front leg is before the strings, and goes down across them. */
export const strumPaw = (since) => 1 - 0.42 * stroke(since, 0.4);
/** A paw of the dog is raised over the drum, and comes down on its skin. */
export const beatPaw = (since) => 1 - 0.3 * stroke(since, 0.26);
