/**
 * @file Tap along to the beat: every tap makes everybody turn, hop or clap, on the next beat, all at once.
 * A tap beside the beat waits for it. The dance gets odder, and ends in one big turn.
 */

import { shows, spot, timers } from '../../../render/stage/kit.js';
import { BEAT, DANCING } from '../waltz.js';
import { finger } from './finger.js';

const TAPS = 9;
const MOVES = ['hop', 'twirl', 'big', 'jump', 'twirl', 'odd', 'hop', 'odd', 'end'];
/** A waltz counts 176 to the minute. */
const LONG = BEAT;

/** @param {import('../set.js').Stage} stage */
export function danceAct({ theatre, cast, sound, beat }) {
  const { pip } = cast.actors;
  const clock = timers();
  const hand = finger();
  let taps = 0;
  let after = -1;
  let t = 0;
  /** A move that waits for its beat. */
  let queued = 0;
  let floor = 0;

  const dancers = () => Object.entries(cast.actors).filter(([who, actor]) => who !== 'pip' && who !== 'wolf' && actor.group.visible);
  /** Those without a partner: they hop and clap along. */
  const others = () => dancers().filter(([who]) => !DANCING.includes(who));

  /** How long until the beat, and whether the tune keeps it. */
  function wait() {
    const pulse = beat();
    const [since, long] = pulse ? [pulse.since, pulse.long] : [t % LONG, LONG];
    return since < long * 0.15 ? 0 : long - since;
  }

  function move(kind) {
    // Every tap makes the waltz a little more.
    cast.waltz.lively(0.2 + (taps / TAPS) * 0.8);
    if (kind === 'twirl' || kind === 'end' || kind === 'jump') cast.waltz.whirl();
    for (const [who, actor] of others()) {
      if (kind === 'hop' || kind === 'jump') actor.hop?.(0.14);
      else if (kind === 'twirl' || kind === 'end') actor.do?.('twirl');
      else if (kind === 'big' && who !== 'hatter') actor.do?.('laugh');
    }
    if (kind === 'odd') {
      // The hatter takes the dog to dance, and Pip dances with his own tail.
      const { hatter } = cast.actors;
      const [x, z] = [hatter.group.position.x, hatter.group.position.z];
      const { hound } = cast;
      cast.seen(hound, true);
      if (hound.at.z < -10) hound.place(x - 0.55, z + 0.4, 0.5);
      hound.set({ up: 1, prance: 1 });
      hatter.do?.('give');
      cast.go.pip.go([[-1.9, 1.65], [-2.05, 1.9], [-2.3, 1.7], [-2.1, 1.5]], 1.2, 2.4);
    } else {
      pip.hop(0.22);
      cast.hound.set({ prance: 0 });
    }
    if (kind === 'end') {
      cast.hound.set({ up: 0 });
      sound('yay');
      for (let i = 0; i < 24; i += 1) cast.fx.petals.emit({ at: [-2.8 + (i % 12) * 0.5, 3.2 - Math.floor(i / 12) * 0.3, 0], speed: [0, -0.2, 0], long: 3, gravity: 0.3, sway: 0.7 });
    } else sound(kind === 'odd' ? 'giggle' : 'tick');
    // The floor lights up under each of them.
    for (const [, actor] of dancers()) cast.spark([actor.group.position.x, 0.08, actor.group.position.z + 0.2], 5, 0.6);
  }

  function tap() {
    if (taps >= TAPS || queued) return;
    const kind = MOVES[taps];
    taps += 1;
    queued = 1;
    clock.later(wait(), () => {
      queued = 0;
      move(kind);
      if (taps === TAPS) after = 0;
    });
  }

  /** Round the two who dance, high enough for the whole ring and hand to stay in the picture. */
  const middle = () => {
    const { prince, belle } = cast.go;
    return [(prince.me.x + belle.me.x) / 2, 0.4, (prince.me.z + belle.me.z) / 2 + 0.25];
  };
  /** One help is worth three taps: with no finger at all the dance still comes to its end. */
  const helped = () => {
    tap();
    clock.later(0.7, tap);
    clock.later(1.4, tap);
  };

  return {
    get steps() {
      return taps;
    },
    get done() {
      return after >= 2.2;
    },
    start() {
      theatre.box(0, 1.1, 6.2, 3.6, [0, 1.1, 4.6, 5]);
      theatre.slant(0.36);
      cast.waltz.start();
      cast.waltz.lively(0.2);
    },
    touch(px, py, down) {
      if (after >= 0 || taps >= TAPS) return false;
      if (down) {
        hand.down(px, py);
        tap();
      }
      return true;
    },
    lift() {
      hand.up();
    },
    step: tap,
    byItself: helped,
    coach() {
      if (taps >= TAPS || queued) return null;
      return { kind: 'tap', at: [spot(theatre, middle(), 0.6)] };
    },
    help() {
      shows(pip, middle(), sound);
    },
    update(dt) {
      t += dt;
      clock.update(dt);
      if (after >= 0) after += dt;
      // On every beat the floor glints, and everybody has one foot in the air.
      floor += dt;
      const pulse = beat();
      const long = pulse?.long ?? LONG;
      if (floor >= long && (!pulse || pulse.since < 0.1)) {
        floor = 0;
        cast.fx.sparks.emit({ at: [Math.sin(t * 7) * 2.6, 0.05, 0.6 + Math.cos(t * 5) * 0.5], speed: [0, 0.15, 0], size: 1.5, long: 0.5 });
      }
    },
    stop() {
      clock.clear();
      hand.up();
    },
  };
}
