/**
 * @file Sing with the bird. The white one sings three notes and a flower nods with each; then it looks at
 * you with its head aside. Every bell has its own note, a stroke over all of them is a run, and what was
 * played the bird sings back with a trill on top, dancing, rounder with pride.
 */

import { BELL, BELLS, BOUGH } from '../places/wood.js';
import { spot, TAP, timers, shows } from '../../../render/stage/kit.js';

/** The notes of the five bells, all of one chord, low to high. */
const NOTES = ['bell0', 'bell1', 'bell2', 'bell3', 'bell4'];
/** What the bird sings first. */
const SONG = [1, 3, 2];
/** How long after the last note the bird answers. */
const PAUSE = 1.1;

/** @param {import('../set.js').Stage} stage */
export function singAct({ theatre, cast, places, sound }) {
  const { hans, gretel, pip } = cast.actors;
  const { white } = cast.birds;
  const { wood } = places;
  const clock = timers();
  let time = 0;
  /** What the child has played. */
  const played = [];
  let quiet = 0;
  let finger = null;
  let under = -1;
  let answered = -1;
  let showing = 0;

  const bellAt = (i) => [BELLS[i][0], 0.6, BELLS[i][2] + 0.16];
  const note = () => [BOUGH[0], BOUGH[1] + 0.45, BOUGH[2]];

  /** A bell rings. @param {number} i */
  function ring(i) {
    wood.ring(i);
    sound(NOTES[i]);
    cast.fx.spark([BELLS[i][0], 0.75, BELLS[i][2] + 0.2], 3);
    cast.fx.note([BELLS[i][0], 0.95, BELLS[i][2] + 0.2], BELL[i]);
  }

  function play(i) {
    if (answered >= 0 || showing > 0) return;
    ring(i);
    played.push(i);
    quiet = 0;
    hans.look(bellAt(i));
    gretel.look(bellAt(i));
    white.face(Math.atan2(BELLS[i][0] - BOUGH[0], BELLS[i][2] - BOUGH[2]));
  }

  /** The bird sings the song, and a flower nods with each note. */
  function lead() {
    showing = SONG.length * 0.55 + 0.5;
    SONG.forEach((i, n) => clock.later(n * 0.55, () => {
      white.sing(0.4);
      ring(i);
      cast.fx.note(note());
    }));
  }

  /** What was played, sung back with a trill, and danced to. */
  function answer() {
    answered = 0;
    const tune = played.slice(-4);
    tune.forEach((i, n) => clock.later(0.2 + n * 0.3, () => {
      white.sing(0.35);
      ring(i);
      cast.fx.note(note());
    }));
    const end = 0.2 + tune.length * 0.3;
    clock.later(end, () => {
      white.sing(1.1, true);
      white.dance(1.8);
      sound('trill');
    });
    clock.later(end + 0.6, () => {
      white.proud(2.5);
      hans.do('laugh');
      gretel.do('jump');
      pip.setPose('cheer');
    });
    clock.later(end + 2, () => {
      pip.setPose(null);
      white.fly([BOUGH[0] + 0.5, BOUGH[1] + 0.5, BOUGH[2] + 0.3], 0.7);
      sound('soft');
    });
    clock.later(end + 2.8, () => {
      white.face(-1.9);
      hans.look([BOUGH[0] + 0.5, BOUGH[1] + 0.5, BOUGH[2]]);
      gretel.look([BOUGH[0] + 0.5, BOUGH[1] + 0.5, BOUGH[2]]);
    });
  }

  /** Which bell is under a finger, or -1. */
  function bellUnder(px, py) {
    const hit = theatre.nearest(BELLS.map((_, i) => ({ at: bellAt(i), r: 0.5, what: String(i), run() {} })), px, py);
    return hit ? Number(hit.what) : -1;
  }

  return {
    get steps() {
      return answered >= 0 ? 1 : 0;
    },
    get done() {
      return answered >= 0.2 + Math.min(4, played.length) * 0.3 + 3.2;
    },
    start() {
      theatre.box(0.1, 1.25, 4.8, 3.2, [0.05, 1.3, 6, 5]);
      lead();
    },
    /** @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (answered >= 0) return false;
      if (down) {
        finger = { x: px, y: py, moved: false };
        under = bellUnder(px, py);
        if (under >= 0) play(under);
        else if (theatre.nearest([{ at: note(), r: 0.6, what: 'bird', run() {} }], px, py)) lead();
        return true;
      }
      if (!finger) return false;
      if (Math.hypot(px - finger.x, py - finger.y) > TAP) finger.moved = true;
      const i = bellUnder(px, py);
      if (i >= 0 && i !== under) play(i);
      under = i;
      return true;
    },
    lift() {
      finger = null;
      under = -1;
    },
    step() {
      play(SONG[played.length % SONG.length]);
    },
    byItself() {
      this.step();
    },
    coach() {
      if (answered >= 0 || showing > 0 || finger || played.length) return null;
      const from = spot(theatre, bellAt(0), 0.4);
      const to = theatre.onScreen(...bellAt(4));
      return { kind: 'drag', at: [from], to: { x: to.x, y: to.y } };
    },
    help() {
      shows(pip, bellAt(2), sound);
      lead();
    },
    update(dt) {
      time += dt;
      showing = Math.max(0, showing - dt);
      clock.update(dt);
      if (answered >= 0) {
        answered += dt;
        return;
      }
      if (played.length && !finger) {
        quiet += dt;
        if (quiet >= PAUSE) answer();
      } else if (!showing && time % 4 < dt) {
        white.sing(0.3);
        sound('chirp');
      }
    },
    stop() {
      clock.clear();
      finger = null;
    },
  };
}
