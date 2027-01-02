/**
 * @file "What is heavy?": lift a sheaf of straw, a plank and a stone. Straw comes at once and floats down,
 * wood hangs behind the finger and swings, and stone gives way only slowly and falls with a thud. In any order.
 * Pip shows it first: he hardly gets the stone off the ground. Straw comes down on a little head.
 */

import { START, WEIGHTS } from './spots.js';

const KINDS = Object.freeze({
  /** How high it can go, how high it goes by itself, how fast it follows, how it falls, and when it counts. */
  straw: { most: 1.3, own: 0.85, pull: 14, damp: 7, fall: 1.1, counts: 0.55, pig: 'p1', sound: 'straw', feels: 'laugh', cry: 'giggle' },
  wood: { most: 0.9, own: 0.6, pull: 4.2, damp: 1.6, fall: 6, counts: 0.4, pig: 'p2', sound: 'plank', feels: 'push', cry: 'oink' },
  stone: { most: 0.55, own: 0.4, pull: 3, damp: 3, fall: 11, counts: 0.2, pig: 'p3', sound: 'thud', feels: 'wipe', cry: 'grunt' },
});
const NAMES = /** @type {(keyof typeof KINDS)[]} */ (Object.keys(KINDS));
/** A tap lifts for this long at least. */
const LEAST = 1.3;
/** How long Pip struggles with the stone before the child has it, and how high the head of the first pig is. */
const SHOW = 3.4;
/** Where Pip stands to get his paws on the stone: behind it, so that he stays in the picture. */
const AT_STONE = [1.95, 0.95];
const HEAD = 0.88;

