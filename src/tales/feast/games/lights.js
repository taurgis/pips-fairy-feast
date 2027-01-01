/**
 * @file Good night, lights: a finger covers a light, it goes dim slowly and stays out, and one more sound of
 * sleep comes in. The last is Pip's.
 */

import { shows, spot, timers } from '../../../render/stage/kit.js';

const SOUNDS = ['snore', 'soft', 'snore', 'hoot', 'soft', 'snore', 'soft'];

/** @param {import('../set.js').Stage} stage */
export function lightsAct({ theatre, cast, places, sound, dim }) {
  const { pip, wolf } = cast.actors;
  const wood = places.night;
  const clock = timers();
  let out = 0;
  let after = -1;
  let winked = false;

  const lit = () => wood.ids.filter((id) => !wood.isOut(id));
  /** The others go first: Pip's is the last. */
  const next = () => lit().find((id) => id !== 'pip') ?? lit()[0];

  function cover(id) {
    if (id === 'pip' && lit().length > 1) {
      // His own waits: it wobbles, and stays.
      sound('soft');
      cast.spark(wood.at(id), 5, 0.4);
      pip.poke(1);
      return;
    }
    wood.out(id);
    sound(SOUNDS[out % SOUNDS.length]);
    out += 1;
    dim(0.25 + out * 0.07);
    cast.spark(wood.at(id), 5, 0.4);
    if (out === 2 && !winked) {
      winked = true;
      // The wolf opens one eye, and shuts it.
      clock.later(0.7, () => {
        wolf.doze?.(false);
        wolf.poke(0.4);
        clock.later(1, () => wolf.doze?.(true));
      });
    }
    if (!lit().length) {
      after = 0;
      clock.later(1, () => {
        pip.setPose('tired');
        sound('tune2');
      });
    }
  }

  function under(px, py) {
    // A tap anywhere is for the light nearest to it: a finger never has to aim.
    const list = lit().map((id) => ({ what: id, at: wood.at(id), r: 99, run() {} }));
    return theatre.nearest(list, px, py)?.what ?? null;
  }

  return {
    get steps() {
      return out;
    },
    get done() {
      return after >= 2.6;
    },
    start() {
      theatre.box(0, 1.4, 11, 6.2, [0, 1.6, 7.6, 9]);
      theatre.slant(0.5);
      pip.setPose(null);
    },
    touch(px, py, down) {
      if (after >= 0) return false;
      if (!down) return false;
      const id = under(px, py);
      if (id) cover(id);
      return Boolean(id);
    },
    step() {
      const id = next();
      if (id) cover(id);
    },
    byItself() {
      this.step();
    },
    coach() {
      const id = next();
      return id ? { kind: 'tap', at: [spot(theatre, wood.at(id), 0.6)] } : null;
    },
    help() {
      const id = next();
      if (!id) return;
      shows(pip, wood.at(id), sound);
      cast.spark(wood.at(id), 7);
    },
    update(dt) {
      clock.update(dt);
      if (after >= 0) after += dt;
    },
    stop() {
      clock.clear();
    },
  };
}
