/**
 * @file Twelve: the finger pulls the bell rope, the bell strikes and it is one more. The rope takes you up
 * again. At every stroke a leaf of gold falls from her gown, at every other one she is a step lower, and
 * at twelve she is half way down. The number stands large.
 */

import { CanvasTexture, Sprite, SpriteMaterial, SRGBColorSpace } from 'three';
import { shows, spot, timers } from '../../../render/stage/kit.js';
import { ROPE, stepAt } from '../places/stairs.js';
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
  const { go, items } = cast;
  const room = places.stairs;
  const clock = timers();
  const hand = finger();
  const card = numberCard();
  let n = 0;
  let after = -1;
  let grow = 0;
  const feet = { x: stepAt(0)[0], y: stepAt(0)[1], z: stepAt(0)[2] };

  const grip = () => [ROPE.x, ROPE.top - 2.1, ROPE.z];

  /** A leaf lets go of her gown, turns over as it falls and stays on the step. */
  function shed(x, y, z) {
    const one = items.leaves[n - 1];
    one.visible = true;
    one.position.set(x + 0.12, y + 0.5, z + 0.36);
    one.rotation.set(-0.5, 0, 0);
    const to = { x: x + ((n % 3) - 1) * 0.14, y: y + 0.08, z: z + 0.52 + (n % 2) * 0.14 };
    cast.spark([one.position.x, one.position.y, one.position.z], 7, 0.6);
    cast.arc(one.position, to, 0.9, 0.22, (k) => {
      one.rotation.z = (1 - k) * 9 + ((n % 4) - 1.5) * 0.5;
    });
  }

  function strike() {
    if (n >= TWELVE) return;
    n += 1;
    room.strike();
    sound('dong');
    card.show(n);
    grow = 1;
    card.sprite.visible = true;
    const [x, y, z] = stepAt(Math.floor(n / 2));
    if (n % 2 === 0) cast.arc(feet, { x, y, z }, 0.35, 0.18, () => go.belle.carried(feet.x, feet.y, feet.z));
    belle.do(n % 3 === 0 ? 'gasp' : 'wave');
    pip.look(grip());
    shed(x, y, z);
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
      room.pulled(Math.max(0, Math.min(0.45, far / 200)));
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
