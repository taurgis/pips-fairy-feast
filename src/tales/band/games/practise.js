/**
 * @file The rehearsal: a lute and a drum as large as the picture. A stroke over the strings makes them bend
 * and tremble, a tap on the drum dents it and dust jumps up. The wilder it gets, the longer the dog's tongue;
 * the cat sings with closed eyes and the birds leave,
 * nest and all. At the end Pip throws them his flower.
 */

import { Vector3 } from 'three';
import { shows, spot, TAP, timers } from '../../../render/stage/kit.js';
import { beatPaw, DRUM_NOTES, DRUM_SKIN, LUTE_NOTES, onLute, strumPaw } from '../players.js';
import { NOTE_COLOURS } from '../spots.js';

const NOTES = ['lute', 'lute2', 'lute3', 'lute4'];
/** What is enough of a rehearsal. */
const STRUMS = 6;
const BEATS = 4;
/** Where the flower falls: on the road before the drum, in full view. */
const LANDS = [DRUM_SKIN[0] - 0.4, 0.08, DRUM_SKIN[2] + 0.45];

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

  const drumAt = [DRUM_SKIN[0], DRUM_SKIN[1], DRUM_SKIN[2]];
  const luteAt = () => onLute(cast, 0, 0.54);
  /** A string on the screen: its foot and its head. */
  const ends = (i) => [0.3, 1.35].map((y) => {
    const p = onLute(cast, lute.strings[i].x, y);
    return theatre.onScreen(p[0], p[1], p[2]);
  });
  /** How far a finger is from a string on the screen. */
  function apart(from, i) {
    const [a, b] = ends(i);
    const [dx, dy] = [b.x - a.x, b.y - a.y];
    const k = Math.max(0, Math.min(1, ((from.x - a.x) * dx + (from.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(from.x - a.x - dx * k, from.y - a.y - dy * k);
  }
  /** Seconds since the donkey's last stroke and since each paw of the dog came down. */
  let plucked = 9;
  const paws = [9, 9];
  const flight = new Vector3();

  function pluck(i) {
    ring[i] = 1;
    strums += 1;
    wild = Math.min(1, wild + 0.12);
    sound(NOTES[i]);
    fx.note([LUTE_NOTES[0] + (i - 1.5) * 0.12, LUTE_NOTES[1], LUTE_NOTES[2]], NOTE_COLOURS[i]);
    if (plucked > 0.25) plucked = 0;
  }

  function beat() {
    beats += 1;
    wild = Math.min(1, wild + 0.16);
    dent = 1;
    sound('drum');
    fx.bits([DRUM_SKIN[0], DRUM_SKIN[1] + 0.05, DRUM_SKIN[2] + 0.15], 5, 1.2);
    fx.wave([DRUM_SKIN[0], DRUM_SKIN[1] + 0.1, DRUM_SKIN[2] + 0.3], 0.45);
    fx.note(DRUM_NOTES, NOTE_COLOURS[beats % 4]);
    // One paw and then the other.
    paws[beats % 2] = 0;
  }

  /**
   * The birds have heard enough: they look at each other, try their wings, take hold of the rim and fly off
   * with their nest.
   */
  function leave() {
    const { object, birds } = items.flock;
    gone += 1;
    if (gone === 1) birds.forEach((one, i) => { one.object.rotation.y = i % 2 ? Math.PI : 0; });
    else if (gone === 3) birds.forEach((one) => { cast.arc(one.object.position, { x: one.object.position.x, y: 0.19, z: one.object.position.z }, 0.35, 0.05); });
    else if (gone === 4) {
      birds.forEach((one) => { one.object.rotation.y = 0.1; });
      cast.arc(object.position, { x: 5.6, y: 3.5, z: -3 }, 2.6, 0.45);
    }
    sound('chirp');
  }

  function bow() {
    over = 0;
    while (gone < 4) leave();
    for (const one of [donkey, dog, cat, cock]) one.calling = 0;
    cat.want = {};
    donkey.want = { paw: strumPaw(-1) };
    // His paws rest on the skin: on the way down they would go through the drum.
    dog.want = { paw: beatPaw(0.13), paw2: beatPaw(0.13) };
    clock.later(0.5, () => {
      donkey.do('nod');
      dog.do('nod');
      cat.do('bow');
      cock.do('bow');
    });
    // Pip throws his flower with a toss of his head.
    clock.later(1.3, () => {
      pip.setPose(null);
      pip.look([donkey.group.position.x, 1.6, 0.6]);
    });
    clock.later(1.65, () => {
      const { flower } = items;
      flower.getWorldPosition(flight);
      cast.drop(flower, flight.toArray());
      flower.rotation.set(0, pip.group.rotation.y, 0);
      pip.look(null);
      pip.hop(0.14);
      cast.arc(flower.position, { x: LANDS[0], y: LANDS[1], z: LANDS[2] }, 0.85, 0.8, (k) => {
        flower.rotation.set(-1.15 * k, pip.group.rotation.y * (1 - k), Math.PI * 2 * k);
      });
      sound('whoosh');
    });
  }

  /** Which strings a stroke from one point to the next went across. */
  function strummed(from, to) {
    for (let i = 0; i < 4; i += 1) {
      const [low, high] = ends(i);
      const y = (from.y + to.y) / 2;
      // The string as a line on the screen, and on which side of it each end of the stroke lies.
      const side = (p) => (high.x - low.x) * (p.y - low.y) - (high.y - low.y) * (p.x - low.x);
      const along = ((from.x + to.x) / 2 - low.x) * (high.x - low.x) + (y - low.y) * (high.y - low.y);
      const k = along / ((high.x - low.x) ** 2 + (high.y - low.y) ** 2 || 1);
      if (k > -0.2 && k < 1.2 && side(from) * side(to) <= 0 && side(from) !== side(to)) pluck(i);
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
      theatre.box(0, 1.35, 5.6, 3, [0.05, 2.05, 5.9, 3.4]);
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
        const near = [0, 1, 2, 3].map((i) => apart(finger, i));
        const i = near.indexOf(Math.min(...near));
        const s = spot(theatre, luteAt(), 0.6);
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
        const s = spot(theatre, luteAt(), 0.45);
        return { kind: 'drag', at: [{ ...s, x: s.x - s.unit * 0.4 }], to: { x: s.x + s.unit * 0.4, y: s.y } };
      }
      return { kind: 'tap', at: [spot(theatre, drumAt, 0.45)] };
    },
    help() {
      shows(pip, strums < STRUMS ? luteAt() : drumAt, sound);
    },
    update(dt) {
      time += dt;
      clock.update(dt);
      plucked += dt;
      paws[0] += dt;
      paws[1] += dt;
      const { object, birds } = items.flock;
      birds.forEach((one, i) => { one.wings.scale.y = gone >= 2 && !theatre.calm ? Math.sin(time * 18 + i) : 1; });
      // The nest sways under them as they go.
      object.rotation.z = gone >= 4 && !theatre.calm ? Math.sin(time * 7) * 0.08 : 0;
      for (let i = 0; i < 4; i += 1) {
        ring[i] = Math.max(0, ring[i] - dt * 1.5);
        lute.strings[i].shape(Math.sin(time * (34 + i * 5)) * ring[i] * 0.07);
      }
      dent = Math.max(0, dent - dt * 7);
      drum.skin.position.y = 0.515 - dent * 0.05;
      drum.object.scale.y = drum.object.scale.x * (1 - dent * 0.05);
      if (over >= 0) {
        over += dt;
        return;
      }
      wild = Math.max(0, wild - dt * 0.25);
      donkey.want = { paw: strumPaw(plucked), headP: plucked < 0.4 ? 0.12 : 0 };
      dog.want = { tongue: wild, paw: beatPaw(paws[0]), paw2: beatPaw(paws[1]), wag: Math.min(...paws) < 0.6 ? 0.9 : 0 };
      cat.calling = wild > 0.15 ? 0.6 : 0;
      cat.want = wild > 0.15 ? { lids: 1, headR: theatre.calm ? 0 : Math.sin(time * 3) * 0.2 } : {};
      cock.calling = wild > 0.45 ? 0.7 : 0;
      pip.setPose(wild > 0.5 ? 'shake' : null);
      if (strums + beats >= 3 + gone * 2 && gone < 4) leave();
      if (strums >= STRUMS && beats >= BEATS && !finger) bow();
    },
    stop() {
      clock.clear();
      finger = null;
    },
  };
}
