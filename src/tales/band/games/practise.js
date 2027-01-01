/**
 * @file The rehearsal: a lute and a drum as large as the picture. A stroke over the strings makes them bend
 * and tremble, a tap on the drum dents it and dust jumps up. The wilder it gets, the longer the dog's tongue;
 * the cat sings with closed eyes and the birds leave. At the end a flower falls, thrown by Pip.
 */

import { shows, spot, TAP, timers } from '../../../render/stage/kit.js';
import { BAND, NOTE_COLOURS } from '../spots.js';

const NOTES = ['lute', 'lute2', 'lute3', 'lute4'];
/** What is enough of a rehearsal. */
const STRUMS = 6;
const BEATS = 4;

/** @param {import('../set.js').Stage} stage */
export function practiseAct({ theatre, cast, sound }) {
  const { actors, items, fx } = cast;
  const { donkey, dog, cat, cock, pip } = /** @type {any} */ (actors);
  const { lute, drum } = items;
  const clock = timers();
  const ring = [0, 0, 0, 0];
  let strums = 0;
  let beats = 0;
  let wild = 0;
  let dent = 0;
  let finger = null;
  let over = -1;
  let time = 0;
  let gone = 0;

  const drumAt = [BAND.drum[0], 0.3, BAND.drum[1]];
  const luteAt = [BAND.lute[0], 0.75, BAND.lute[1] + 0.15];
  /** A string on the screen: its foot and its head. */
  const ends = (i) => [0.3, 1.35].map((y) => theatre.onScreen(BAND.lute[0] + lute.strings[i].x * 0.82 - y * 0.1, y * 0.82, BAND.lute[1] + 0.15));

  function pluck(i) {
    ring[i] = 1;
    strums += 1;
    wild = Math.min(1, wild + 0.12);
    sound(NOTES[i]);
    fx.note([luteAt[0] + (i - 1.5) * 0.15, 1.35, luteAt[2] + 0.1], NOTE_COLOURS[i]);
    if (donkey.doing !== 'strum') donkey.do('strum');
  }

  function beat() {
    beats += 1;
    wild = Math.min(1, wild + 0.16);
    dent = 1;
    sound('drum');
    fx.bits([BAND.drum[0], 0.35, BAND.drum[1] + 0.15], 5, 1.2);
    fx.wave([BAND.drum[0], 0.4, BAND.drum[1] + 0.3], 0.45);
    fx.note([BAND.drum[0], 0.6, BAND.drum[1] + 0.2], NOTE_COLOURS[beats % 4]);
    if (dog.doing !== 'drum') dog.do('drum');
  }

  /** The birds leave the tree, one behind the other. */
  function leave() {
    const one = items.birds[gone];
    if (!one) return;
    gone += 1;
    cast.drop(one.object, [-3.9, 2.3, -1.6]);
    one.object.rotation.y = 0.15;
    cast.arc(one.object.position, { x: 5.6, y: 3.4, z: -2.2 }, 2.6, 0.25);
    sound('chirp');
  }

  function bow() {
    over = 0;
    for (const one of [donkey, dog, cat, cock]) {
      one.calling = 0;
      one.want = {};
    }
    donkey.sit = false;
    dog.sit = false;
    clock.later(0.5, () => {
      donkey.do('bow');
      dog.do('bow');
      cat.do('bow');
      cock.do('bow');
    });
    clock.later(1.2, () => {
      pip.setPose('cheer');
      cast.drop(items.flower, [pip.group.position.x + 0.3, 1, pip.group.position.z]);
      cast.arc(items.flower.position, { x: -0.25, y: 0.1, z: 1.4 }, 0.8, 1.1);
      sound('whoosh');
    });
  }

  /** Which strings a stroke from one point to the next went across. */
  function strummed(from, to) {
    for (let i = 0; i < 4; i += 1) {
      const [low, high] = ends(i);
      const y = (from.y + to.y) / 2;
      if (y > low.y + 24 || y < high.y - 24) continue;
      const x = low.x + ((y - low.y) / (high.y - low.y || 1)) * (high.x - low.x);
      if ((from.x - x) * (to.x - x) <= 0 && from.x !== to.x) pluck(i);
    }
  }

  const onDrum = (px, py) => {
    const s = spot(theatre, drumAt, 0.5);
    return Math.hypot(px - s.x, py - s.y) < s.r * 1.4;
  };

  return {
    tune: true,
    get steps() {
      return 0;
    },
    get done() {
      return over >= 3.2;
    },
    start() {
      theatre.box(0, 1.35, 5.6, 3, [0.05, 1.55, 5.9, 3.4]);
    },
    /** @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (over >= 0) return false;
      if (down) {
        finger = { x: px, y: py, moved: 0, drummed: onDrum(px, py) };
        if (finger.drummed) beat();
        return true;
      }
      if (!finger) return false;
      finger.moved += Math.hypot(px - finger.x, py - finger.y);
      if (!finger.drummed) strummed(finger, { x: px, y: py });
      finger.x = px;
      finger.y = py;
      return true;
    },
    lift() {
      // A tap on the lute sounds the string nearest to it; a tap elsewhere plays what there is too little of.
      if (finger && !finger.drummed && finger.moved < TAP) {
        const near = [0, 1, 2, 3].map((i) => {
          const [low, high] = ends(i);
          return Math.abs(finger.x - (low.x + high.x) / 2);
        });
        const i = near.indexOf(Math.min(...near));
        const s = spot(theatre, luteAt, 0.6);
        if (Math.hypot(finger.x - s.x, finger.y - s.y) < s.r * 1.6) pluck(i);
        else this.step();
      }
      finger = null;
    },
    step() {
      if (over >= 0) return;
      if (beats < BEATS && beats * STRUMS <= strums * BEATS) beat();
      else {
        pluck(strums % 4);
        pluck((strums + 1) % 4);
      }
    },
    byItself() {
      this.step();
    },
    coach() {
      if (over >= 0 || finger) return null;
      if (strums < STRUMS) {
        const s = spot(theatre, luteAt, 0.45);
        return { kind: 'drag', at: [{ ...s, x: s.x - s.unit * 0.4 }], to: { x: s.x + s.unit * 0.4, y: s.y } };
      }
      return { kind: 'tap', at: [spot(theatre, drumAt, 0.45)] };
    },
    help() {
      shows(pip, strums < STRUMS ? luteAt : drumAt, sound);
    },
    update(dt) {
      time += dt;
      clock.update(dt);
      for (let i = 0; i < 4; i += 1) {
        ring[i] = Math.max(0, ring[i] - dt * 1.5);
        lute.strings[i].shape(Math.sin(time * (34 + i * 5)) * ring[i] * 0.07);
      }
      dent = Math.max(0, dent - dt * 7);
      drum.skin.position.y = 0.515 - dent * 0.05;
      drum.object.scale.y = 0.55 * (1 - dent * 0.05);
      if (over >= 0) {
        over += dt;
        return;
      }
      wild = Math.max(0, wild - dt * 0.25);
      dog.want = { tongue: wild };
      cat.calling = wild > 0.15 ? 0.6 : 0;
      cat.want = wild > 0.15 ? { lids: 1, headR: theatre.calm ? 0 : Math.sin(time * 3) * 0.2 } : {};
      cock.calling = wild > 0.45 ? 0.7 : 0;
      pip.setPose(wild > 0.5 ? 'shake' : null);
      if (strums + beats >= 3 + gone * 2 && gone < items.birds.length) leave();
      items.birds.forEach((one) => { one.wings.scale.y = Math.sin(time * 18); });
      if (strums >= STRUMS && beats >= BEATS && !finger) bow();
    },
    stop() {
      clock.clear();
      finger = null;
    },
  };
}
