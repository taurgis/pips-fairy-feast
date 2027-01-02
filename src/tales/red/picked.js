/**
 * @file The flowers she picks: each flies to her hand and on into the basket, and they all grow back on a new page.
 */

import { Vector3 } from 'three';
import { show } from '../../render/figures/bake.js';
import { ease } from '../../render/figures/shapes.js';

/** @param {{ red: any, basket: any, sound(name: string): void }} world */
export function picked({ red, basket, sound }) {
  const hand = new Vector3();
  const bag = new Vector3();
  /** @param {any} flower @param {number} dt */
  function fly(flower, dt) {
    const u = flower.userData;
    if (u.wait) {
      u.wait -= dt;
      if (u.wait <= 0) {
        u.wait = 0;
        u.gone = 0.001;
        sound('pop');
      }
      return;
    }
    if (!u.gone || u.away) return;
    u.gone += dt;
    red.arms[1].hand.getWorldPosition(hand);
    if (basket.visible) basket.getWorldPosition(bag);
    else red.head.getWorldPosition(bag);
    const stay = u.slow ? 1.05 : 0;
    const a = u.slow ? ease(u.gone / 0.22) : 0;
    const b = ease((u.gone - stay) / 0.6);
    const x = u.x + (hand.x - u.x) * a;
    const y = (hand.y - 0.24) * a;
    const z = u.z + (hand.z + 0.06 - u.z) * a;
    flower.position.set(x + (bag.x - x) * b, y + (bag.y - y) * b + Math.sin(b * Math.PI) * 0.5, z + (bag.z - z) * b);
    flower.scale.setScalar(1 - b * 0.6);
    flower.rotation.z = b * 2.2 + (u.slow ? -0.25 * a * (1 - b) : 0);
    if (u.gone >= stay + 0.6) {
      u.away = true;
      show(flower, false);
      red.hop(0.03);
    }
  }

  /** The flowers back where they grow. @param {any[]} flowers */
  function regrow(flowers) {
    for (const f of flowers) {
      const u = f.userData;
      u.x ??= f.position.x;
      u.z ??= f.position.z;
      Object.assign(u, { gone: 0, wait: 0, away: false });
      show(f, true);
      f.position.set(u.x, 0, u.z);
    }
  }

  return { fly, regrow };
}
