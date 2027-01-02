/**
 * @file The last bricks, and the paw: two are short, Pip holds one up and the child brings it to the wall,
 * where it finds its place. The third shoves one out at the other end, which lands on the third pig's head; Pip
 * jumps back, straight into the wet cement. The pig puts the brick back and the roof comes down on the wall.
 * In the cement every touch leaves a print.
 */

import { Vector3 } from 'three';
import { jawsAt } from '../../render/figures/bite.js';
import { block, solid } from '../../render/figures/shapes.js';
import { CEMENT } from './houses/brick.js';
import { PLOTS, SMALL } from './places/clearing.js';
import { PILE, WALL } from './spots.js';

/** Seconds Pip takes to pick up the next one. */
const PICK = 0.8;
const FLY = 0.55;
/** Where the third one goes in: at the other end of the row. */
const SHOVE = Object.freeze([WALL[0][0] - 0.21, WALL[0][1], WALL[0][2]]);
/** The wet cement in the world, and where Pip comes to stand by it. */
const PATCH = Object.freeze([PLOTS[2][0] + CEMENT[0] * SMALL, CEMENT[1] * SMALL, PLOTS[2][1] + 0.7 * SMALL]);
const BY_WALL = Object.freeze([3.5, 0.02]);
/** So many prints of the child, and the page goes on. */
const ENOUGH = 2;

