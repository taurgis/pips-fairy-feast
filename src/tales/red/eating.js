/**
 * @file The cake on its plate: whole, then a piece to whoever eats it, two bites and gone.
 */

import { Vector3 } from 'three';
import { ease } from '../../render/figures/shapes.js';
import { cakeProps, RADIUS } from './cake-props.js';

/** When each of the two bites is taken, in seconds from when the piece sets off. */
const CHEWS = [1, 2.1];

/**
 * @param {import('three').Scene} scene
 * @param {{ pip: any, wolf: any, sound(name: string): void }} by
 */
export function eating(scene, { pip, wolf, sound }) {
  const cakeSet = cakeProps();
  const plate = cakeSet.object;
  plate.visible = false;
  scene.add(plate);
  let bites = [];
  const inPaw = new Vector3();
  const ahead = new Vector3();

  /** A whole cake on the plate, or no plate at all. */
  function cake(on) {
    plate.visible = on;
    bites = [];
    if (on) cakeSet.cut();
  }

  /** A piece of cake goes to whoever eats it: held a moment, two bites, gone. @param {number} i @param {any} [who] */
  function eat(i, who) {
    const piece = cakeSet.pieces[i];
    Object.assign(piece, { gone: true, target: true });
    const [x, z] = cakeSet.middle(i);
    // A wedge is drawn about the middle of the whole cake: this far off is its own middle.
    bites.push({ piece, who, t: 0, taken: 0, from: piece.slot.position.clone(), off: new Vector3(x * RADIUS * 0.6, 0.17, z * RADIUS * 0.6) });
    who?.do?.('eat');
    sound(who ? 'pop' : 'munch');
  }

  /** One piece on its way: to the paw of a person or the mouth of a fox, where it stays while it is eaten. */
  function chew(bite, dt) {
    const { piece, who } = bite;
    bite.t += dt;
    // A piece that is gone is not drawn any more.
    const shrink = (size) => {
      piece.slot.scale.setScalar(size);
      piece.slot.visible = size > 0.01;
    };
    if (!who) {
      shrink(Math.max(0.001, 1 - ease((bite.t - 0.45) / 0.35)));
      return;
    }
    const fox = who === pip || who === wolf;
    if (who === wolf) {
      // His painted mouth has no place of its own while it is shut: just before the hinge of his jaw.
      who.bones.jaw.getWorldPosition(inPaw).addScaledVector(who.group.getWorldDirection(ahead), 0.42);
      inPaw.y -= 0.24;
    } else (fox ? who.bones.mouth : who.arms[1].hand).getWorldPosition(inPaw);
    if (!fox) inPaw.y += 0.1;
    plate.worldToLocal(inPaw);
    const k = ease(bite.t / 0.6);
    const taken = CHEWS.filter((at) => bite.t >= at).length;
    if (taken > bite.taken) {
      bite.taken = taken;
      sound('munch');
      // One little hop for joy once it is all gone, and he stays where he sits; the wolf only looks happy.
      if (who === pip && taken === CHEWS.length) pip.hop(0.14);
      if (who === wolf && taken === CHEWS.length) wolf.feel('glad');
    }
    const size = Math.max(0.001, (1 - 0.45 * k) * [1, 0.62, 0.001][taken]);
    shrink(size);
    piece.slot.position.lerpVectors(bite.from, inPaw.addScaledVector(bite.off, -size), k);
    piece.slot.position.y += Math.sin(k * Math.PI) * 0.25;
  }

  return {
    cakeSet,
    plate,
    cake,
    eat,
    update(dt) {
      for (const bite of bites) chew(bite, dt);
      if (plate.visible) cakeSet.update(dt);
    },
  };
}
