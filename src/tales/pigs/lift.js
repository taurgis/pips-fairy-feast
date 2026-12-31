/**
 * @file "What is heavy?": lift a sheaf of straw, a plank and a stone. Straw comes at once and floats down,
 * wood hangs behind the finger, and stone gives way only slowly and falls with a thud. In any order.
 */

import { WEIGHTS } from './spots.js';

const KINDS = Object.freeze({
  /** How high it can go, how high it goes by itself, how fast it follows, how it falls, and when it counts. */
  straw: { most: 1.7, own: 1.0, pull: 14, damp: 7, fall: 1.1, counts: 0.55, pig: 'p1', sound: 'straw', feels: 'laugh', cry: 'giggle' },
  wood: { most: 1.2, own: 0.7, pull: 4.2, damp: 1.6, fall: 6, counts: 0.4, pig: 'p2', sound: 'plank', feels: 'push', cry: 'oink' },
  stone: { most: 0.55, own: 0.4, pull: 3, damp: 3, fall: 11, counts: 0.2, pig: 'p3', sound: 'thud', feels: 'wipe', cry: 'grunt' },
});
const NAMES = /** @type {(keyof typeof KINDS)[]} */ (Object.keys(KINDS));
/** A tap lifts for this long at least. */
const LEAST = 1.3;

/** @param {import('./set.js').Stage} stage */
export function liftAct({ theatre, cast, sound }) {
  const { things, actors } = cast;
  const items = Object.fromEntries(NAMES.map((name) => [name, { h: 0, v: 0, x: 0, goal: null, held: 0, counted: false, up: false, t: 0 }]));
  let finger = null;
  let grabbed = null;
  let hint = 0;
  let hinted = null;
  let time = 0;
  /** Seconds until everybody cheers. */
  let party = 0;

  const rest = (name) => WEIGHTS[name];
  const next = () => NAMES.find((name) => !items[name].counted && !items[name].up);

  function take(name) {
    const item = items[name];
    if (!item.up) sound(name === 'stone' ? 'grunt' : KINDS[name].sound === 'straw' ? 'straw' : 'creak');
    item.up = true;
    item.held = LEAST;
    item.goal = null;
    actors[KINDS[name].pig].look([rest(name)[0], 0.3, rest(name)[2]]);
    actors.pip.look([rest(name)[0], 0.8, rest(name)[2]]);
  }

  function step() {
    const name = next();
    if (name) take(name);
  }

  return {
    get steps() {
      return NAMES.filter((name) => items[name].counted).length;
    },
    get done() {
      return party <= 0 && NAMES.every((name) => items[name].counted && !items[name].up && items[name].h === 0);
    },
    start() {
      theatre.box(0.1, 1.15, 6.4, 3.4, [0, 1.05, 4.9, 3]);
    },
    /** @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (down) {
        const list = NAMES.map((name) => ({ what: name, at: [rest(name)[0], rest(name)[1] + items[name].h, rest(name)[2]], r: 1, run() {} }));
        const hit = theatre.nearest(list, px, py);
        if (!hit) return false;
        grabbed = hit.what;
        take(grabbed);
      }
      if (!grabbed) return false;
      finger = theatre.atDepth(px, py, rest(grabbed)[2]);
      return true;
    },
    lift() {
      grabbed = null;
      finger = null;
    },
    step,
    byItself: step,
    coach() {
      if (grabbed) return null;
      const left = NAMES.filter((name) => !items[name].counted && !items[name].up);
      if (!left.length) return null;
      const at = left.map((name) => {
        const on = theatre.onScreen(rest(name)[0], rest(name)[1] + 0.15, rest(name)[2]);
        return { x: on.x, y: on.y, r: Math.max(30, on.unit * 0.55) };
      });
      const up = theatre.onScreen(rest(left[0])[0], rest(left[0])[1] + 1.2, rest(left[0])[2]);
      return { kind: 'drag', at, to: { x: up.x, y: up.y } };
    },
    help() {
      hinted = next() ?? null;
      if (!hinted) return;
      hint = 1.6;
      actors.pip.look([rest(hinted)[0], 0.4, rest(hinted)[2]]);
      actors.pip.setPose('point');
      sound('soft');
    },
    update(dt) {
      time += dt;
      if (party > 0) {
        party -= dt;
        if (party <= 0) cast.party([0, 1.6, 0.6]);
      }
      hint = Math.max(0, hint - dt);
      if (hint === 0 && hinted) {
        hinted = null;
        actors.pip.setPose(null);
      }
      for (const name of NAMES) {
        const kind = KINDS[name];
        const item = items[name];
        const thing = things[name];
        const [x, y, z] = rest(name);
        item.held = Math.max(0, item.held - dt);
        const holding = grabbed === name && finger;
        if (item.up && (holding || item.held > 0)) {
          const want = holding ? Math.max(kind.own * 0.8, Math.min(kind.most, finger[1] - y)) : kind.own;
          item.v += (kind.pull * kind.pull * 0.6 * (want - item.h) - kind.damp * 2 * item.v) * dt;
          item.h = Math.max(0, item.h + item.v * dt);
          if (holding) item.x += (Math.max(-0.5, Math.min(0.5, finger[0] - x)) - item.x) * Math.min(1, dt * kind.pull * 0.5);
          if (!item.counted && item.h >= kind.counts) {
            item.counted = true;
            actors[kind.pig].look(null);
            actors[kind.pig].hop(0.16);
            actors[kind.pig].do(kind.feels);
            sound(kind.cry);
            cast.fx.stars([x + item.x, y + item.h + 0.2, z], 8);
            if (NAMES.every((other) => items[other].counted)) party = 0.9;
          }
        } else if (item.up) {
          // Let go: straw drifts, wood drops and bounces once, stone drops with a thud.
          item.v -= kind.fall * dt;
          if (name === 'straw') item.v = Math.max(-0.45, item.v);
          item.h += item.v * dt;
          item.x *= Math.exp(-dt * (name === 'straw' ? 0.6 : 3));
          if (item.h <= 0) {
            item.h = 0;
            if (name !== 'straw' && item.v < -1.2) {
              sound(name === 'stone' ? 'thud' : 'plank');
              cast.dust(x + item.x, z, name === 'stone' ? 1.5 : 0.8);
              item.v = name === 'wood' ? -item.v * 0.25 : 0;
            } else item.v = 0;
            if (item.v === 0) item.up = false;
          }
        }
        const float = name === 'straw' && item.h > 0.05 ? Math.sin(time * 3) * 0.09 : 0;
        const beat = hinted === name ? Math.abs(Math.sin(hint * 7)) * 0.12 : 0;
        thing.position.set(x + item.x + float, y + item.h + beat, z);
        // Wood hangs behind, so one end trails.
        thing.rotation.z = name === 'wood' ? Math.max(-0.5, Math.min(0.5, -item.v * 0.22 + Math.sin(time * 2.2) * 0.04 * Math.min(1, item.h * 3))) : float * 1.5;
      }
    },
    stop() {},
  };
}
