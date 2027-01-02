/**
 * @file The body from the springs: trunk, head, arms, the legs that keep their feet on the ground, and
 * the face.
 */

import { show } from './bake.js';
import { clamp } from './shapes.js';

/** Lengths of thigh and shin, and of upper arm and forearm. */
export const BONE = { thigh: 0.22, shin: 0.21, upper: 0.2, fore: 0.19, hip: 0.5, side: 0.13 };

const { sin, cos, max, min, atan2, hypot, sqrt, acos, exp, PI } = Math;

/** As long as a leg is when it is all but straight. */
const REACH = BONE.thigh + BONE.shin - 0.004;

/** The hip and knee from where the foot has to be. */
function leg(l, x, y, z, toe) {
  const dy = -y;
  // A leg comes to its full length gently: near straight a knee would snap for a hair's breadth.
  const far = hypot(dy, z);
  const d = far < REACH - 0.02 ? far : REACH - 0.02 + 0.022 * (1 - exp(-(far - REACH + 0.02) / 0.022));
  const a = acos(clamp((BONE.thigh ** 2 + d * d - BONE.shin ** 2) / (2 * BONE.thigh * d), -1, 1));
  const k = PI - acos(clamp((BONE.thigh ** 2 + BONE.shin ** 2 - d * d) / (2 * BONE.thigh * BONE.shin), -1, 1));
  const h = -atan2(z, dy) - a;
  l.thigh.rotation.set(h, 0, x);
  l.shin.rotation.x = k;
  l.foot.rotation.x = -h - k + toe;
}
/**
 * The legs: each foot where it stands in the world (feet.js), folded on a seat, stretched out in bed. From
 * one to another they go over gently.
 */
function standing(b, self, { at, t, hop, live, hipY, s0, feet }) {
  const { position, rotation } = b.group;
  const s = sin(rotation.y);
  const c = cos(rotation.y);
  const lying = self.down;
  const seat = self.seated * (1 - lying);
  const air = hop > 0 ? min(1, hop * 14) : 0;
  const down = clamp(at.flop, 0, 1);
  const goals = feet.map((foot) => {
    const x = ((foot.x - position.x) * c - (foot.z - position.z) * s) / s0;
    const z = ((foot.x - position.x) * s + (foot.z - position.z) * c) / s0;
    const up = foot.side > 0 ? 0 : at.lift;
    return { side: x - foot.side, z: z - air * (foot.side > 0 ? -0.02 : 0.08) - up * 0.14, y: 0.045 + foot.y + air * (foot.side > 0 ? 0.03 : 0.08) + up * 0.17 };
  });
  // Hips no higher than a foot that stands can reach: that is the bob of a walk. Never much, and never at once.
  let need = 0;
  for (const goal of goals) {
    const stands = air ? 0 : clamp((0.1 - goal.y) / 0.05, 0, 1);
    need = max(need, stands * (hipY - goal.y - sqrt(max(0.05, REACH * REACH - goal.z * goal.z))));
  }
  self.low += clamp(min(need, 0.07) - self.low, -0.012, 0.012);
  const drop = self.low * (1 - seat) * (1 - lying) * (1 - down);
  b.body.position.y -= drop;
  b.legs.forEach((l, i) => {
    const goal = goals[i];
    leg(l, clamp((goal.side - at.hipX * 0.9) / 0.43, -0.35, 0.35), goal.y - (hipY - drop), goal.z, feet[i].toe + air * 0.5);
    // Folded on the seat, or straight in bed.
    const bend = (from, to) => from * (1 - seat) * (1 - lying) + to * seat;
    l.thigh.rotation.x = bend(l.thigh.rotation.x, -1.4 - self.curl * 0.65);
    l.thigh.rotation.z *= (1 - seat) * (1 - lying);
    l.shin.rotation.x = bend(l.shin.rotation.x, 1.35 + self.curl * 0.95 + sin(t * 1.6 + i) * 0.05 * live * (1 - self.curl));
    l.foot.rotation.x = bend(l.foot.rotation.x, 0);
    // Sat down hard: both legs out in front of him, a little apart.
    const out = (from, to) => from + (to - from) * down;
    l.thigh.rotation.x = out(l.thigh.rotation.x, -1.5);
    l.thigh.rotation.z = out(l.thigh.rotation.z, (i ? -1 : 1) * 0.25);
    l.shin.rotation.x = out(l.shin.rotation.x, 0.15);
    l.foot.rotation.x = out(l.foot.rotation.x, -0.35);
  });
}
/**
 * Puts the body where the springs are.
 * @param {any} b the bones @param {any} self the person
 * @param {Object} now what moves beside the springs
 */
