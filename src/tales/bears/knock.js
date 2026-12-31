/**
 * @file Knock, on whatever you like. Every place has its own knock, and after each one both hold their
 * breath and listen. At the third the door opens by itself.
 */

import { ring } from './kit.js';
import { DOOR, PIPE, ROOFTOP, WINDOW } from './places/front.js';

const SPOTS = Object.freeze({
  door: { at: [DOOR.x, 1.15, -1.05], r: 0.55, stand: [DOOR.x + 0.4, -0.55], turn: 3.45, noise: 'plank' },
  window: { at: WINDOW, r: 0.55, stand: [WINDOW[0] - 0.15, -0.6], turn: 3.14, noise: 'clink' },
  pipe: { at: PIPE, r: 0.45, stand: [PIPE[0] - 0.35, -0.55], turn: 2.55, noise: 'dong' },
  roof: { at: ROOFTOP, r: 0.6, stand: [DOOR.x + 0.9, -0.3], turn: 3.3, noise: 'thud' },
});
const FIST = Object.freeze({ upRx: 1.15, elR: 1.55 });
const HIT = Object.freeze({ upRx: 1.55, elR: 0.55 });
const DOWN = Object.freeze({ upLz: 0.3, upRz: 0.3 });
const LISTEN = 1.3;

/** @param {import('./set.js').Stage} stage */
export function knockAct({ theatre, cast, places, sound }) {
  const { goud, pip } = cast.actors;
  const { go, things } = cast;
  const { front } = places;
  let count = 0;
  /** What is being knocked on, and how far the knock is. */
  let now = null;
  let phase = '';
  let t = 0;
  let done = false;
  let fall = -1;

  function knock(name) {
    if (done || now || count >= 3) return;
    now = SPOTS[name];
    phase = 'walk';
    t = 0;
    goud.want = { ...DOWN };
    goud.look(now.at);
    const { me } = go.goud;
    if (Math.hypot(me.x - now.stand[0], me.z - now.stand[1]) > 0.15) go.goud.go([now.stand], now.turn, 1.7);
    else go.goud.face(now.turn);
  }

  function hit() {
    count += 1;
    sound(now.noise);
    if (now === SPOTS.door) front.knock();
    if (now === SPOTS.roof) {
      goud.hop(0.2);
      fall = 0;
      things.moss.visible = true;
    }
    cast.fx.dust(now.at[0], now.at[2] + 0.1, 0.35, now.at[1] - 0.1);
  }

  return {
    get steps() {
      return done ? 1 : 0;
    },
    get done() {
      return done;
    },
    start() {
      theatre.box(0.45, 1.55, 5.6, 3.6, [0.65, 1.55, 4.8, 3.9]);
      goud.want = { ...FIST };
      pip.poke(1);
    },
    touch(px, py, first) {
      if (done) return false;
      if (!first) return true;
      // Anywhere will do: the nearest place is meant.
      let best = 'door';
      let least = Infinity;
      for (const [name, s] of Object.entries(SPOTS)) {
        const on = theatre.onScreen(s.at[0], s.at[1], s.at[2]);
        const d = Math.hypot(on.x - px, on.y - py);
        if (d < least) {
          least = d;
          best = name;
        }
      }
      knock(best);
      return true;
    },
    step: () => knock('door'),
    byItself: () => knock('door'),
    help() {
      pip.poke(1);
      sound('soft');
    },
    coach() {
      if (done || now || count >= 3) return null;
      return { kind: 'tap', at: Object.values(SPOTS).map((s) => ring(theatre, s.at, s.r)) };
    },
    update(dt) {
      if (fall >= 0 && fall < 1) {
        // A cushion of moss off the roof, onto Pip.
        fall = Math.min(1, fall + dt * 1.4);
        const head = [pip.group.position.x, 1.12, pip.group.position.z + 0.12];
        things.moss.position.set(ROOFTOP[0] + (head[0] - ROOFTOP[0]) * fall, ROOFTOP[1] + (head[1] - ROOFTOP[1]) * fall * fall, ROOFTOP[2] + (head[2] - ROOFTOP[2]) * fall);
        things.moss.rotation.z = (1 - fall) * 5;
        if (fall === 1) {
          sound('puff');
          pip.poke(1);
        }
      }
      if (!now) return;
      t += dt;
      if (phase === 'walk') {
        if (go.goud.going && t < 3) return;
        phase = 'lift';
        t = 0;
        goud.want = { ...FIST };
      } else if (phase === 'lift' && t > 0.35) {
        phase = 'hit';
        t = 0;
        goud.want = { ...HIT };
        hit();
      } else if (phase === 'hit' && t > 0.2) {
        phase = 'listen';
        t = 0;
        goud.want = { ...DOWN, pitch: 0.16, headR: 0.22 };
        pip.look(now.at);
      } else if (phase === 'listen' && t > LISTEN) {
        goud.want = count >= 3 ? { ...DOWN } : { ...FIST };
        if (count < 3) {
          now = null;
          return;
        }
        // The door opens by itself.
        phase = 'open';
        t = 0;
        if (now !== SPOTS.door) go.goud.go([SPOTS.door.stand], SPOTS.door.turn, 1.5);
        front.door(1);
        sound('creak');
      } else if (phase === 'open') {
        if (t > 0.5 && !goud.doing) {
          goud.look([pip.group.position.x, 0.7, pip.group.position.z]);
          pip.look([DOOR.x, 1.1, -1.2]);
        }
        if (t > 1.8 && !go.goud.going) done = true;
      }
    },
    stop() {
      things.moss.visible = false;
    },
  };
}
