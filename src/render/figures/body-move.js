/**
 * @file What goes along with the joints of a person of one piece: the bones halfway that keep an elbow round,
 * the hips that turn against the chest, a skirt that is pushed by the knees and falls back later, hands that
 * trail and close, and what swings at the end of a cape or a braid.
 */

import { Quaternion } from 'three';
import { clamp } from './shapes.js';
import { hips } from './gait.js';

const { max, min, abs, PI } = Math;
const NONE = new Quaternion();

/** A spring that is pulled to `to`: `hz` beats a second, `damp` 1 does not overshoot. */
function pull(o, to, hz, damp, dt) {
  const w = hz * 2 * PI;
  // In small steps, so that a slow picture does not make it jump.
  for (let left = dt; left > 1e-5; left -= 1 / 120) {
    const d = min(left, 1 / 120);
    o.v += (w * w * (to - o.x) - 2 * damp * w * o.v) * d;
    o.x += o.v * d;
  }
  return o.x;
}
const still = () => ({ x: 0, v: 0 });

/** @param {any} b the bones of skeleton() in body.js @returns what pose.js calls for every picture */
export function flesh(b) {
  const cloth = b.drapes.map(() => ({ upper: still(), lower: still(), back: still(), side: still() }));
  const wrists = b.limbs.map(still);
  const curls = b.limbs.map(still);
  const tips = b.tips.map(() => ({ x: still(), z: still() }));
  const train = still();
  const was = { elbow: [0, 0], arm: [0, 0] };
  const pace = still();
  let turned = NaN;
  return {
    bones: b,
    /**
     * What a body of weight does besides: it leans into a start and back in a stop, the head goes first in a
     * turn, and who stands puts her weight on one leg.
     */
    ask(W, self, { dt, g, sz, shift, live, turn }) {
      if (dt <= 0) return;
      if (Number.isNaN(turned)) turned = turn;
      const spin = clamp((((turn - turned + PI * 3) % (2 * PI)) - PI) / dt, -5, 5);
      turned = turn;
      pull(pace, sz, 1.6, 1, dt);
      // Who speeds up is ahead of her own pace, and who stops is behind it.
      W.pitch += clamp((sz - pace.x) * 0.24, -0.16, 0.2) * live;
      W.headP -= clamp((sz - pace.x) * 0.14, -0.1, 0.12) * live;
      W.headY += clamp(spin * 0.13, -0.4, 0.4);
      W.twist += clamp(spin * 0.05, -0.16, 0.16);
      if (g > 0.1 || self.sit || self.asleep || self.lying) return;
      W.hipX += 0.022 * shift * live;
      W.roll -= 0.035 * shift * live;
      W.headR += 0.03 * shift * live;
    },
    /** Nothing swings on a new page. */
    settle() {
      turned = NaN;
      for (const o of [pace, ...cloth.flatMap(Object.values), ...wrists, ...curls, ...tips.flatMap(Object.values), train]) o.x = o.v = 0;
    },
    /**
     * @param {any} p the joints of the person, placed for this picture @param {any} self
     * @param {{ at: any, dt: number, sz: number, sx: number, gait: number, f: number, cape: any, swing: any[] }} now
     */
    go(p, self, { at, dt, sz, sx, gait, f, cape, swing }) {
      const live = self.calm ? 0 : 1;
      const up = (1 - self.down) * (1 - self.seated);
      // The hips stay behind when the chest leans or turns. The side of the leg that stands is the higher one.
      const walk = hips(f, gait * up);
      const weight = (1 - gait) * at.hipX * 2.2;
      b.pelvis.rotation.set(at.pitch * 0.3, at.twist * 0.35 * (1 - gait) + walk.yaw, at.roll * -0.2 + walk.roll + weight * up, 'YXZ');
      b.limbs.forEach((l, i) => {
        const { upper, fore } = p.arms[i];
        l.yoke.quaternion.copy(NONE).slerp(upper.quaternion, 0.5);
        l.bend.quaternion.copy(NONE).slerp(fore.quaternion, 0.5);
        // Halfway bones keep the bend as thick as the limb; this keeps its outside round as well.
        l.bend.scale.setScalar(1 + 0.1 * min(2, -fore.rotation.x));
        // The wrist is late: it trails the forearm, and is straight again when that stands still.
        const bent = -fore.rotation.x - upper.rotation.x;
        const quick = dt > 0 ? clamp((bent - was.arm[i]) / dt, -9, 9) : 0;
        was.arm[i] = bent;
        const held = (i === 0 && self.held) || self.grips?.[i];
        l.wrist.rotation.x = pull(wrists[i], held ? 0 : clamp(quick * 0.055, -0.42, 0.42) * live - 0.05, 3.2, 0.55, dt);
        // Fingers are a little bent at rest, open in a wave or a wide gesture, and close round what is held.
        const open = clamp(at[i ? 'upRz' : 'upLz'] - 0.5 + abs(upper.rotation.x) * 0.5, 0, 1);
        l.fingers.rotation.z = -l.s * pull(curls[i], held ? 1.35 : 0.5 - open * 0.55, 3.5, 0.8, dt);
      });
      b.shanks.forEach((l, i) => {
        l.knee.quaternion.copy(NONE).slerp(p.legs[i].shin.quaternion, 0.5);
        l.knee.scale.setScalar(1 + 0.08 * min(2, p.legs[i].shin.rotation.x));
      });
      const back = clamp(sz * 0.07, -0.16, 0.16) * live;
      // One cloth hangs over both legs, so each half goes along a little with the other.
      const both = (p.legs[0].thigh.rotation.x + p.legs[1].thigh.rotation.x) / 2;
      b.drapes.forEach((d, i) => {
        const o = cloth[i];
        const { thigh, shin } = p.legs[i];
        const hip = thigh.rotation.x + (both - thigh.rotation.x) * 0.35 * (1 - self.seated);
        const knee = shin.rotation.x;
        const lean = at.pitch * 0.3;
        // In a step there is room for the knee inside the skirt, and it only gives; who sits has it over her lap.
        // A short one already reaches out over the lap when it is lifted a little, and would stand up if it went on.
        const lap = clamp((-hip - 0.55) / 0.5, 0, 1) * (b.brief ? 1 - 0.85 * self.seated : 1);
        const room = b.wide ? 0.3 : 0.42 + 0.58 * lap;
        // The cloth hangs, and is late; but a knee that comes forward takes it along at once.
        const ahead = pull(o.upper, hip * 0.55 * room + back - lean - at.hem * 0.5, 2, 0.45, dt);
        d.upper.rotation.x = min(ahead, hip * 0.82 * room - lean * 0.5);
        // Below the knee it hangs straight down again from there.
        const fall = pull(o.lower, -d.upper.rotation.x * (0.75 + 0.25 * self.seated) + back, 1.8, 0.62, dt);
        d.lower.rotation.x = clamp(fall, -0.06, 1.5);
        // Behind, a leg that goes back pushes it out.
        const heel = hip + knee * 0.55;
        d.back.rotation.x = max(pull(o.back, max(0, heel) * 0.6 + back - lean, 2, 0.45, dt), heel * 0.75 * room - 0.08) * (1 - self.seated * 0.8);
        const out = pull(o.side, clamp(-sx * 0.1, -0.15, 0.15) * live + d.s * (at.flare * 0.22 + abs(at.hipX) * 0.1), 1.9, 0.4, dt);
        d.upper.rotation.z = out + thigh.rotation.z * 0.6;
        d.back.rotation.z = d.upper.rotation.z;
      });
      if (b.train) b.train.rotation.x = clamp(pull(train, cape.x * 1.3 + (sz * 0.05) * live, 1.15, 0.28, dt) - cape.x * 0.35, -0.12, 0.9);
      b.tips.forEach((tip, i) => {
        const s = swing[i];
        tip.rotation.set(clamp(pull(tips[i].x, s.x * 1.2, 1.5, 0.2, dt) - s.x * 0.5, -0.7, 0.7), 0, clamp(pull(tips[i].z, s.z * 1.2, 1.5, 0.2, dt) - s.z * 0.5, -0.7, 0.7));
      });
      // The eye stays where it is, and what looks is in it.
      b.pupils.forEach((pupil) => {
        pupil.position.x = (pupil.userData.x ??= pupil.position.x) + at.gazeX * 0.017;
        pupil.position.y = (pupil.userData.y ??= pupil.position.y) + at.gazeY * 0.018;
      });
    },
  };
}
