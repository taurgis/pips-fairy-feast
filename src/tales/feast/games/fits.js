/**
 * @file It fits: slide the slipper to her foot. Near it, it goes on by itself and clicks, and light runs from
 * her foot upwards.
 */

import { Vector3 } from 'three';
import { show } from '../../../render/figures/bake.js';
import { clamp, shows, spot, timers } from '../../../render/stage/kit.js';
import { finger } from './finger.js';

/** How near, in room units on the floor, the slipper goes on by itself. */
const NEAR = 0.45;

/** @param {import('../set.js').Stage} stage */
export function fitsAct({ theatre, cast, sound }) {
  const { pip, cinders, prince, tall, small } = cast.actors;
  const slipper = cast.items.slipper;
  const clock = timers();
  const hand = finger();
  let on = false;
  let after = -1;
  let t = 0;
  /** Where the slipper goes: on the floor under her foot. */
  let FOOT = [0, 0.02, 0];

  /** Her brown shoe comes off and lies beside her, and the foot is in glass. */
  function worn() {
    slipper.visible = false;
    show(cinders.glassR, true);
    const [shoe] = cast.items.shoes;
    shoe.visible = true;
    shoe.position.set(FOOT[0], 0, FOOT[2]);
    shoe.rotation.y = -0.6;
    cast.arc(shoe.position, { x: FOOT[0] - 0.42, y: 0, z: FOOT[2] + 0.12 }, 0.45, 0.3);
  }

  function fit() {
    if (on) return;
    on = true;
    hand.up();
    cast.arc(slipper.position, { x: FOOT[0], y: FOOT[1], z: FOOT[2] }, 0.45, 0.12, (k) => {
      // Toe first, the way her foot points.
      slipper.rotation.y = cinders.group.rotation.y + (1 - k) * Math.PI * 2;
      if (k < 1) return;
      worn();
      sound('click');
      after = 0;
      cast.spark([FOOT[0], 0.15, FOOT[2] + 0.1], 14, 1.2);
      // The light runs up from her foot.
      for (let i = 1; i <= 5; i += 1) {
        clock.later(i * 0.18, () => {
          cast.spark([FOOT[0], 0.1 + i * 0.22, FOOT[2] - i * 0.06], 7, 0.6);
          sound(`tune${i}`);
        });
      }
      clock.later(0.9, () => {
        // She beams, and the prince forgets to shut his mouth.
        cinders.want = { glee: 1, brow: 0.6 };
        prince.want = { mouth: 0.8, wide: 0.5, brow: 0.8 };
        cinders.do('big');
        prince.do('gasp');
        tall.do('gasp');
        small.do('gasp');
      });
    });
  }

  const foot = () => [FOOT[0], 0.1, FOOT[2]];

  return {
    get steps() {
      return on ? 1 : 0;
    },
    get done() {
      return after >= 2.2;
    },
    start() {
      const at = cinders.legs[1].foot.getWorldPosition(new Vector3());
      FOOT = [at.x, 0.02, at.z];
      theatre.box(0.1, 0.9, 4.8, 2.8, [0, 0.9, 3.5, 3.8]);
      theatre.slant(0.32);
      slipper.visible = true;
      slipper.scale.setScalar(1.4);
      cast.arc(slipper.position, { x: FOOT[0] + 0.85, y: 0.02, z: FOOT[2] + 0.35 }, 0.7, 0.4);
      cinders.look([FOOT[0], 0, FOOT[2] + 0.3]);
    },
    touch(px, py, down) {
      if (on) return false;
      if (down) {
        hand.down(px, py);
        return true;
      }
      if (!hand.held || !hand.move(px, py)) return false;
      const at = theatre.atDepth(px, py, FOOT[2]);
      slipper.position.set(clamp(at[0], -2, 2.4), clamp(at[1], 0.02, 1.2), FOOT[2] + 0.05);
      if (Math.abs(slipper.position.x - FOOT[0]) < NEAR && slipper.position.y < 0.45) fit();
      return true;
    },
    lift() {
      const held = hand.up();
      if (!held || on) return;
      const toe = spot(theatre, foot(), 0.6);
      const it = spot(theatre, [slipper.position.x, 0.1, slipper.position.z], 0.5);
      if (held.tap) {
        // A tap on the slipper or on her foot is enough.
        if (Math.hypot(held.lx - toe.x, held.ly - toe.y) < toe.r * 1.5 || Math.hypot(held.lx - it.x, held.ly - it.y) < it.r * 1.5) fit();
        return;
      }
      // Let go on the way, it drops softly to the floor and lies there.
      cast.arc(slipper.position, { x: slipper.position.x, y: 0.02, z: FOOT[2] + 0.05 }, 0.4, 0, (k) => {
        if (k < 1) return;
        sound('clink');
        cast.spark([slipper.position.x, 0.15, slipper.position.z], 5, 0.4);
      });
    },
    step: fit,
    byItself: fit,
    coach() {
      if (on || hand.held) return null;
      const from = spot(theatre, [slipper.position.x, 0.12, slipper.position.z], 0.4);
      const to = spot(theatre, foot(), 0.4);
      return { kind: 'drag', at: [from], to: { x: to.x, y: to.y } };
    },
    help() {
      shows(pip, foot(), sound);
      cast.spark([FOOT[0], 0.2, FOOT[2]], 8, 0.5);
    },
    update(dt) {
      t += dt;
      clock.update(dt);
      if (after >= 0) after += dt;
      if (!on && !hand.held && t % 0.8 < dt) cast.spark([slipper.position.x, 0.25, slipper.position.z], 4, 0.4);
    },
    stop() {
      clock.clear();
      hand.up();
    },
  };
}
