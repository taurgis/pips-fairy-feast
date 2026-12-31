/**
 * @file The scent of the cake, as a thin waving ribbon from Pip to the bed, with little cakes and paw prints
 * along it. It goes the way he has to go, and under the rug where he has to go under it.
 */

import { BufferAttribute, BufferGeometry, CatmullRomCurve3, DoubleSide, Group, Mesh, MeshBasicMaterial, Vector3 } from 'three';
import { bake } from '../../render/figures/bake.js';
import { ball, flat, solid } from '../../render/figures/shapes.js';

/** Where Pip goes, sniff by sniff. It passes in front of her, not through her. */
export const TRAIL = [
  [1.25, 0.95],
  [0.75, 1.5],
  [0.05, 1.42],
  [-0.8, 1.38],
  [-0.95, 1],
];
const HIGH = 0.6;
const STEPS = 90;
const MARKS = 9;

export function scentTrail() {
  const curve = new CatmullRomCurve3(TRAIL.map(([x, z]) => new Vector3(x, HIGH, z)), false, 'centripetal');
  const at = new Float32Array((STEPS + 1) * 6);
  const index = [];
  for (let i = 0; i < STEPS; i += 1) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(at, 3));
  geometry.setIndex(index);
  const ribbon = new Mesh(geometry, new MeshBasicMaterial({ color: '#c8ec7a', transparent: true, opacity: 0.85, side: DoubleSide, depthWrite: false }));
  ribbon.frustumCulled = false;
  const marks = new Group();
  const all = Array.from({ length: MARKS }, (_, i) => {
    const one = new Group();
    one.add(solid(i % 2 === 0
      ? [ball([0, 0, 0], [0.08, 0.055, 0.06], '#d9984f'), ball([0, 0.05, 0], [0.065, 0.035, 0.05], '#fff3e2'), ball([0, 0.085, 0], 0.022, '#d8262f')]
      : [ball([0, -0.01, 0], [0.045, 0.04, 0.02], '#8a5a34'), ...[-0.05, 0, 0.05].map((x) => ball([x, 0.045 - Math.abs(x) * 0.25, 0], 0.02, '#8a5a34'))], i % 2 === 0 ? [] : [flat([0, -0.01, 0.022], [0.02, 0.018, 0.005], '#a9744a')]));
    marks.add(one);
    return one;
  });
  const tree = bake(marks);
  const bones = all.map(tree.bone);
  const object = new Group();
  object.add(ribbon, tree.object);
  object.visible = false;
  let t = 0;
  const p = new Vector3();
  const side = new Vector3();
  const d = new Vector3();
  /** The point of the way at `u`, waving. */
  const wave = (u, out) => {
    curve.getPointAt(u, out);
    curve.getTangentAt(u, d);
    side.set(-d.z, 0, d.x).normalize();
    out.addScaledVector(side, Math.sin(u * 17 - t * 3) * 0.1 * Math.min(1, u * 5));
    out.y += Math.sin(u * 23 - t * 4.2) * 0.09 - 0.1 * u;
    return out;
  };
  return {
    object,
    /** Where the ribbon is at part `u`. */
    point: (u) => wave(u, p).toArray(),
    /**
     * Draws it from part `from` to the end, or nothing at 1.
     * @param {number} dt @param {boolean} calm @param {number} from @param {number} [beat] the next one beats
     */
    update(dt, calm, from, beat = 0) {
      if (!calm) t += dt;
      for (let i = 0; i <= STEPS; i += 1) {
        const u = from + (1 - from) * (i / STEPS);
        wave(Math.min(1, u), p);
        // Thin at both ends, and thicker nearer the bed.
        const w = (0.014 + 0.03 * u) * Math.min(1, i / 8) * Math.min(1, (STEPS - i) / 6) * (from >= 1 ? 0 : 1);
        at.set([p.x, p.y + w, p.z, p.x, p.y - w, p.z], i * 6);
      }
      geometry.attributes.position.needsUpdate = true;
      bones.forEach((bone, i) => {
        const u = (i + 0.7) / (MARKS + 0.4);
        wave(u, p);
        bone.position.set(p.x, p.y + 0.14 + (calm ? 0 : Math.sin(t * 2 + i * 1.3) * 0.04), p.z);
        bone.rotation.z = calm ? 0 : Math.sin(t * 1.4 + i) * 0.25;
        const near = beat > 0 && Math.abs(u - from - 0.15) < 0.12 ? Math.abs(Math.sin(beat * 7)) * 0.6 : 0;
        bone.scale.setScalar(u < from ? 0.00001 : 0.85 + u * 0.35 + near);
      });
    },
  };
}
