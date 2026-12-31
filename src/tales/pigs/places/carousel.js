/**
 * @file The merry-go-round of the fair: a pole with a striped roof and three arms, and from each arm two ropes
 * with a seat. The faster it turns, the further the seats swing out, and at the very end the riders pitch
 * forward and hang behind their own paws.
 */

import { BufferAttribute, Color, ConeGeometry, Group, Mesh } from 'three';
import { plainMaterial, actorInk } from 'pips-engine/look/materials.js';
import { ball, block, rod, rope, solid } from '../../../render/figures/shapes.js';

/** Where it stands. */
export const POLE = Object.freeze([0.3, -0.7]);
/** How far out the arms reach, how high they are, and how long the ropes are. */
const REACH = 1.2;
const TOP = 2.75;
const HANG = 2.15;
/** Three arms: one for each pig. */
export const SEATS = 3;

/** A roof of wedges in two colours. */
function roof() {
  const g = new Group();
  const wedges = 12;
  for (const [i, colour] of [[0, '#d8473f'], [1, '#fff2d8']]) {
    for (let k = i; k < wedges; k += 2) {
      const cone = new ConeGeometry(1.5, 0.75, 3, 1, false, (k / wedges) * Math.PI * 2, (Math.PI * 2) / wedges);
      cone.translate(0, TOP + 0.5, 0);
      const c = new Color(colour);
      const colours = new Float32Array(cone.attributes.position.count * 3);
      for (let v = 0; v < colours.length; v += 3) colours.set([c.r, c.g, c.b], v);
      cone.setAttribute('color', new BufferAttribute(colours, 3));
      g.add(new Mesh(cone, plainMaterial), new Mesh(cone, actorInk));
    }
  }
  return g;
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

  const arms = Array.from({ length: SEATS }, (_, i) => {
    const arm = new Group();
    arm.rotation.y = (i / SEATS) * Math.PI * 2;
    wheel.add(arm);
    arm.add(solid([rod([0, TOP, REACH / 2], 0.06, REACH, '#f2c14e', { axis: 'z', sides: 8 }), ball([0, TOP, REACH], 0.1, '#d8473f')]));
    /** Swings out from the end of the arm. In it +z is away from the pole and +x the way it turns. */
    const swing = new Group();
    swing.position.set(0, TOP, REACH);
    arm.add(swing);
    swing.add(
      solid([
        rope([[0, 0, -0.06], [-0.04, -HANG * 0.55, -0.3], [-0.06, -HANG, -0.4]], 0.018, '#8a5c3b'),
        rope([[0, 0, 0.06], [-0.04, -HANG * 0.55, 0.3], [-0.06, -HANG, 0.4]], 0.018, '#8a5c3b'),
        block([-0.06, -HANG - 0.05, 0], [0.34, 0.08, 0.84], '#c9925a', 0.03),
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
