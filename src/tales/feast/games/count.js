/**
 * @file Twelve: the finger pulls the bell rope, the bell strikes and it is one more. The rope takes you up
 * again. At every stroke she is a step lower, and something changes back. The number stands large.
 */

import { CanvasTexture, Sprite, SpriteMaterial, SRGBColorSpace } from 'three';
import { shows, spot, timers } from '../../../render/stage/kit.js';
import { LEFT, ROPE, stepAt } from '../places/stairs.js';
import { finger } from './finger.js';

const TWELVE = 12;
const PULL = 60;

/** The number on a round white plate, drawn anew for each stroke. */
function numberCard() {
  // A test without a screen has no canvas: the number is then left out.
  const canvas = globalThis.document?.createElement('canvas') ?? /** @type {any} */ ({ getContext: () => null });
  canvas.width = canvas.height = 256;
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  const sprite = new Sprite(new SpriteMaterial({ map, depthTest: false, toneMapped: false }));
  sprite.renderOrder = 10;
  return {
    sprite,
    /** @param {number} n */
    show(n) {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, 256, 256);
      ctx.beginPath();
      ctx.arc(128, 128, 118, 0, Math.PI * 2);
      ctx.fillStyle = '#fffaf0';
      ctx.fill();
      ctx.lineWidth = 12;
      ctx.strokeStyle = '#8a5a32';
      ctx.stroke();
      ctx.fillStyle = '#2b2440';
      ctx.font = 'bold 150px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(n), 128, 138);
      map.needsUpdate = true;
    },
    dispose() {
      map.dispose();
      sprite.material.dispose();
    },
  };
}

/** @param {import('../set.js').Stage} stage */
export function countAct({ theatre, cast, places, sound }) {
  const { belle, pip } = cast.actors;
  const { horses, mice, go } = cast;
  const room = places.stairs;
  const clock = timers();
  const hand = finger();
  const card = numberCard();
  let n = 0;
  let after = -1;
  let grow = 0;
  /** How far the horse by the door has shrunk, from 0. */
  let small = -1;
  const feet = { x: stepAt(0)[0], y: stepAt(0)[1], z: stepAt(0)[2] };

  const grip = () => [ROPE.x, ROPE.top - 2.1, ROPE.z];

  function strike() {
    if (n >= TWELVE) return;
    n += 1;
    room.strike();
    sound('dong');
    card.show(n);
    grow = 1;
    card.sprite.visible = true;
    const [x, y, z] = stepAt(n);
    cast.arc(feet, { x, y, z }, 0.35, 0.18, () => go.belle.carried(feet.x, feet.y, feet.z));
    belle.do(n % 3 === 0 ? 'gasp' : 'wave');
    pip.look(grip());
    // Something changes back with every stroke.
    cast.spark([x, y + 1, z + 0.2], 9);
    if (n === 4) {
      room.wheel(true);
      cast.spark([LEFT[0], 0.5, LEFT[2]], 14);
      sound('boing');
    }
    if (n === 7) {
      small = 0;
      cast.spark([horses[0].at.x, 0.6, horses[0].at.z], 12);
      sound('squeak');
    }
    if (n === 10) {
      const head = horses[0];
      cast.spark([head.at.x, 0.4, head.at.z], 10);
      cast.seen(head, false);
      mice[0].place(head.at.x, head.at.z, -1.4);
      cast.seen(mice[0], true);
      mice[0].set({ up: 1 });
      sound('squeak');
    }
    if (n === TWELVE) {
      after = 0;
      clock.later(0.8, () => {
        belle.do('big');
        sound('tune6');
        cast.spark([x, y + 1, z + 0.3], 24, 2);
        card.sprite.visible = false;
      });
    }
  }

  return {
    get steps() {
      return n;
    },
    get done() {
      return after >= 1.4;
    },
    start() {
      theatre.box(0.1, 2.15, 6.8, 4.6, [0.35, 2.35, 6.4, 6.6]);
      // Above her head on every step, and clear of the rope.
      card.sprite.position.set(0.15, 3.9, 0.4);
      card.sprite.scale.setScalar(1.2);
      card.sprite.visible = false;
      theatre.scene.add(card.sprite);
      // A horse waits by the door, its nose in it, and a wheel of the coach leans on the wall.
      horses[0].place(3.9, -1.3, -1.4);
      cast.seen(horses[0], true);
      room.wheel();
    },
    touch(px, py, down) {
      if (n >= TWELVE) return false;
      if (down) {
        // The rope hangs in the middle, and is taken wherever the finger is near it.
        hand.down(px, py, { pulled: false });
        return true;
      }
      const held = hand.held;
      if (!held || !hand.move(px, py)) return false;
      const far = py - held.y;
      room.rope.position.y = ROPE.top - Math.max(0, Math.min(0.45, far / 200));
      if (!held.pulled && far > PULL) {
        held.pulled = true;
        strike();
      }
      return true;
    },
    lift() {
      const held = hand.up();
      if (held?.tap) strike();
    },
    step: strike,
    byItself: strike,
    coach() {
      if (n >= TWELVE || hand.held) return null;
      const from = spot(theatre, grip(), 0.5);
      return { kind: 'drag', at: [from], to: { x: from.x, y: from.y + PULL * 1.5 } };
    },
    help() {
      shows(pip, grip(), sound);
      cast.spark(grip(), 7);
    },
    update(dt) {
      clock.update(dt);
      if (after >= 0) after += dt;
      if (small >= 0 && small < 1) {
        small = Math.min(1, small + dt * 1.4);
        const { root, size } = horses[0].body;
        root.scale.setScalar(size * (1 - 0.5 * small));
      }
      grow = Math.max(0, grow - dt * 2.5);
      card.sprite.scale.setScalar(1.2 + Math.sin(grow * Math.PI) * 0.35);
    },
    stop() {
      clock.clear();
      hand.up();
      theatre.scene.remove(card.sprite);
      card.dispose();
    },
  };
}
