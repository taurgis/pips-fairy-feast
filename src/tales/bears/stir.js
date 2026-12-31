/**
 * @file Stir the porridge: round and round. It bubbles and thickens, and the spoon gets slow and heavy,
 * until it stands upright by itself and the whole pot turns along. Then everybody has a bowl, and the last
 * blob is for Pip, on his nose.
 */

import { clamp, ring } from './kit.js';

const POT = Object.freeze([-0.2, 0, 0.45]);
const RIM = 0.5;
const WIDE = 0.27;
/** So far round in all, three times and a bit. */
const ENOUGH = Math.PI * 6;
const WHO = /** @type {const} */ (['b1', 'b2', 'b3']);

/** @param {import('./set.js').Stage} stage */
export function stirAct({ theatre, cast, sound }) {
  const { actors, things, fx } = cast;
  const { pip } = actors;
  const { pot, ladle, blob } = things;
  let finger = null;
  /** Where the finger came down, as long as it has not gone round: a tap. @type {{ x: number, y: number }|null} */
  let tapped = null;
  /** Where the spoon is, where it is asked to go, and how far round it has been. */
  let angle = 0.8;
  let want = 0.8;
  let round = 0;
  let bubble = 0;
  let after = -1;
  let done = false;
  let time = 0;

  const thick = () => clamp(round / ENOUGH);
  const where = (a, r = WIDE) => [POT[0] + Math.cos(a) * r, RIM, POT[2] + Math.sin(a) * r * 0.6];

  /** The finger's way round the pot, as it is seen. */
  function turnTo(px, py) {
    const c = theatre.onScreen(POT[0], RIM, POT[2]);
    const a = Math.atan2((py - c.y) * 1.8, px - c.x);
    if (finger !== null) {
      let by = a - finger;
      if (by > Math.PI) by -= Math.PI * 2;
      if (by < -Math.PI) by += Math.PI * 2;
      want += by;
    }
    finger = a;
  }

  function serve() {
    after = 0;
    sound('clink');
    WHO.forEach((who, i) => {
      const g = actors[who].group.position;
      const b = things.bowls[who];
      b.visible = true;
      b.userData.left(1);
      b.rotation.set(0, 0, 0);
      b.position.set(POT[0], RIM, POT[2]);
      cast.arc(b.position, { x: g.x + (g.x < POT[0] ? 0.55 : -0.45), y: 0.02, z: g.z + 0.55 }, 0.6 + i * 0.25, 0.7);
    });
  }

  return {
    get steps() {
      return done ? 1 : 0;
    },
    get done() {
      return done;
    },
    start() {
      theatre.box(0, 1, 5, 2.7, [0.05, 1, 4.3, 2.9]);
      for (const who of WHO) things.bowls[who].visible = false;
    },
    touch(px, py, first) {
      if (done || after >= 0) return false;
      if (first) {
        finger = null;
        tapped = { x: px, y: py };
      } else if (tapped && Math.hypot(px - tapped.x, py - tapped.y) > 8) tapped = null;
      turnTo(px, py);
      return true;
    },
    lift() {
      finger = null;
      // A tap pushes the spoon on a quarter of the way round: stirring needs no finger that goes round.
      if (!done && tapped) want += Math.PI / 2;
      tapped = null;
    },
    step() {
      want += Math.PI;
    },
    byItself() {
      this.step();
    },
    help() {
      want += 1;
      sound('blub');
    },
    coach() {
      if (done || after >= 0 || finger !== null) return null;
      const via = theatre.onScreen(...where(angle + 1.6, 0.55));
      const to = theatre.onScreen(...where(angle + 3.2, 0.55));
      return { kind: 'drag', at: [ring(theatre, where(angle, 0.55), 0.35)], via: { x: via.x, y: via.y }, to: { x: to.x, y: to.y } };
    },
    update(dt) {
      time += dt;
      const heavy = thick();
      if (after < 0) {
        // It follows the finger, slower the thicker it gets, and turns a little by itself.
        const most = (7 - heavy * 4) * dt;
        const by = clamp(want - angle, -most, most);
        angle += by + (finger === null ? dt * 0.25 * (1 - heavy) : 0);
        want = finger === null && Math.abs(want - angle) < 0.3 ? angle : want;
        round += Math.abs(by);
        bubble -= Math.abs(by);
        if (bubble <= 0) {
          bubble = 1.6 + heavy;
          sound('blub');
          fx.steam(where(angle + Math.PI, 0.2), 0.9);
        }
        if (heavy >= 1) serve();
      } else {
        after += dt;
        if (!theatre.calm) angle += dt * 0.7;
        if (after > 1.8 && !blob.visible) {
          blob.visible = true;
          sound('puff');
        }
        if (after > 2.6 && !done) {
          done = true;
          pip.poke(1);
          sound('yip');
        }
      }
      const up = after >= 0 ? clamp(after / 0.5) : 0;
      const p = where(angle, WIDE * (1 - up));
      ladle.position.set(p[0], p[1], p[2]);
      // It leans the way it goes, and at the end it stands by itself.
      ladle.rotation.z = -Math.cos(angle) * 0.34 * (1 - up);
      ladle.rotation.x = Math.sin(angle) * 0.2 * (1 - up);
      pot.userData.swirl.rotation.y = -angle;
      pot.userData.porridge.scale.y = 1 + heavy * 1.6;
      pot.rotation.y = up ? -angle * 0.3 : 0;
      if (blob.visible) {
        // Flies out of the pot onto Pip's nose.
        const k = clamp((after - 1.8) / 0.7);
        const turn = cast.go.pip.me.turn;
        const nose = [pip.group.position.x + Math.sin(turn) * 0.42, 0.8, pip.group.position.z + Math.cos(turn) * 0.42];
        blob.position.set(POT[0] + (nose[0] - POT[0]) * k, RIM + (nose[1] - RIM) * k + Math.sin(Math.PI * k) * 0.8, POT[2] + (nose[2] - POT[2]) * k);
        blob.scale.set(1, k >= 1 ? 0.7 + (theatre.calm ? 0 : Math.sin(time * 9) * 0.06) : 1, 1);
      }
    },
    stop() {
      blob.visible = false;
      pot.rotation.y = 0;
      pot.userData.porridge.scale.y = 1;
    },
  };
}
