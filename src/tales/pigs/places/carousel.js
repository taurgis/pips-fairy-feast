/**
 * @file The merry-go-round of the fair: a pole with a striped roof and three arms, and from each arm two ropes
 * with a seat. The faster it turns, the further the seats swing out, and at the very end the riders pitch
 * forward and hang behind their own paws.
 */

import { BufferAttribute, Color, ConeGeometry, Group, Mesh } from 'three';
import { plainMaterial, actorInk } from 'pips-engine/look/materials.js';
import { ball, block, merge, rod, rope, solid } from '../../../render/figures/shapes.js';

/** Where it stands. */
export const POLE = Object.freeze([0.3, -0.7]);
/** How far out the arms reach, how high they are, and how long the ropes are. */
const REACH = 1.05;
const TOP = 2.45;
const HANG = 1.8;
/** How far the two ropes of a seat hang apart, each way: wide enough that none crosses a face. */
const APART = 0.45;
/** Three arms: one for each pig. */
export const SEATS = 3;

/** A roof of wedges in two colours, merged so that it is drawn at once. */
function roof() {
  const wedges = 12;
  const cones = Array.from({ length: wedges }, (_, k) => {
    const cone = new ConeGeometry(1.35, 0.7, 3, 1, false, (k / wedges) * Math.PI * 2, (Math.PI * 2) / wedges);
    cone.translate(0, TOP + 0.5, 0);
    const c = new Color(k % 2 ? '#fff2d8' : '#d8473f');
    const colours = new Float32Array(cone.attributes.position.count * 3);
    for (let v = 0; v < colours.length; v += 3) colours.set([c.r, c.g, c.b], v);
    cone.setAttribute('color', new BufferAttribute(colours, 3));
    return cone;
  });
  const shape = merge(cones);
  return new Group().add(new Mesh(shape, plainMaterial), new Mesh(shape, actorInk));
}

export function carousel() {
  const object = new Group();
  object.position.set(POLE[0], 0, POLE[1]);
  object.add(
    solid([
      rod([0, 0.1, 0], 0.62, 0.2, '#b9825a', { sides: 24 }),
      rod([0, TOP / 2 + 0.3, 0], 0.11, TOP + 0.6, '#f2c14e'),
    ]),
  );
  const wheel = new Group();
  object.add(wheel);
  wheel.add(roof(), solid([ball([0, TOP + 0.98, 0], 0.13, '#f2c14e'), rod([0, TOP + 0.1, 0], 0.3, 0.14, '#d8473f', { sides: 18 })]));

  // The spokes turn as one: merged, they are drawn at once.
  const spokes = [];
  const arms = Array.from({ length: SEATS }, (_, i) => {
    const arm = new Group();
    arm.rotation.y = (i / SEATS) * Math.PI * 2;
    wheel.add(arm);
    spokes.push(...[rod([0, TOP, REACH / 2], 0.06, REACH, '#f2c14e', { axis: 'z', sides: 8 }), ball([0, TOP, REACH], 0.1, '#d8473f')].map((part) => part.rotateY(arm.rotation.y)));
    /** Swings out from the end of the arm. In it +z is away from the pole and +x the way it turns. */
    const swing = new Group();
    swing.position.set(0, TOP, REACH);
    arm.add(swing);
    swing.add(
      solid([
        // A bar at the top, so that the ropes hang beside the rider from end to end.
        rod([0, -0.04, 0], 0.035, APART * 2 + 0.1, '#d8473f', { axis: 'z', sides: 8 }),
        ...[-APART, APART].map((z) => rope([[0, -0.04, z], [-0.03, -HANG * 0.5, z], [-0.06, -HANG, z]], 0.022, '#8a5c3b')),
        block([-0.06, -HANG - 0.05, 0], [0.34, 0.08, APART * 2 + 0.06], '#c9925a', 0.03),
      ]),
    );
    /** Where the rider holds on: it pitches forward about this point. */
    const grip = new Group();
    grip.position.set(0.1, -HANG + 0.55, 0);
    swing.add(grip);
    const holder = new Group();
    holder.position.set(-0.1, -0.55, 0);
    grip.add(holder);
    return { arm, swing, grip, holder };
  });
  wheel.add(solid(spokes));

  return {
    object,
    arms,
    /**
     * @param {number} phi how far round it is
     * @param {number} out how far the seats have swung out, in radians
     * @param {number} flat 0 sitting, 1 hanging flat behind the paws
     * @param {number} wave a slow swell so that no two hang alike
     */
    turn(phi, out, flat, wave = 0) {
      wheel.rotation.y = phi;
      for (const [i, a] of arms.entries()) {
        const k = Math.sin(wave + i * 2.1);
        a.swing.rotation.x = -out * (1 + k * 0.06);
        a.grip.rotation.z = -flat * (0.95 + k * 0.1);
      }
    },
  };
}
