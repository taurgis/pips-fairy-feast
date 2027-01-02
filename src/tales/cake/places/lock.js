/**
 * @file The locks on the door of the cage: a plate with a bolt and a latch, a chain across, and a tiny bow
 * of ribbon. They hang there from the moment the door is shut on Hansel; as they give way they fall to the
 * floor and stay.
 */

import { Group } from 'three';
import { ball, loop, plank as block, rod, rope, solid } from '../../../render/figures/shapes.js';
import { bake } from '../../../render/figures/bake.js';

const IRON = '#59636b';

/** The four locks, each about the point it goes by, about the middle of the plate. */
function parts() {
  const plate = solid([block([0, 0, 0], [0.56, 0.56, 0.1], IRON, 0.1), ...[-1, 1].flatMap((x) => [-1, 1].map((y) => ball([x * 0.2, y * 0.2, 0.06], 0.035, '#8b98a2'))), ball([0, 0, 0.06], [0.11, 0.11, 0.03], '#2a2224')]);
  const chain = new Group();
  chain.add(solid(Array.from({ length: 6 }, (_, i) => loop([i * 0.13, -Math.sin((i / 5) * Math.PI) * 0.1, 0], 0.085, 0.024, '#8b98a2', { rot: [i % 2 ? 1.1 : 0, 0, 0] }))));
  chain.position.set(-0.78, -0.06, 0.02);
  const bolt = new Group();
  bolt.add(solid([rod([0, 0, 0], 0.055, 0.5, '#8b98a2', { axis: 'x' }), ball([-0.16, 0.1, 0.02], 0.065, IRON), block([0.14, 0, -0.03], [0.1, 0.18, 0.08], IRON, 0.02)]));
  bolt.position.set(0.5, 0.46, 0.04);
  const latch = new Group();
  latch.add(solid([block([0.2, 0, 0], [0.5, 0.11, 0.06], '#c9925a', 0.03), ball([0, 0, 0.04], 0.055, IRON)]));
  latch.position.set(-0.62, -0.42, 0.04);
  const bow = new Group();
  bow.add(solid([
    ...[-1, 1].map((s) => rope([[0, 0, 0], [s * 0.16, 0.1, 0.02], [s * 0.18, -0.06, 0.02], [0, 0, 0]], 0.028, '#e2455a', 14)),
    ...[-1, 1].map((s) => rope([[0, 0, 0], [s * 0.06, -0.12, 0.02], [s * 0.12, -0.2, 0.02]], 0.024, '#e2455a', 8)),
    ball([0, 0, 0.02], 0.045, '#c9382f'),
  ]));
  bow.position.set(0.52, -0.38, 0.05);
  // The bolt and the latch are screwed to the plate, and go where it goes.
  plate.add(bolt, latch);
  return { plate, chain, bolt, latch, bow };
}

/** @param {readonly number[]} at where the middle of the plate hangs */
export function lock(at) {
  const made = parts();
  const root = new Group();
  root.add(made.plate, made.chain, made.bow);
  root.position.set(at[0], at[1], at[2]);
  // One picture; the locks are bones of it.
  const baked = bake(root);
  const bones = Object.fromEntries(Object.entries(made).map(([name, part]) => [name, baked.bone(part)]));
  const homes = Object.values(bones).map((bone) => ({ bone, at: bone.position.clone(), turn: bone.rotation.clone() }));
  return {
    object: baked.object,
    at,
    ...bones,
    /** Every lock shut again, where it hangs. */
    reset() {
      baked.object.visible = true;
      baked.object.position.set(at[0], at[1], at[2]);
      for (const home of homes) {
        home.bone.position.copy(home.at);
        home.bone.rotation.copy(home.turn);
        home.bone.scale.setScalar(1);
      }
    },
  };
}
