/**
 * @file Where the two hind trotters of an upright pig stand. A trotter on the ground stays where it is, in the
 * room and not on the pig, until it is lifted: so nothing slides in a start, a stop or a turn, and a pig that
 * has half a pace to go steps sideways or backward.
 */

import { Vector3 } from 'three';
import { PIG } from './pig-legs.js';
import { clamp, ease } from './shapes.js';

const { sin, max, min, hypot, PI, abs, atan2 } = Math;

/** How far a trotter may trail from where it belongs before it is lifted, standing and walking. */
const SETTLE = 0.045;
const STRIDE = 0.02;
/** And so far that it may not wait for the other one. */
const FAR = 0.2;
/** How high it comes off the ground. */
const LIFT = 0.07;

/**
 * @param {{ group: import('three').Object3D, legs: { s: number }[] }} b
 * @param {number} [hipX] how far apart the legs hang
 * @param {number} [slow] how much longer than a pig's a step takes
 * @param {number} [lift] how high a trotter comes off the ground
 */
export function steps(b, hipX = PIG.hipX, slow = 1, lift = LIFT) {
  const feet = b.legs.map((l) => ({ s: l.s, at: new Vector3(), from: new Vector3(), to: new Vector3(), u: 1, long: 0.16 }));
  const here = new Vector3();
  const was = new Vector3(NaN);
  const speed = new Vector3();
  const v = new Vector3();
  let turned = 0;
  let spin = 0;

  /** Where a trotter belongs under the pig as it stands now, a little ahead if it is on the way. */
  const rest = (foot, ahead, out) => b.group.localToWorld(out.set(hipX * foot.s, 0, 0)).addScaledVector(speed, ahead);

  return {
    /**
     * @param {number} dt @param {boolean} free whether it stands on its two trotters on level ground
     * @param {number} shift how far the hips have moved to one side
     * @returns {{ x: number, z: number, y: number }[]} each trotter from under its hip, in the pig's own numbers
     */
    update(dt, free, shift) {
      b.group.updateWorldMatrix(true, false);
      b.group.getWorldPosition(here);
      const turn = b.group.rotation.y;
      const scale = b.group.scale.x;
      const gone = Number.isFinite(was.x) ? here.distanceTo(was) : Infinity;
      const fresh = !free || gone > 0.5;
      if (dt > 0 && !fresh) {
        v.copy(here).sub(was).divideScalar(dt);
        v.y = 0;
        speed.lerp(v, min(1, dt * 14));
        spin = atan2(sin(turn - turned), Math.cos(turn - turned)) / dt;
      }
      if (fresh) {
        speed.set(0, 0, 0);
        spin = 0;
      }
      if (dt > 0 || fresh) {
        was.copy(here);
        turned = turn;
      }
      const going = hypot(speed.x, speed.z);
      for (const f of feet) {
        if (fresh) {
          rest(f, 0, f.at);
          f.u = 1;
          continue;
        }
        if (f.u >= 1) continue;
        f.u = min(1, f.u + dt / f.long);
        rest(f, f.long / 2, f.to);
        // Up first, then over, then down: it does not scrape along the ground.
        f.at.lerpVectors(f.from, f.to, ease((f.u - 0.15) / 0.7));
      }
      if (!fresh && dt > 0) {
        const busy = feet.some((f) => f.u < 1);
        const moving = going > 0.12 || abs(spin) > 0.6;
        let worst = null;
        let off = 0;
        for (const f of feet) {
          if (f.u < 1) continue;
          const far = f.at.distanceTo(rest(f, f.long / 2, v)) / scale;
          if (far > off) [worst, off] = [f, far];
        }
        if (worst && (off > FAR || (!busy && off > (moving ? STRIDE : SETTLE)))) {
          worst.u = 0;
          worst.long = clamp(0.19 - going * 0.05, 0.11, 0.19) * slow;
          worst.from.copy(worst.at);
        }
      }
      return feet.map((f) => {
        v.copy(f.at);
        b.group.worldToLocal(v);
        return {
          x: clamp(v.x - hipX * f.s - shift, -0.12, 0.12),
          z: clamp(v.z, -0.17, 0.17),
          y: f.u < 1 ? max(0, sin(PI * f.u)) ** 0.6 * lift : 0,
        };
      });
    },
  };
}
