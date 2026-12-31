/**
 * @file The fair on the meadow: the merry-go-round in the middle, a striped stall with barrels, a tent behind
 * and little flags on a line. Who rides hangs in the merry-go-round itself, and is given back to the stage.
 */

import { Group } from 'three';
import { ball, block, loop, rod, rope, solid } from '../../../render/figures/shapes.js';
import { barrel } from '../things.js';
import { carousel, POLE, SEATS } from './carousel.js';
import { createLand } from '../../../render/land/land.js';
import { flutterers } from './land.js';
import { reseed, still } from './parts.js';

/** Where the stall stands, and where the barrel that is bought comes down. */
export const STALL = Object.freeze([3.3, -2.7]);
export const BOUGHT = Object.freeze([2.75, 0.75]);

function stall() {
  const [x, z] = STALL;
  const things = [block([x, 0.55, z], [1.7, 1.1, 0.7], '#c9925a', 0.06)];
  for (const dx of [-0.8, 0.8]) things.push(rod([x + dx, 1.35, z + 0.25], 0.045, 1.7, '#8a5c3b', { sides: 8 }));
  for (let i = 0; i < 6; i += 1) {
    const dx = -0.85 + i * 0.34;
    const colour = i % 2 ? '#fff2d8' : '#4f8fbf';
    things.push(block([x + dx, 2.3, z + 0.2], [0.34, 0.12, 0.9], colour, 0.04, [0.22, 0, 0]), ball([x + dx, 2.14, z + 0.64], [0.17, 0.12, 0.05], colour));
  }
  return things;
}

function tent() {
  const things = [rod([-4.6, 0.9, -5], 1.5, 1.8, '#fff2d8', { sides: 20 })];
  // A smaller tent nearer by, with a flag on top, that a phone sees too.
  things.push(rod([-1.7, 0.6, -3.8], 0.8, 1.2, '#4f8fbf', { sides: 16 }), rod([-1.7, 1.65, -3.8], 0.95, 0.9, '#fff2d8', { top: 0.03, sides: 16 }));
  things.push(rod([-1.7, 2.35, -3.8], 0.025, 0.7, '#8a5c3b', { sides: 6 }), block([-1.45, 2.56, -3.8], [0.46, 0.26, 0.04], '#d8473f', 0.02), block([-1.7, 0.45, -3.02], [0.45, 0.9, 0.08], '#2c5575', 0.03));
  things.push(rod([-4.6, 2.45, -5], 1.75, 1.3, '#d8473f', { top: 0.04, sides: 20 }), ball([-4.6, 3.2, -5], 0.12, '#f2c14e'));
  things.push(block([-4.6, 0.6, -3.55], [0.8, 1.2, 0.1], '#7a2d2d', 0.04));
  return things;
}

/** A bunch of balloons on a post, high over the stall side. */
function balloons(x, z) {
  const things = [rod([x, 0.55, z], 0.06, 1.1, '#8a5c3b', { sides: 8 })];
  for (const [i, [dx, y]] of [[-0.45, 2.35], [0, 2.75], [0.45, 2.4], [-0.2, 1.95], [0.3, 1.9]].entries()) {
    const colour = ['#d8473f', '#f2c14e', '#4f8fbf', '#5cab4f', '#c86fc0'][i];
    things.push(rope([[x, 1.05, z], [x + dx * 0.4, (1.05 + y) / 2, z], [x + dx, y - 0.3, z]], 0.008, '#6b4a30', 8), ball([x + dx, y, z + (i % 2) * 0.1], [0.27, 0.33, 0.27], colour));
  }
  return things;
}

/** A big wheel far off, with a seat at every spoke. */
function wheel(x, y, z, r) {
  const things = [loop([x, y, z], r, 0.07, '#8f6bb5'), loop([x, y, z], r * 0.55, 0.04, '#8f6bb5'), ball([x, y, z], 0.16, '#f2c14e')];
  for (const s of [-1, 1]) things.push(rod([x + s * r * 0.35, y / 2, z - 0.15], 0.07, Math.hypot(r * 0.7, y), '#8f6bb5', { rot: [0, 0, s * Math.atan2(r * 0.7, y)], sides: 6 }));
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    things.push(rod([x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, z], 0.03, r, '#8f6bb5', { rot: [0, 0, a - Math.PI / 2], sides: 5 }));
    things.push(ball([x + Math.cos(a) * r, y + Math.sin(a) * r - 0.16, z + 0.1], [0.22, 0.18, 0.18], ['#d8473f', '#f2c14e', '#4f8fbf', '#5cab4f'][i % 4]));
  }
  return things;
}

