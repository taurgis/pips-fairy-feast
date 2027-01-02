/**
 * @file The pan of porridge for Pip (supper). The small bear puts its bowl down, brings the pan from behind its
 * back, holds it out, and Pip takes the handle; then it hangs on his back. It is never held by nobody and never
 * changes size: it is the very pan of his bag.
 */

import { Vector3 } from 'three';
import { ease } from 'pips-engine/fox/ease.js';

/** Where the pot of the bag lies on its bone (render/wood/items.js, half the shapes' numbers). */
const ON_BACK = new Vector3(0.01, 0.085, -0.01);
/** Seconds at which the next step begins: round the back, to the paws, held out, taken, on his back, there. */
const STEPS = [0.25, 0.65, 1.1, 1.75, 2.25];

const clamp = (v) => Math.min(1, Math.max(0, v));
const mix = (a, b, k, out) => out.copy(a).lerp(b, ease(clamp(k)));

/** @param {ReturnType<typeof import('./cast.js').createCast>} cast */
export function createGift(cast) {
  const { actors, go, things } = cast;
  const { pip, b3 } = actors;
  const { pan } = things;
  let t = null;
  const paws = new Vector3();
  const other = new Vector3();
  const behind = new Vector3();
  const mouth = new Vector3();
  const back = new Vector3();

  function where() {
    b3.group.updateWorldMatrix(true, true);
    pip.group.updateWorldMatrix(true, true);
    b3.arms[0].hand.getWorldPosition(paws);
    b3.arms[1].hand.getWorldPosition(other);
    paws.add(other).multiplyScalar(0.5);
    const yaw = b3.group.rotation.y;
    behind.set(b3.group.position.x - Math.sin(yaw) * 0.32, b3.group.position.y + 0.42, b3.group.position.z - Math.cos(yaw) * 0.32);
    const to = pip.group.rotation.y;
    pip.bones.head.getWorldPosition(mouth);
    mouth.x += Math.sin(to) * 0.46;
    mouth.y -= 0.2;
    mouth.z += Math.cos(to) * 0.46 + 0.08;
    pip.bones.porridge.localToWorld(back.copy(ON_BACK));
    pan.scale.setScalar(pip.bones.mid.getWorldScale(other).x / 2);
  }

  return {
    /** The small one turns to Pip with the pan. */
    begin() {
      t = 0;
      const bowl = things.bowls.b3;
      bowl.userData.down = true;
      const { me } = go.b3;
      cast.arc(bowl.position, { x: me.x - 0.18, y: 0, z: me.z + 0.36 }, 0.35, 0.08);
      bowl.rotation.set(0, 0, 0);
      // Half to him, half to us.
      go.b3.face(0.8);
      b3.want = {};
    },
    /** @param {number} dt */
    update(dt) {
      if (t === null) return;
      const before = t;
      t += dt;
      const [round, held, out, taken, there] = STEPS;
      where();
      pan.visible = t >= round * 0.5;
      if (t >= round && before < round) {
        b3.want = { upLx: 0.9, upRx: 0.9, elL: 0.8, elR: 0.8, glee: 1 };
        b3.look([pip.group.position.x, 1, pip.group.position.z]);
      }
      if (t >= held && before < held) {
        b3.want = { upLx: 1.35, upRx: 1.35, elL: 0.25, elR: 0.25, mouth: 0.4, glee: 1 };
        pip.look([paws.x, paws.y, paws.z]);
        cast.sound('yip');
      }
      if (t >= taken && before < taken) b3.want = {};
      // Its face is to the pan; his comes to meet it.
      if (t < held) mix(behind, paws, (t - round) / (held - round), pan.position);
      else if (t < out) pan.position.copy(paws);
      else if (t < taken) mix(paws, mouth, (t - out) / 0.3, pan.position);
      else mix(mouth, back, (t - taken) / (there - taken), pan.position);
      pan.rotation.set(0, b3.group.rotation.y + Math.PI * clamp((t - taken) / 0.5), 0);
      if (t >= there) {
        pan.visible = false;
        cast.carries(['porridge']);
        pip.look(null);
        pip.hop(0.2);
        if (!cast.calm()) cast.fx.stars([back.x, back.y + 0.15, back.z + 0.1], 10);
        cast.sound('pop');
        t = null;
      }
    },
    clear() {
      t = null;
      things.bowls.b3.userData.down = false;
    },
  };
}
