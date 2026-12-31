/**
 * @file The last bricks: Pip holds one up, the child drags it to the wall, anywhere, and it falls into its
 * place. Three, one for each "nog één".
 */

import { block, solid } from '../../render/figures/shapes.js';
import { PILE, WALL } from './spots.js';

/** Seconds Pip takes to pick up the next one. */
const PICK = 0.8;
const FLY = 0.55;

/** @param {import('./set.js').Stage} stage */
export function bricksAct({ theatre, cast, places, sound }) {
  const { pip } = cast.actors;
  const brick = solid([block([0, 0, 0], [0.34, 0.17, 0.2], '#c4604a', 0.02)]);
  brick.visible = false;
  // Large enough for a small finger.
  brick.scale.setScalar(1.5);
  cast.scene.add(brick);
  /** 'picking', 'held' by Pip, 'dragged' or 'flying'. */
  let state = 'picking';
  let left = PICK;
  let laid = 0;
  let finger = null;
  let hint = 0;
  let time = 0;

  /** In front of Pip's nose. */
  const mouth = () => {
    const turn = pip.group.rotation.y;
    const p = pip.group.position;
    return [p.x + Math.sin(turn) * 0.62, 0.62, p.z + Math.cos(turn) * 0.62];
  };

  function send() {
    if (state !== 'held' && state !== 'dragged') return;
    state = 'flying';
    finger = null;
    const [x, y, z] = WALL[laid];
    cast.arc(brick.position, { x, y, z }, FLY, 0.45);
    left = FLY;
    pip.hop(0.06);
  }

  function arrive() {
    laid += 1;
    places.clearing.brick.laid(laid);
    brick.visible = false;
    sound('clink');
    cast.dust(WALL[laid - 1][0], WALL[laid - 1][2] + 0.1, 0.45, WALL[laid - 1][1]);
    cast.actors.p3.do(laid === 1 ? 'push' : 'laugh');
    sound(laid === 1 ? 'oink' : 'giggle');
    cast.fx.stars([WALL[laid - 1][0], WALL[laid - 1][1] + 0.2, WALL[laid - 1][2] + 0.1], 8);
    if (laid === WALL.length) {
      pip.hop(0.2);
      cast.party([WALL[1][0], WALL[1][1] + 0.6, WALL[1][2] + 0.3]);
    }
    state = 'picking';
    left = PICK;
    if (laid < WALL.length) pip.look([4.5, 0.2, -0.1]);
    else pip.look(null);
  }

  return {
    get steps() {
      return laid;
    },
    get done() {
      return laid >= WALL.length;
    },
    start() {
      theatre.box(3.4, 1.05, 4.8, 3, [3.25, 1.0, 4.1, 3]);
      cast.sit('pip', false);
      cast.go.pip.go([[PILE.pip[0], PILE.pip[1]]], PILE.turn, 1.4);
    },
    /** @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (down) {
        if (state !== 'held') return false;
        const at = [brick.position.x, brick.position.y, brick.position.z];
        const p = pip.group.position;
        const hit = theatre.nearest([{ what: 'brick', at, r: 1.1, run() {} }, { what: 'pip', at: [p.x, 0.5, p.z], r: 0.9, run() {} }, { what: 'wall', at: WALL[laid], r: 1, run() {} }], px, py);
        if (!hit) return false;
        state = 'dragged';
      }
      if (state !== 'dragged') return false;
      finger = theatre.atDepth(px, py, WALL[0][2] + 0.25);
      return true;
    },
    lift() {
      send();
    },
    step: send,
    byItself: send,
    coach() {
      if (state !== 'held') return null;
      const on = theatre.onScreen(brick.position.x, brick.position.y, brick.position.z);
      const slot = theatre.onScreen(...WALL[laid]);
      return { kind: 'drag', at: [{ x: on.x, y: on.y, r: Math.max(30, on.unit * 0.36) }], to: { x: slot.x, y: slot.y } };
    },
    help() {
      hint = 1.6;
      pip.look(WALL[Math.min(laid, WALL.length - 1)]);
      sound('soft');
    },
    update(dt) {
      time += dt;
      hint = Math.max(0, hint - dt);
      if (state === 'picking') {
        if (laid >= WALL.length || cast.go.pip.going) return;
        left -= dt;
        if (left <= 0) {
          state = 'held';
          brick.visible = true;
          brick.position.set(...mouth());
        }
      } else if (state === 'held') {
        const [x, y, z] = mouth();
        const up = hint > 0 ? Math.abs(Math.sin(hint * 6)) * 0.18 : Math.sin(time * 2.4) * 0.02;
        brick.position.set(x, y + up, z);
      } else if (state === 'dragged' && finger) {
        const k = 1 - Math.exp(-dt * 16);
        brick.position.x += (finger[0] - brick.position.x) * k;
        brick.position.y += (Math.max(0.12, finger[1]) - brick.position.y) * k;
        brick.position.z += (finger[2] - brick.position.z) * k;
      } else if (state === 'flying') {
        left -= dt;
        if (left <= 0) arrive();
      }
    },
    stop() {
      brick.removeFromParent();
    },
  };
}