function flags() {
  const things = [rope([[-5.4, 3.3, -4], [-2.7, 2.85, -4], [0, 3.3, -4], [2.7, 2.85, -4], [5.4, 3.3, -4]], 0.015, '#8a5c3b', 40)];
  const colours = ['#d8473f', '#f2c14e', '#4f8fbf', '#5cab4f'];
  for (let i = 0; i < 24; i += 1) {
    const x = -5.2 + i * 0.45;
    const y = 3.08 + 0.22 * Math.cos((x / 2.7) * Math.PI * 2 * 0.5) ** 2 - 0.14;
    things.push(rod([x, y - 0.1, -3.98], 0.11, 0.24, colours[i % 4], { top: 0.11, sides: 3, rot: [Math.PI, 0, 0] }));
  }
  return things;
}

export function fair() {
  reseed(1910);
  const g = new Group();
  const land = createLand({
    path: [[-9, 2.4], [-5.6, 1.9], [-2.6, 1.55], [0.2, 1.7], [2.6, 1.3], [5, 1.5], [9, 0.9]],
    wide: 0.6,
    trees: [[-8.3, -3.6, 1.1, 'oak'], [6.8, -4.8, 1.15, 'beech'], [0.4, -9, 1.1, 'lime'], [-9.2, -5.6, 1.1], [5, -9, 1, 'fir'], [9.6, -3, 1.05], [-2.8, -9.4, 1, 'birch']],
    bushes: [[-6, -2, 1], [6.2, -1.6, 0.95], [-3.1, -4.4, 0.9]],
    more: [[5.4, -1, 1, 'daisy'], [-4.9, -1.3, 1, 'bells'], [-4.4, 3.5, 1, 'verge'], [4.6, 3.5, 1, 'verge'], [-8, 3.2, 1, 'verge'], [8, 3.2, 1, 'verge']],
    grass: 60,
    free: [[0.3, 0, 3.4, 2.4], [STALL[0], STALL[1], 1.2, 0.8]],
    shade: [[0, -0.1, 5], [STALL[0] + 0.2, STALL[1] + 0.3, 2.8], [-1.6, -3.3, 2.8], [-4.4, -4, 4.4]],
  });
  g.add(land.group);
  g.add(still([...tent(), ...wheel(2.3, 2.3, -7.5, 2), ...balloons(1.9, -3.2), ...flags()]));
  g.add(solid(stall()));
  // Two barrels more on the stall, so that one sees what is sold there.
  for (const dx of [-0.42, 0.34]) {
    const one = barrel();
    one.scale.setScalar(0.55);
    one.position.set(STALL[0] + dx, 1.1, STALL[1] + 0.1);
    g.add(one);
  }
  const mill = carousel();
  g.add(mill.object);
  const fly = flutterers();
  g.add(fly.object);

  /** Who sits in it. */
  let riders = [];
  /** Turned by the story or the game; left alone it rocks to and fro. */
  let driven = false;

  return {
    group: g,
    pole: POLE,
    mill,
    get riders() {
      return riders;
    },
    /**
     * Sits each of `who` on a seat.
     * @param {{ group: import('three').Object3D }[]} who
     * @param {(i: number) => void} put puts number `i` down where it now hangs, facing the way it turns
     */
    ride(who, put) {
      for (const [i, actor] of who.slice(0, SEATS).entries()) {
        mill.arms[i].holder.add(actor.group);
        put(i);
      }
      riders = who.slice(0, SEATS);
    },
    /** Gives everybody back to `home`, where they stand again in the world. */
    leave(home) {
      for (const actor of riders) {
        const at = actor.group.position.clone();
        actor.group.getWorldPosition(at);
        home.add(actor.group);
        actor.group.position.copy(at);
      }
      riders = [];
    },
    drive(on) {
      driven = on;
    },
    reset() {
      driven = false;
      mill.turn(0, 0, 0);
    },
    update(t, calm) {
      if (!driven) mill.turn(calm ? 0 : Math.sin(t * 0.9) * 0.16, 0.02, 0, t);
      fly.update(t, calm);
      land.update(t, calm);
    },
  };
}
