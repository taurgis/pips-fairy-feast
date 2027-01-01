/**
 * @file Louder: as long as a finger stays, more of them join in, and the house shakes. Tiles hop, the smoke
 * goes back into the chimney, and inside a spoon falls, a hat goes up, and the three crowd into one place.
 */

import { shows, spot } from '../../../render/stage/kit.js';
import { TOWER } from '../places/yard.js';
import { CALLS } from '../spots.js';

const WHO = /** @type {const} */ (['donkey', 'dog', 'cat', 'cock']);
/** How loud it is when each joins in, and how long the whole of it takes. */
const JOINS = [0, 0.2, 0.45, 0.7];
const LONG = 4;
/** How long they go on after the finger left, so that tapping makes noise too. */
const RING = 0.8;

/** @param {import('../set.js').Stage} stage */
export function louderAct({ theatre, cast, places, sound }) {
  const { actors, items, fx } = cast;
  const { yard } = places;
  const { pip, big, thin, small } = /** @type {any} */ (actors);
  let loud = 0;
  let finger = false;
  let after = -1;
  let auto = 0;
  const beat = [0, 0, 0, 0];
  const happened = new Set();

  const once = (name, run) => {
    if (happened.has(name)) return;
    happened.add(name);
    run();
  };

  function mouth(i) {
    const p = /** @type {any} */ (actors[WHO[i]]).group.position;
    return [p.x, p.y + [1.55, 0.8, 0.6, 0.75][i], p.z + 0.4];
  }

  function indoors() {
    if (loud > 0.3) once('spoon', () => {
      cast.drop(items.spoons, [-0.9, 1.5, -2]);
      items.spoons.scale.setScalar(0.6);
      cast.arc(items.spoons.position, { x: -0.5, y: 0.85, z: -1.9 }, 0.5, 0.4);
      sound('clink');
    });
    if (loud > 0.55) once('hat', () => {
      big.do('gasp');
      thin.do('jump');
      sound('squeak');
    });
    if (loud > 0.8) once('chair', () => {
      cast.go.thin.go([[-1, -2.85]], 0, 2.6);
      cast.go.small.go([[-0.45, -2.35]], 0, 2.6);
      small.do('gasp');
    });
  }

  return {
    tune: true,
    get steps() {
      return 0;
    },
    get done() {
      return after >= 0.9;
    },
    start() {
      theatre.box(0.1, 1.65, 6.4, 3.8, [0.15, 1.7, 4.4, 4.8]);
    },
    /** @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (after >= 0) return false;
      if (down) finger = true;
      return finger;
    },
    lift() {
      if (finger) auto = Math.max(auto, RING);
      finger = false;
    },
    step() {
      auto = 1.6;
    },
    byItself() {
      auto = 2.4;
    },
    coach() {
      if (after >= 0 || finger) return null;
      return { kind: 'hold', at: [spot(theatre, [TOWER.x, 1.5, TOWER.z], 0.9)] };
    },
    help() {
      shows(pip, [TOWER.x, 1.6, TOWER.z], sound);
    },
    update(dt) {
      if (after >= 0) {
        after += dt;
        return;
      }
      auto = Math.max(0, auto - dt);
      const held = finger || auto > 0;
      loud = Math.max(0, Math.min(1, loud + (held ? dt / LONG : -dt / (LONG * 3))));
      yard.shake(held ? 0.25 + loud * 0.75 : loud * 0.3);
      WHO.forEach((who, i) => {
        const actor = /** @type {any} */ (actors[who]);
        const on = held && loud >= JOINS[i];
        actor.calling = on ? 0.55 + loud * 0.45 : 0;
        beat[i] -= dt;
        if (on && beat[i] <= 0) {
          beat[i] = 0.9 - loud * 0.3;
          sound(CALLS[who]);
          fx.wave(mouth(i), 0.5 + loud * 0.7);
          fx.note(mouth(i));
        }
      });
      indoors();
      if (loud >= 1) {
        after = 0;
        for (let i = 0; i < 4; i += 1) fx.wave(mouth(i), 1.6);
      }
    },
    stop() {
      finger = false;
      yard.shake(0);
      for (const who of WHO) /** @type {any} */ (actors[who]).calling = 0;
    },
  };
}
