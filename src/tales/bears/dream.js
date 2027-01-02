/**
 * @file What she dreams: stroke a bear, and his noise makes the dream. A growl is thunder, a mumble is wind
 * that takes her bed along, a squeak is a mouse in a nightcap. Two soon after each other mix.
 */

import { ring } from './kit.js';
import { BEDS, ROOM } from './places/home.js';

const WHO = /** @type {const} */ (['b1', 'b2', 'b3']);
const LINE = Object.freeze({ b1: 1, b2: 2, b3: 3 });
const NOISE = Object.freeze({ b1: ['rumble', 'thunder', 1.1], b2: ['mumble', 'wind', 1.6], b3: ['squeak', 'squeak', 0.7] });
/** Stroked this long, she has dreamed of it; and what was dreamed stays this long. */
const LONG = 0.7;
const STAYS = 1.4;
const CLOUD = Object.freeze([BEDS.b3.x - 0.6, ROOM.up + 2.05, 0.2]);
/** From the last dream to the end of its sentence. */
const TOLD = 2.4;
/** It is the thing to look at, so it is large. */
const SIZE = 1.45;

/** @param {import('./set.js').Stage} stage */
export function dreamAct({ theatre, cast, sound }) {
  const { actors, things } = cast;
  const { dream } = things;
  const stroked = { b1: 0, b2: 0, b3: 0 };
  /** How long each picture is still in the cloud. */
  const shown = { b1: 0, b2: 0, b3: 0 };
  const noise = { b1: 0, b2: 0, b3: 0 };
  const counted = new Set();
  let on = null;
  /** Whom she dreamed of last: that picture stays. @type {'b1'|'b2'|'b3'} */
  let last = 'b3';
  /** Where the finger came down and when: a short touch is a tap. @type {{ who: string|null, at: number }|null} */
  let tapped = null;
  let auto = null;
  let done = false;
  let closing = -1;
  let time = 0;
  let say = null;

  const body = (who) => [actors[who].group.position.x, 0.85 * actors[who].group.scale.x, actors[who].group.position.z];
  const next = () => WHO.find((who) => !counted.has(who)) ?? 'b1';

  function under(px, py) {
    let best = null;
    let least = 130;
    for (const who of WHO) {
      const at = theatre.onScreen(...body(who));
      const d = Math.hypot(at.x - px, at.y - py);
      if (d < least) {
        least = d;
        best = who;
      }
    }
    return best;
  }

  function stroke(who, dt) {
    const [how, what, every] = NOISE[who];
    noise[who] -= dt;
    if (noise[who] <= 0) {
      noise[who] = every;
      actors[who].do(how);
      sound(what);
    }
    shown[who] = STAYS;
    if (closing < 0) last = who;
    stroked[who] += dt;
    if (stroked[who] >= LONG && !counted.has(who)) {
      counted.add(who);
      say = [LINE[who], LINE[who]];
    }
  }

  function picture() {
    const { rain, gust, mouse, brolly, bolts } = dream.userData;
    dream.visible = true;
    rain.visible = shown.b1 > 0;
    gust.visible = shown.b2 > 0;
    mouse.visible = shown.b3 > 0;
    // A mouse in a thunderstorm has an umbrella.
    brolly.visible = shown.b1 > 0 && shown.b3 > 0;
    const calm = theatre.calm;
    bolts.forEach((bolt, i) => {
      bolt.visible = calm || Math.sin(time * 11 + i * 2.4) > -0.2;
    });
    gust.position.x = calm ? 0 : Math.sin(time * 2.6) * 0.16;
    gust.rotation.z = calm ? 0 : Math.sin(time * 3.4) * 0.16;
    mouse.position.x = shown.b2 > 0 ? gust.position.x : 0;
    mouse.position.y = -0.12 + (calm ? 0 : Math.abs(Math.sin(time * 4)) * 0.05);
  }

  return {
    get steps() {
      return counted.size;
    },
    get done() {
      return done;
    },
    get say() {
      return say;
    },
    start() {
      dream.visible = true;
      dream.position.set(CLOUD[0], CLOUD[1], CLOUD[2]);
      dream.scale.setScalar(SIZE);
      picture();
    },
    touch(px, py, first) {
      if (done) return false;
      auto = null;
      on = under(px, py);
      if (first) tapped = { who: on, at: time };
      return Boolean(on);
    },
    lift() {
      on = null;
      // A tap tickles for a moment too; beside them all it finds who has not been heard yet.
      if (!done && tapped && time - tapped.at < 0.35) auto = { who: tapped.who ?? next(), t: 0.7 };
      tapped = null;
    },
    step() {
      if (!done) auto = { who: next(), t: LONG + 0.3 };
    },
    byItself() {
      this.step();
    },
    help() {
      actors[next()].do('sniff');
      sound('sniff');
    },
    coach() {
      if (done || on || auto || counted.size === 3) return null;
      const first = next();
      return { kind: 'hold', at: [first, ...WHO.filter((w) => w !== first)].map((w) => ring(theatre, body(w), 0.4 * actors[w].group.scale.x)) };
    },
    update(dt) {
      time += dt;
      for (const who of WHO) shown[who] = Math.max(0, shown[who] - dt);
      if (auto) {
        auto.t -= dt;
        if (auto.t <= 0) auto = null;
      }
      if (!done) {
        const who = auto?.who ?? on;
        if (who) stroke(who, dt);
        if (closing < 0 && counted.size === 3 && !who) closing = 0;
      }
      if (closing >= 0) {
        closing += dt;
        if (closing > 1 && !done) {
          done = true;
          // She snores on under her quilt.
          sound('snore');
        }
        // The last picture stays until its sentence has been read.
        dream.scale.setScalar(SIZE * Math.max(0.001, 1 - Math.max(0, closing - TOLD) * 1.6));
        if (closing > TOLD + 0.7) dream.visible = false;
        else shown[last] = STAYS;
      }
      if (dream.visible) picture();
    },
    stop() {
      dream.visible = false;
    },
  };
}
