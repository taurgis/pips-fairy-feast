/** @file What Cinderella does by herself on the first pages: crying, scrubbing and ironing, as poses of her own. */

import { Vector3 } from 'three';
import { TABLE } from './places/hearth.js';

/** @param {import('./set.js').Toolbox} S */
export function chores(S) {
  const { cinders, go, cast, later, L, sound } = S;

  /** Crying as the page opens: her face in both hands, her shoulders going, and tears from under them. */
  function cry() {
    const want = { worry: 1, lids: 0.9, mouth: 0.5, headP: 0.44, pitch: 0.3, upLx: 1.55, upRx: 1.55, elL: 0.15, elR: 0.15, upLz: -0.2, upRz: -0.2 };
    cinders.want = want;
    cinders.settle();
    const hand = new Vector3();
    let t = 0;
    let drop = 0;
    cast.posed((dt) => {
      t += dt;
      want.pitch = 0.3 + Math.abs(Math.sin(t * 7)) * 0.06;
      if (t < drop) return;
      drop = t + 0.22;
      cast.actors.cinders.hand.getWorldPosition(hand);
      cast.fx.tears.emit({ at: [hand.x + 0.04 + Math.sin(t * 37) * 0.11, hand.y - 0.06, hand.z + 0.08], speed: [0.05, -0.1, 0.05], long: 0.6, gravity: 2.4, size: 1.5 });
    });
    later(L(0, 0.1), () => sound('soft'));
  }

  /** On her knees, the brush going to and fro on the floor. */
  function scrub() {
    const { brush } = cast.items;
    const want = { hipY: -0.28, pitch: 0.85, headP: -0.2, upLx: 0.5, upRx: 0.9, elL: 0.3, elR: 0.1, worry: 0.4 };
    cinders.want = want;
    const hand = new Vector3();
    let t = 0;
    brush.visible = true;
    cast.posed((dt) => {
      t += dt;
      want.upRx = 0.9 + Math.sin(t * 9) * 0.2;
      want.twist = Math.sin(t * 9) * 0.15;
      cast.actors.cinders.hand.getWorldPosition(hand);
      brush.position.set(hand.x, Math.max(0, hand.y - 0.12), hand.z);
      brush.rotation.set(0, go.cinders.me.turn + Math.PI / 2, 0);
    });
  }

  /** At the table: the iron goes over the cloth under her hand. */
  function ironing() {
    const { brush, iron } = cast.items;
    brush.visible = false;
    const want = { pitch: 0.12, headP: 0.2, upRx: 1.45, elR: 0.3, upLx: 0.4, elL: 0.8 };
    cinders.want = want;
    const hand = new Vector3();
    let t = 0;
    iron.visible = true;
    cast.posed((dt) => {
      t += dt;
      want.twist = Math.sin(t * 5) * 0.3;
      cast.actors.cinders.hand.getWorldPosition(hand);
      iron.position.set(Math.max(TABLE.x - 0.72, hand.x), TABLE.top, hand.z);
      iron.rotation.set(0, go.cinders.me.turn + Math.PI / 2, 0);
    });
  }

  return { scrub, ironing, cry };
}