export function pose(b, self, { at, t, hop, cape, swing, load, sz, blink, s0, feet }) {
  const live = self.calm ? 0 : 1;
  const breathe = sin(t * (self.asleep ? 1.5 : 2.3)) * live;
  const hipY = BONE.hip - 0.035 + at.hipY;
  const lying = self.down;
  const floor = clamp(at.flop, 0, 1);
  b.body.position.set(at.hipX, hipY * (1 - lying) * (1 - floor) + 0.16 * floor + hop, -hipY * lying);
  // A long skirt folds up over her lap when she sits, so that her shoes do not come through it.
  if (self.trails && !b.soft) {
    const out = 1 - self.seated * 0.25 + at.flare * 0.14;
    b.skirt.scale.set(out, 1 - self.seated * 0.3 - at.flare * 0.05, out);
    // Held up by the hem, so that what she stands on is seen.
    b.skirt.position.y = (b.skirt.userData.y ??= b.skirt.position.y) + at.hem * 0.14;
  }
  // Flat on her back: over about her heels, and her chin down so that her face is still seen.
  b.body.rotation.x = -1.5 * lying;
  const tall = 1 + at.tall;
  const thin = 1 / sqrt(max(0.5, tall));
  b.torso.scale.set(thin * (1 + breathe * 0.007), tall * (1 + breathe * 0.011), thin * (1 + breathe * 0.012));
  b.torso.rotation.set(at.pitch, at.twist, at.roll);
  if (!b.soft) b.skirt.rotation.set(
    // Held up, the front comes higher than the back.
    -at.pitch * 0.2 - clamp(sz * 0.05, -0.12, 0.12) * live - at.hem * 0.24,
    -at.twist * 0.6,
    -at.roll * 0.5 + cape.z * 0.4,
  );
  if (b.cloak) b.cloak.rotation.set(max(-0.05, cape.x) + max(0, -at.pitch) * 0.3, -at.twist * 0.3, cape.z);
  b.head.rotation.set(at.headP + lying * 0.75 + (self.asleep ? breathe * 0.03 : 0), at.headY, at.headR * (1 - lying * 0.5), 'YXZ');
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
  standing(b, self, { at, t, hop, live, hipY, s0, feet });
  b.spot.scale.set(0.5 * (1 - min(0.4, hop)), 0.42 * (1 - min(0.4, hop)), 1);
  // Face
  // Down fast and up slowly: the lid is on its way for two pictures, shut for three, and then opens.
  const lid = b.soft && blink < 0 && at.glee < 0.5 ? clamp(blink > -0.05 ? -blink / 0.05 : (blink + 0.24) / 0.12) : 0;
  const closed = at.lids > 0.6 || (b.soft ? lid > 0.8 : blink < 0 && at.glee < 0.5);
  const glad = !closed && at.glee > 0.5;
  show(b.shut, closed);
  show(b.glee, glad);
  for (const e of b.eyes) {
    const w = 1 + at.wide * 0.32;
    if (closed || glad) show(e, false);
    else e.scale.set(w, w * (1 - max(0, at.lids) * 0.6) * (1 - lid * 0.8), 1);
    if (b.soft) continue;
    e.position.x = (e.userData.x ??= e.position.x) + at.gazeX * 0.026;
    e.position.y = (e.userData.y ??= e.position.y) + at.gazeY * 0.02;
  }
  b.brows.forEach((br, i) => {
    br.position.y = 0.5 + at.brow * 0.035 + at.wide * 0.03;
    // Inner ends up is worried or sad; who is cross has them the other way, down to the nose.
    br.rotation.z = (i ? 1 : -1) * at.worry * (self.cross ? -0.4 : 0.4);
  });
  const open = clamp(at.mouth, 0, 1.3);
  const talking = open > 0.2;
  // Who is cross, and has a mouth for it, does not smile.
  const cross = Boolean(self.frown && self.cross);
  show(b.smile, !talking && !cross);
  if (self.frown) show(self.frown, !talking && cross);
  if (talking) b.mouth.scale.set(1.12 - open * 0.3 + at.glee * 0.35, max(0.4, open), 1);
  else show(b.mouth, false);
  b.smile.position.y = at.worry > 0.5 ? 0.008 : 0;
}
