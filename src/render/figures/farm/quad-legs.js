/**
 * @file The legs of an animal on four feet, each reaching from its hip to where its foot is (quad.js). A
 * foot on the ground stays on its spot in the world until it is lifted.
 */
import { Vector3 } from 'three';
import { gallop, two } from '../pig-legs.js';
import { clamp, ease } from '../shapes.js';

const { sin, cos, max } = Math;
const mix = (from, to, k) => from.map((v, i) => v + (to[i] - v) * k);

/**
 * @param {any} b the bones
 * @param {import('./quad.js').Measures} m
 * @param {number} s0 how big it is
 * @param {any[]} contacts what each foot remembers of the ground
 * @param {() => any} figure the animal: whether it rides, is calm, and where it stands
 */
export function quadLegs(b, m, s0, contacts, figure) {
  const joint = new Vector3();

  /**
   * A foot on the ground stays on that spot, also while the body turns over it; is it dragged further than a
   * leg reaches, it comes along. Lifted, it swings from where it was.
   * @returns {number[]} where the foot is, in the figure's own numbers
   */
  function pin(foot, { x, z, restZ, long, grounded, came }) {
    if (!foot.on || !grounded) {
      foot.pin = null;
      foot.aside = (foot.aside ?? 0) * 0.86;
      return [x + foot.aside, z];
    }
    const { position, rotation } = figure().group;
    const c = cos(rotation.y);
    const d = sin(rotation.y);
    const dx = foot.pin ? (foot.pin[0] - position.x) / s0 : 0;
    const dz = foot.pin ? (foot.pin[1] - position.z) / s0 : 0;
    let lx = c * dx - d * dz;
    let lz = d * dx + c * dz;
    // Further off than a step can bring it: the body was put somewhere else, and the foot starts afresh.
    if (!foot.pin || Math.abs(lx - x) > 0.35 || Math.abs(lz - restZ) > long + 0.15) [lx, lz] = [x + (foot.aside ?? 0), z];
    else [lx, lz] = [clamp(lx, x - 0.2, x + 0.2), clamp(lz, restZ - long, restZ + long)];
    foot.pin = [position.x + (c * lx + d * lz) * s0, position.z + (c * lz - d * lx) * s0];
    foot.aside = lx - x;
    // The step goes on from where the foot really is, also when it is let go.
    Object.assign(foot, { z: lz - restZ, left: lz - restZ, far: came });
    return [lx, lz];
  }

  /**
   * @param {{ phase: number, walking: number, trotting: boolean, lie: number, sit: number, up: number, t: number,
   *   came: number, at: Record<string, number> }} now how the body is at this moment
   */
  return function legs({ phase, walking, trotting, lie, sit, up, t, came, at }) {
    const self = figure();
    const live = self.calm ? 0 : 1;
    // Order of the legs: hind left, hind right, front left, front right.
    const offsets = trotting ? [0, 0.5, 0.5, 0] : [0, 0.5, 0.25, 0.75];
    const down = trotting ? 0.5 : 0.66;
    const reach = m.stride * down * 0.5;
    const near = self.riding ? 0.62 : 1;
    b.legs.forEach((leg, i) => {
      const front = i > 1;
      const s = i % 2 ? -1 : 1;
      const [x, y, z] = front ? m.shoulder : m.hip;
      const [a, c] = front ? m.fore : m.hind;
      joint.set(x * s, y, z).applyEuler(b.body.rotation).add(b.body.position);
      const k = gallop(phase, { land: offsets[i], down, from: reach, to: -reach, lift: m.lift * (trotting ? 1.4 : 1) }, walking, (contacts[i] ??= {}), came);
      const restZ = (z + (front ? 0.02 : -0.02)) * near + m.rest[2];
      const grounded = !self.riding && up <= 0 && sit < 0.05 && lie < 0.05 && self.group.position.y < 0.25;
      const [footX, footZ] = pin(contacts[i], { x: x * s * near, z: restZ + k.z, restZ, long: reach * 1.25, grounded, came });
      const footY = m.sole + k.y + up * 0.7;
      const [ux, uz, lx] = two(a, c, max(0.05, joint.y - footY), footZ - joint.z, front ? -1 : 1, (footX - joint.x) * (contacts[i].pin ? 1 : 0.9));
      let joints = [ux, uz, lx, -ux - lx + k.toe * (front ? 0.9 : 0.6) + k.y * 2.5];
      // Sitting: the hind legs fold with the knee forward and the front legs stand straight.
      if (!front && sit > 0) joints = mix(joints, [-1.45, -s * 0.25, 2.35, -0.9], ease(sit));
      if (lie > 0) joints = mix(joints, front ? [-1.5, -s * 0.12, -0.05, 1.5] : [-1.4, -s * 0.5, 2.6, -1.2], ease(lie));
      if (!front && at.kick > 0) joints = mix(joints, [1.35 + s * 0.12, -s * 0.1, 0.05, -0.4], at.kick);
      if (i === 2 && at.paw > 0) joints = mix(joints, [-1.3, 0.1, -0.35 + sin(t * 7) * 0.08 * live, 0.4], ease(clamp(at.paw, 0, 1)));
      // The other front paw too, for who drums.
      if (i === 3 && at.paw2 > 0) joints = mix(joints, [-1.3, -0.1, -0.35, 0.4], ease(clamp(at.paw2, 0, 1)));
      // Scratching behind the ear with the hind foot.
      if (i === 1 && at.scratch > 0) joints = mix(joints, [-2.35 + sin(t * 26) * 0.22 * live, -0.75, 1.5, -0.5], ease(clamp(at.scratch, 0, 1)));
      leg.upper.position.copy(joint);
      leg.upper.rotation.set(joints[0], 0, joints[1]);
      leg.lower.rotation.x = joints[2];
      // The skin bends round the knee by halves (hide.js).
      leg.knee.rotation.x = joints[2] * 0.5;
      leg.foot.rotation.x = joints[3];
    });
  };
}
