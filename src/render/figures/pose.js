/**
 * @file The body from the springs: trunk, head, arms, the legs that keep their feet on the ground, and
 * the face.
 */

import { show } from './bake.js';
import { clamp, ease } from './shapes.js';

/** Lengths of thigh and shin, and of upper arm and forearm. */
export const BONE = { thigh: 0.22, shin: 0.21, upper: 0.2, fore: 0.19, hip: 0.5, side: 0.13 };

const { sin, max, min, atan2, hypot, sqrt, acos, floor, PI } = Math;
/** A step: this much of it a foot stands on the ground. */
const DOWN = 0.6;
const frac = (v) => v - floor(v);

/** The hip and knee from where the foot has to be. */
function leg(l, x, y, z, toe) {
  const dy = -y;
  const d = min(BONE.thigh + BONE.shin - 0.002, hypot(dy, z));
  const a = acos(clamp((BONE.thigh ** 2 + d * d - BONE.shin ** 2) / (2 * BONE.thigh * d), -1, 1));
  const k = PI - acos(clamp((BONE.thigh ** 2 + BONE.shin ** 2 - d * d) / (2 * BONE.thigh * BONE.shin), -1, 1));
  const h = -atan2(z, dy) - a;
  l.thigh.rotation.set(h, 0, x);
  l.shin.rotation.x = k;
  l.foot.rotation.x = -h - k + toe;
}
/**
 * Puts the body where the springs are.
 * @param {any} b the bones @param {any} self the person
 * @param {Object} now what moves beside the springs
 */
export function pose(b, self, { at, t, hop, cape, swing, load, sz, blink, far, gait, stride, s0, feet }) {
  const live = self.calm ? 0 : 1;
  const breathe = sin(t * (self.asleep ? 1.5 : 2.3)) * live;
  const hipY = BONE.hip - 0.035 + at.hipY;
  b.body.position.set(at.hipX, hipY + hop, 0);
  const tall = 1 + at.tall;
  const thin = 1 / sqrt(max(0.5, tall));
  b.torso.scale.set(thin * (1 + breathe * 0.007), tall * (1 + breathe * 0.011), thin * (1 + breathe * 0.012));
  b.torso.rotation.set(at.pitch, at.twist, at.roll);
  b.skirt.rotation.set(
    -at.pitch * 0.2 - clamp(sz * 0.05, -0.12, 0.12) * live,
    -at.twist * 0.6,
    -at.roll * 0.5 + cape.z * 0.4,
  );
  if (b.cloak) b.cloak.rotation.set(max(-0.05, cape.x) + max(0, -at.pitch) * 0.3, -at.twist * 0.3, cape.z);
  b.head.rotation.set(at.headP + (self.asleep ? breathe * 0.03 : 0), at.headY, at.headR, 'YXZ');
  b.loose.forEach(({ object }, i) => object.rotation.set(swing[i].x, 0, swing[i].z));
  b.arms.forEach(({ upper, fore, s }) => {
    const a = s > 0 ? 'L' : 'R';
    upper.rotation.set(-at[`up${a}x`], 0, s * at[`up${a}z`], 'XZY');
    fore.rotation.set(-max(0.02, at[`el${a}`]), 0, -s * at[`tw${a}`]);
  });
  // What she holds hangs straight down and swings.
  if (self.held) {
    self.held.rotation.set(at.upLx + max(0.02, at.elL) - at.pitch + load.x, PI / 2, load.z, 'XYZ');
  }
  const f = far / (stride * s0);
  const reach = (stride * DOWN) / 2;
  b.legs.forEach((l, i) => {
    if (self.sit) {
      l.thigh.rotation.set(-1.4, 0, 0);
      l.shin.rotation.x = 1.35 + sin(t * 1.6 + i) * 0.04 * live;
      l.foot.rotation.x = 0;
      return;
    }
    const ph = frac(f + i / 2 + DOWN / 2);
    let z = 0;
    let y = 0;
    let toe = 0;
    if (ph < DOWN) {
      const u = ph / DOWN;
      z = reach - 2 * reach * u;
      toe = max(0, u - 0.75) * 1.5;
      y = max(0, u - 0.75) * 0.1;
    } else {
      const u = (ph - DOWN) / (1 - DOWN);
      z = -reach + 2 * reach * ease(u);
      y = sin(PI * u) * 0.1;
      toe = 0.5 * (1 - u) - 0.3 * u * (1 - u) * 2;
    }
    const air = hop > 0 ? min(1, hop * 14) : 0;
    const up = feet[i].up * 0.05;
    leg(
      l,
      (-at.hipX * 0.9) / 0.43,
      0.045 + y * gait + up - hipY - air * 0.0 + (air ? air * 0.05 * (i ? 1.6 : 0.6) : 0),
      z * gait - air * (i ? 0.08 : -0.02),
      toe * gait + air * 0.5,
    );
  });
  b.spot.scale.set(0.5 * (1 - min(0.4, hop)), 0.42 * (1 - min(0.4, hop)), 1);
  // Face
  const closed = at.lids > 0.6 || (blink < 0 && at.glee < 0.5);
  const glad = !closed && at.glee > 0.5;
  show(b.shut, closed);
  show(b.glee, glad);
  for (const e of b.eyes) {
    const w = 1 + at.wide * 0.32;
    if (closed || glad) show(e, false);
    else e.scale.set(w, w * (1 - max(0, at.lids) * 0.6), 1);
    e.position.x = (e.userData.x ??= e.position.x) + at.gazeX * 0.026;
    e.position.y = (e.userData.y ??= e.position.y) + at.gazeY * 0.02;
  }
  b.brows.forEach((br, i) => {
    br.position.y = 0.5 + at.brow * 0.035 + at.wide * 0.03;
    br.rotation.z = (i ? 1 : -1) * -at.worry * 0.4;
  });
  const open = clamp(at.mouth, 0, 1.3);
  const talking = open > 0.2;
  show(b.smile, !talking);
  if (talking) b.mouth.scale.set(1.12 - open * 0.3 + at.glee * 0.35, max(0.4, open), 1);
  else show(b.mouth, false);
  b.smile.position.y = at.worry > 0.5 ? 0.008 : 0;
}
