/** @file How the three chairs stand: whole in their places, or the smallest one in pieces. */

import { Group } from 'three';
import { bake } from '../../render/figures/bake.js';
import { CHAIRS } from './places/home.js';
import { bowlParts, chairParts, fillTo } from './things.js';

/**
 * The room below as they found it, in one picture: three bowls and three chairs apart would cost six times as
 * much to draw.
 * @param {Record<string, readonly number[]>} places where the bowls stand
 * @param {Record<string, number>} eaten how much is left in each bowl
 */
export function leftBehind(places, eaten) {
  const g = new Group();
  const raw = Object.keys(CHAIRS).map((who) => {
    const dish = bowlParts(/** @type {any} */ (who));
    dish.g.position.set(places[who][0], places[who][1], places[who][2]);
    const seat = chairParts(/** @type {any} */ (who));
    g.add(dish.g, seat.g);
    return { who, dish, seat };
  });
  const made = bake(g);
  const chairs = {};
  for (const { who, dish, seat } of raw) {
    fillTo(made.bone(dish.fill), dish.h, dish.r, eaten[who]);
    const one = made.bone(seat.g);
    one.userData = { legs: seat.legs.map((leg) => made.bone(leg)), seat: made.bone(seat.seat), back: made.bone(seat.back), h: seat.h, w: seat.w };
    chairs[who] = one;
  }
  seats({ chairs }, 'broken');
  return made.object;
}

/**
 * The three chairs in their places, the smallest whole or in pieces.
 * @param {any} things @param {'whole'|'broken'} [small]
 */
export function seats(things, small = 'whole') {
  for (const who of Object.keys(CHAIRS)) {
    const c = things.chairs[who];
    c.visible = true;
    c.position.set(CHAIRS[who][0], 0, CHAIRS[who][1]);
    c.rotation.set(0, 0, 0);
    const { legs, seat, back, h } = c.userData;
    legs.forEach((leg, i) => {
      leg.position.y = h;
      leg.rotation.set(0, 0, 0);
      leg.visible = true;
      const sx = i % 2 ? 1 : -1;
      leg.position.x = sx * (c.userData.w / 2 - (who === 'b1' ? 0.05 : who === 'b2' ? 0.04 : 0.035));
      leg.position.z = (i < 2 ? 1 : -1) * c.userData.w * 0.36;
    });
    seat.position.set(0, h, 0);
    seat.rotation.set(0, 0, 0);
    back.position.set(0, h, -c.userData.w * 0.36);
    back.rotation.set(0, 0, 0);
  }
  if (small === 'broken') breakSmall(things);
}

/**
 * The smallest chair lies in pieces: legs on their sides, seat tilted, back flat. `around`: they lie spread
 * about whoever fell between them; else in a heap, as they are carried.
 * @param {any} things
 */
export function breakSmall(things, around = false) {
  const c = things.chairs.b3;
  const { legs, seat, back, w } = c.userData;
  const heap = around
    ? [[-0.78, -0.02, 1.55, 0.5], [0.66, 0.4, -1.5, -0.6], [-0.22, 0.84, 1.6, -1.2], [0.28, 0.74, -1.5, 0.9]]
    : [[-0.34, 0.2, 1.55, 0.3], [0.38, 0.24, -1.5, -0.6], [-0.2, -0.26, 1.6, -0.9], [0.14, 0.3, -1.45, 0.8]];
  legs.forEach((leg, i) => {
    const [x, z, rz, ry] = heap[i];
    leg.position.set(x, 0.06, z);
    leg.rotation.set(0, ry, rz);
  });
  if (around) seat.position.set(-0.74, 0.08, 0.55);
  else seat.position.set(0.02, 0.07, 0.02);
  seat.rotation.set(around ? 0.4 : 0.12, 0.35, -0.16);
  if (around) back.position.set(0.42, 0.06, -0.5);
  else back.position.set(-0.05, 0.04, -w * 0.5);
  back.rotation.set(around ? -1.2 : -1.45, 0, around ? -0.5 : 0.25);
}
