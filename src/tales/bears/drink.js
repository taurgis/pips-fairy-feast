/**
 * @file Goldilocks drinks the small bowl empty: her hands go to it, bowl and hands go up together, she lowers
 * it and shows us her face, with porridge above her lip.
 */

import { Vector3 } from 'three';
import { onHead } from './kit.js';

/** Her arms: out to the bowl, at her mouth, and resting with it below her chin. */
const REACH = Object.freeze({ upLz: 0, upRz: 0, upLx: 0.95, upRx: 0.95, elL: 0.35, elR: 0.35 });
const SIP = Object.freeze({ upLz: -0.1, upRz: -0.1, upLx: 1.35, upRx: 1.35, elL: 1.45, elR: 1.45, headP: -0.06 });
const LOW = Object.freeze({ upLz: 0, upRz: 0, upLx: 0.6, upRx: 0.6, elL: 0.9, elR: 0.9, mouth: 0.25, glee: 1 });
/** Which way she faces to take it, and which way to show us. */
const TO_BOWL = -0.8;
/** How long it all takes. */
const LONG = 4.6;

const ease = (k) => k * k * (3 - 2 * k);
const clip = (k) => Math.max(0, Math.min(1, k));

/**
 * @param {any} S the tools of the sheet
 * @param {[number, number]} seat where she sits @param {number} high how high the seat is
 */
export function drink(S, seat, high) {
  const { cast, goud, things, sound } = S;
  const bowl = things.bowls.b3;
  const table = bowl.position.clone();
  const hands = [new Vector3(), new Vector3()];
  const grip = new Vector3();
  const lips = new Vector3();
  /** Where the bowl is while she has it: between her hands, and tipped to her lips as far as `sip`. */
  function held(took, sip) {
    goud.group.updateWorldMatrix(true, true);
    goud.arms.forEach((arm, i) => arm.hand.getWorldPosition(hands[i]));
    grip.addVectors(hands[0], hands[1]).multiplyScalar(0.5);
    grip.y -= 0.07;
    lips.set(...onHead(goud, [0.02, 0.08, 0.56]));
    grip.lerp(lips, sip * 0.85);
    bowl.position.copy(table).lerp(grip, took);
    // The far rim comes up.
    const yaw = goud.group.rotation.y;
    bowl.quaternion.setFromAxisAngle(hands[0].set(Math.cos(yaw), 0, -Math.sin(yaw)), -1.05 * sip);
  }

  cast.veil.hide();
  cast.seat(seat[0], seat[1], high, 0, TO_BOWL, 'hang');
  goud.want = { ...REACH };
  goud.look([table.x, table.y, table.z]);
  sound('soft');
  let full = true;
  // The arc only counts the time: there is nothing of its own to move.
  cast.arc({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, LONG, 0.0001, (k) => {
    const t = k * LONG;
    if (t > 2.9 && goud.want.mouth !== LOW.mouth) {
      goud.want = { ...LOW };
      goud.look(null);
      cast.seat(seat[0], seat[1], high, 0, -0.15, 'hang');
      sound('giggle');
    } else if (t > 1.05 && t <= 2.9 && goud.want.elL !== SIP.elL) {
      goud.want = { ...SIP };
      sound('gulp');
    }
    const sip = t < 2.9 ? ease(clip((t - 1.15) / 0.5)) : 1 - ease(clip((t - 2.9) / 0.45));
    if (t > 2.2 && full) {
      full = false;
      bowl.userData.left(0);
    }
    held(ease(clip((t - 0.55) / 0.4)), sip);
    // Porridge on her lip, for all to see.
    things.moustache.visible = t > 2.9;
    things.moustache.position.set(...onHead(goud, [0.005, 0.25, 0.46]));
    goud.head.getWorldQuaternion(things.moustache.quaternion);
    things.moustache.scale.setScalar(goud.group.scale.x);
  });
}