/** @param {import('./set.js').Stage} stage */
export function liftAct({ theatre, cast, sound }) {
  const { things, actors } = cast;
  const items = Object.fromEntries(NAMES.map((name) => [name, { h: 0, v: 0, x: 0, z: 0, held: 0, counted: false, up: false, worn: 0 }]));
  let finger = null;
  let grabbed = null;
  let hint = 0;
  let hinted = null;
  let time = 0;
  /** Seconds until everybody cheers. */
  let party = 0;
  /** How long Pip has been showing it, or -1 when he has done. */
  let show = 0;
  let panted = 0;
  /** All three were lifted and lie still: from then on the story has them. */
  let rested = false;
  const { pip, p1, p3 } = actors;

  const rest = (name) => WEIGHTS[name];
  const next = () => NAMES.find((name) => !items[name].counted && !items[name].up);

  /** Pip goes to the stone and puts his paws on it, or goes back to where he sat. @param {boolean} on */
  function toStone(on) {
    if (on) {
      cast.sit('pip', false);
      cast.go.pip.go([AT_STONE], -0.45, 2.2);
    } else {
      pip.holds(false);
      cast.go.pip.go([START.pip], -0.65, 1.8);
    }
  }

  /** Pip's go at the stone is over, or the child takes it from him. */
  function shown() {
    if (show < 0) return;
    if (show < 2.6) toStone(false);
    show = -1;
    pip.look(null);
  }

  function take(name) {
    const item = items[name];
    shown();
    if (!item.up) sound(name === 'stone' ? 'grunt' : KINDS[name].sound === 'straw' ? 'straw' : 'creak');
    item.up = true;
    item.held = LEAST;
    item.worn = 0;
    actors[KINDS[name].pig].look([rest(name)[0], 0.3, rest(name)[2]]);
    actors.pip.look([rest(name)[0], 0.8, rest(name)[2]]);
  }

  function step() {
    const name = next();
    if (name) take(name);
  }

  /** Let go: straw drifts down onto a head, wood drops and bounces once, stone drops with a thud. */
  function fall(name, item, dt) {
    const kind = KINDS[name];
    const [x, , z] = rest(name);
    if (name === 'straw' && item.worn > 0) {
      // It sits there a moment, and then slides off.
      item.worn -= dt;
      if (item.worn <= 0) item.worn = -1;
      return;
    }
    item.v -= kind.fall * dt;
    if (name === 'straw') item.v = Math.max(-0.45, item.v);
    item.h += item.v * dt;
    const onHead = name === 'straw' && item.worn === 0 && p1.group.visible;
    if (onHead) {
      const k = 1 - Math.exp(-dt * 3.5);
      item.x += (p1.group.position.x - x - item.x) * k;
      item.z += (p1.group.position.z - z - item.z) * k;
      if (item.h <= HEAD && item.v < 0 && Math.abs(item.x + x - p1.group.position.x) < 0.3) {
        Object.assign(item, { h: HEAD, v: 0, worn: 1 });
        p1.do('laugh');
        sound('giggle');
        return;
      }
    } else {
      const k = Math.exp(-dt * (name === 'straw' ? 2.5 : 3));
      item.x *= k;
      item.z *= k;
    }
    if (item.h > 0) return;
    item.h = 0;
    if (name !== 'straw' && item.v < -1.2) {
      sound(name === 'stone' ? 'thud' : 'plank');
      cast.dust(x + item.x, z, name === 'stone' ? 1.5 : 0.8);
      // The ground shakes: everybody jumps.
      if (name === 'stone') for (const who of ['p1', 'p2', 'mama', 'pip']) actors[who].hop(0.2);
      item.v = name === 'wood' ? -item.v * 0.25 : 0;
    } else item.v = 0;
    if (item.v === 0) Object.assign(item, { up: false, worn: 0, z: 0 });
  }

  /** Who holds on to the stone is stretched long, and Pip comes to help, panting. */
  function heavy(dt) {
    const item = items.stone;
    const holding = grabbed === 'stone';
    const long = holding ? 0.12 + item.h * 0.5 : 0;
    const s = p3.height;
    p3.group.scale.set(s * (1 - long * 0.35), s * (1 + long), s * (1 - long * 0.35));
    if (!holding) {
      if (panted > 0) {
        panted = 0;
        toStone(false);
      }
      return;
    }
    if (panted === 0) {
      toStone(true);
      p3.do('push');
    }
    if (!cast.go.pip.going) pip.holds(true);
    const before = panted;
    panted += dt;
    if (Math.floor(before / 0.9) !== Math.floor(panted / 0.9)) {
      sound('pant');
      cast.fx.drip([p3.group.position.x, 0.8, p3.group.position.z]);
    }
  }

  return {
    get steps() {
      return NAMES.filter((name) => items[name].counted).length;
    },
    get done() {
      return party <= 0 && NAMES.every((name) => items[name].counted && !items[name].up && items[name].h === 0);
    },
    start() {
      theatre.box(0.1, 1, 6.4, 3.6, [0, 0.9, 5.4, 3.4]);
      toStone(true);
    },
    /** @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (down) {
        // All three are done: they come to rest, and the story goes on.
        if (NAMES.every((name) => items[name].counted)) return false;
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
      if (grabbed || show >= 0) return null;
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
      // Pip has a go at the stone: it barely leaves the grass, he pants, and it is the child's turn.
      if (show >= 0) {
        const before = show;
        show += dt;
        if (before < 0.7 && show >= 0.7) {
          pip.holds(true);
          sound('grunt');
        }
        if (before < 2.2 && show >= 2.2) {
          sound('thud');
          cast.dust(rest('stone')[0], rest('stone')[2], 0.7);
          pip.setPose('oops');
        }
        if (before < 2.4 && show >= 2.4) sound('pant');
        if (before < 2.6 && show >= 2.6) toStone(false);
        if (show >= SHOW) shown();
      }
      hint = Math.max(0, hint - dt);
      if (hint === 0 && hinted) {
        hinted = null;
        actors.pip.setPose(null);
      }
      for (const name of rested ? [] : NAMES) {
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
          item.z *= Math.exp(-dt * 6);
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
          fall(name, item, dt);
        }
        const float = name === 'straw' && item.h > 0.05 ? Math.sin(time * 3) * 0.09 : 0;
        const beat = hinted === name ? Math.abs(Math.sin(hint * 7)) * 0.12 : 0;
        // Pip's go: the stone comes a little off the ground, trembling.
        const pips = name === 'stone' && show > 0.8 && show < 2.2 ? Math.min(0.2, (show - 0.8) * 0.3) + Math.sin(show * 40) * 0.03 : 0;
        const strain = name === 'stone' && grabbed === name ? Math.sin(time * 38) * 0.025 : 0;
        thing.position.set(x + item.x + float + strain, y + item.h + beat + pips, z + item.z);
        // Wood hangs behind, so one end trails.
        thing.rotation.z = name === 'wood' ? Math.max(-0.5, Math.min(0.5, -item.v * 0.22 + Math.sin(time * 3.4) * 0.22 * Math.min(1, item.h * 2))) : float * 1.5;
      }
      rested ||= this.done;
      heavy(dt);
      if (show < 0 && panted === 0 && !cast.go.pip.going && !cast.sitting('pip')) cast.sit('pip');
    },
    stop() {
      pip.holds(false);
      p3.group.scale.setScalar(p3.height);
    },
  };
}