/** @param {import('./set.js').Stage} stage */
export function bricksAct({ theatre, cast, places, sound }) {
  const { pip, p3 } = cast.actors;
  const house = places.clearing.brick;
  const brick = solid([block([0, 0, 0], [0.34, 0.17, 0.2], '#c4604a', 0.02)]);
  brick.visible = false;
  // Large enough for a small finger.
  brick.scale.setScalar(1.5);
  cast.scene.add(brick);
  /** 'picking', 'held' by Pip, 'dragged', 'flying', 'popped', 'cement' or 'done'. */
  let state = 'picking';
  let left = PICK;
  let laid = 0;
  let finger = null;
  let hint = 0;
  let time = 0;
  /** Prints in the cement: Pip's and then the child's. */
  let prints = 0;
  let soon = [];
  const later = (wait, run) => soon.push({ wait, run });

  /** In Pip's mouth, under his nose. */
  const jaws = new Vector3();
  const mouth = () => jawsAt(pip, jaws, 0.14, 0.02).toArray();

  const target = () => (laid < 2 ? WALL[laid] : SHOVE);

  function send() {
    if (state === 'cement') {
      print();
      return;
    }
    if (state !== 'held' && state !== 'dragged') return;
    state = 'flying';
    brick.rotation.set(0, 0, 0);
    finger = null;
    const [x, y, z] = target();
    cast.arc(brick.position, { x, y, z }, FLY, 0.45);
    left = FLY;
    pip.hop(0.06);
  }

  function arrive() {
    laid += 1;
    const [x, y, z] = WALL[Math.min(laid, 2) - 1];
    sound('clink');
    cast.dust(x, z + 0.1, 0.45, y);
    if (laid < 3) {
      house.laid(laid, true);
      brick.visible = false;
      p3.do(laid === 1 ? 'push' : 'laugh');
      sound(laid === 1 ? 'oink' : 'giggle');
      cast.fx.stars([x, y + 0.2, z + 0.1], 8);
      state = 'picking';
      left = PICK;
      pip.look([4.5, 0.2, -0.1]);
      return;
    }
    popOut();
  }

  /** The third pig's eyes cross, or look ahead again. */
  const eyes = (crossed) => p3.eyes.forEach((eye, i) => {
    eye.position.x = (i ? -1 : 1) * (crossed ? 0.08 : 0.135);
  });
  /** On the crown of his head, between his ears. */
  const onHead = () => p3.head.localToWorld(new Vector3(0, 0.68, 0.02));

  /** In at one end, out at the other: on to a head, Pip back into the cement, and the pig puts it back. */
  function popOut() {
    state = 'popped';
    cast.arc(brick.position, { x: WALL[0][0], y: WALL[0][1], z: WALL[0][2] }, 0.18, 0);
    later(0.22, () => {
      house.laid(2);
      // Afterwards wet cement shines beside the door.
      house.paws(0);
      brick.position.set(...WALL[2]);
      p3.head.updateWorldMatrix(true, false);
      cast.arc(brick.position, onHead(), 0.6, 0.9, (k) => {
        brick.rotation.z = -k * Math.PI * 2;
      });
      sound('boing');
      const head = p3.group.position;
      pip.look([head.x, 1.4, head.z]);
    });
    // Bonk: it stays there, and he goes through his knees.
    later(0.82, () => {
      cast.hold(brick, p3.head, [0, 0.68, 0.02], [0, 0, 0.3], 0.05);
      sound('thud');
      p3.do('squeal');
      p3.want = { hipY: -0.1, headP: -0.3, wide: 0.8, worry: 0.6 };
      eyes(true);
      cast.fx.stars(onHead().toArray(), 5);
      pip.hop(0.25);
      sound('yip');
      cast.go.pip.go([[BY_WALL[0], BY_WALL[1]]], Math.PI, 2.6);
    });
    later(1.75, () => {
      prints = 1;
      house.paws(prints);
      sound('munch');
      cast.fx.stars([PATCH[0], PATCH[1] + 0.2, PATCH[2] + 0.2], 6);
      pip.hop(0.08);
    });
    // He takes it in his own trotters.
    later(2.1, () => {
      eyes(false);
      p3.stop();
      p3.emptyHands = true;
      p3.want = { headP: 0.4, upLx: 1.3, upRx: 1.3, elL: 0.6, elR: 0.6 };
      cast.hold(brick, p3.torso, [0, 0.12, 0.4], [0, 0, 0], 0.4);
      cast.go.pip.go([[4.75, 0.5]], -0.7, 2);
    });
    later(2.6, () => {
      p3.want = { upLx: 1.2, upRx: 1.2, elL: 0.6, elR: 0.6 };
      cast.go.p3.go([[WALL[2][0] - 0.05, -0.17]], Math.PI, 1.9);
    });
    // Up, and back where it came from.
    later(3.7, () => {
      p3.want = { upLx: 1.9, upRx: 1.9, elL: 0.3, elR: 0.3 };
      cast.hold(brick, p3.torso, [0, 0.46, 0.4], [0, 0, 0], 0.35);
    });
    later(4.1, () => {
      cast.letGo(brick);
      const [x, y, z] = WALL[2];
      cast.arc(brick.position, { x, y, z }, 0.2, 0);
      p3.do('push');
    });
    later(4.35, () => {
      house.laid(3);
      brick.visible = false;
      sound('clink');
      p3.emptyHands = false;
    });
    later(4.7, () => {
      p3.stop();
      p3.want = {};
      cast.go.p3.go([[2.2, 0.4]], 0.85, 1.7);
      // With a bump the roof comes down on it.
      house.stage('done', false, cast.calm() ? 0.7 : 2.8);
    });
    later(5.15, () => {
      sound('thud');
      for (const x of [2.1, 2.8, 3.5]) cast.dust(x, -0.6, 0.7, 1);
      pip.look([2.8, 1.5, -1]);
    });
    later(5.9, () => {
      sound('giggle');
      p3.do('laugh');
      pip.look(PATCH);
      // Close on the wall: here the child presses.
      theatre.box(3.45, 0.85, 3.3, 2.2, [3.45, 0.9, 3.4, 2.7]);
      state = 'cement';
    });
  }

  function print() {
    if (state !== 'cement' || prints > ENOUGH) return;
    prints += 1;
    house.paws(prints);
    sound('munch');
    pip.hop(0.1);
    sound(prints > ENOUGH ? 'giggle' : 'yip');
    cast.fx.stars([PATCH[0], PATCH[1] + 0.15, PATCH[2] + 0.2], 5);
    if (prints > ENOUGH) {
      cast.party([PATCH[0], 1.2, PATCH[2] + 0.4]);
      later(0.9, () => {
        state = 'done';
      });
    }
  }

  return {
    // One for each brick, so that each "one more" is heard, and one for the prints.
    get steps() {
      return state === 'done' ? 4 : laid;
    },
    get done() {
      return state === 'done';
    },
    start() {
      house.stage('walls');
      theatre.box(3.4, 1.05, 4.8, 3, [3.25, 1.0, 4.1, 3]);
      cast.sit('pip', false);
      cast.go.pip.go([[PILE.pip[0], PILE.pip[1]]], PILE.turn, 1.4);
    },
    /** @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (down && state === 'cement') {
        const hit = theatre.nearest([{ what: 'cement', at: PATCH, r: 1.3, run() {} }], px, py);
        if (hit) print();
        return Boolean(hit);
      }
      if (down) {
        if (state !== 'held') return false;
        const at = [brick.position.x, brick.position.y, brick.position.z];
        const p = pip.group.position;
        const hit = theatre.nearest([{ what: 'brick', at, r: 1.1, run() {} }, { what: 'pip', at: [p.x, 0.5, p.z], r: 0.9, run() {} }, { what: 'wall', at: target(), r: 1, run() {} }], px, py);
        if (!hit) return false;
        state = 'dragged';
      }
      if (state !== 'dragged') return false;
      finger = theatre.atDepth(px, py, WALL[0][2] + 0.25);
      return true;
    },
    lift() {
      if (state === 'dragged') send();
    },
    step: send,
    byItself: send,
    coach() {
      if (state === 'cement') {
        const on = theatre.onScreen(...PATCH);
        return { kind: 'tap', at: [{ x: on.x, y: on.y, r: Math.max(34, on.unit * 0.24) }] };
      }
      if (state !== 'held') return null;
      const on = theatre.onScreen(brick.position.x, brick.position.y, brick.position.z);
      const slot = theatre.onScreen(...target());
      return { kind: 'drag', at: [{ x: on.x, y: on.y, r: Math.max(30, on.unit * 0.36) }], to: { x: slot.x, y: slot.y } };
    },
    help() {
      hint = 1.6;
      pip.look(state === 'cement' ? PATCH : target());
      sound('soft');
    },
    update(dt) {
      time += dt;
      hint = Math.max(0, hint - dt);
      for (const one of soon) one.wait -= dt;
      const due = soon.filter((one) => one.wait <= 0);
      soon = soon.filter((one) => one.wait > 0);
      for (const one of due) one.run();
      if (state === 'picking') {
        if (cast.go.pip.going) return;
        left -= dt;
        if (left <= 0) {
          state = 'held';
          brick.visible = true;
          brick.position.set(...mouth());
        }
      } else if (state === 'held') {
        brick.position.set(...mouth());
        // It rocks in his mouth, more when the child is shown to take it.
        brick.rotation.set(0, pip.group.rotation.y, Math.sin(hint > 0 ? hint * 12 : time * 2.4) * (hint > 0 ? 0.16 : 0.02));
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
      cast.letGo(brick);
      eyes(false);
      p3.want = {};
      p3.emptyHands = false;
      brick.removeFromParent();
    },
  };
}
