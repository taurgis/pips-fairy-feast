/**
 * @file Fetch, wolf! A pig in the tree holds out a shining apple and swings her arm; a stroke of the finger
 * throws it where the stroke went, and the wolf gallops after it like a dog. The second bounces off his
 * head, the third goes over the hill, and so does he.
 */

import { CatmullRomCurve3, Vector3 } from 'three';
import { ball, block, flat, rod, solid } from '../../render/figures/shapes.js';
import { hillAt } from './places/orchard.js';
import { WOLF_HOME } from './spots.js';

/** A stroke shorter than this, in CSS pixels, is only a touch. */
const STROKE = 24;
/** The third one comes down on the far hill and rolls over its top; the wolf goes the same way after it. */
const OVER = [[0.7, -3.4], [1.7, -3.6], [3, -3.65], [4.3, -3.7], [6.5, -3.8], [10, -3.9]];
const AWAY = [[1.7, -0.8], [0.5, -2.5], ...OVER];
const GALLOP = 3.4;
/** How large the apple is in her trotter, a little bigger than those in the tree, and on the ground. */
const HELD = 1.35;
const DOWN = 1.1;
/** How high its middle is when it lies on the grass, and where by his feet the ones he brought lie. */
const REST = 0.19;
/** The first rolls on to the foot of the tree, the second stays by his feet. */
const LIES = [[-2.1, -0.85, 0.2], [-0.35, 0.82, -0.3]];

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** Pressed in at the stalk and underneath, and a little wider at the shoulders, as an apple is. */
function dimpled(v, u) {
  v.y *= 1 - 0.2 * Math.abs(u.y) ** 6;
  v.x *= 1 + 0.07 * u.y;
  v.z *= 1 + 0.07 * u.y;
}

function apple() {
  const red = solid(
    [ball([0, 0, 0], [0.15, 0.14, 0.15], '#e2493f', dimpled), rod([0.01, 0.16, 0], 0.014, 0.09, '#7a4f30', { sides: 5 }), block([0.06, 0.18, 0], [0.09, 0.012, 0.05], '#5cab4f', 0.005, [0, 0, 0.5])],
    [flat([-0.055, 0.055, 0.125], [0.032, 0.042, 0.02], '#fff2ea')],
  );
  red.visible = false;
  red.scale.setScalar(HELD);
  return red;
}

/** @param {import('./set.js').Stage} stage */
export function applesAct({ theatre, cast, sound }) {
  const { p1, p2, p3, wolf } = cast.actors;
  const { go, tricks } = cast;
  const pigs = [p1, p2, p3];
  const fruit = apple();
  cast.scene.add(fruit);
  /** 'held', 'flying', 'fetching', 'bringing', 'resting' or 'gone'. */
  let state = 'held';
  let thrown = 0;
  let caught = 0;
  let timer = 0;
  let finger = null;
  let hint = 0;
  let time = 0;
  /** Where this one comes to lie. */
  let land = [0, 0, 0];
  /** What lies at his feet from the throws before. */
  const lying = [];
  const roll = new CatmullRomCurve3(OVER.map(([x, z]) => new Vector3(x, 0, z)), false, 'centripetal');
  const length = roll.getLength();
  /** How far the third one has rolled over the hill. */
  let rolled = -1;
  /** What happens a moment later. The story waits for the game, so its clock stands still. */
  let soon = [];
  const later = (wait, run) => soon.push({ wait, run });

  const hand = () => {
    p2.group.updateMatrixWorld(true);
    const at = fruit.position;
    // Held out to the side, over the empty air, so that her face is free.
    p2.arms[0].hand.getWorldPosition(at);
    const turn = p2.group.rotation.y;
    at.x += Math.cos(turn) * 0.1;
    at.z -= Math.sin(turn) * 0.1;
    at.y += 0.04;
    fruit.scale.setScalar(HELD);
  };
  const watch = () => {
    const at = [fruit.position.x, fruit.position.y, fruit.position.z];
    for (const p of pigs) p.look(at);
    wolf.look(at);
  };

  /** Up out of the hand, in the direction of the stroke. @param {number} dx @param {number} dy */
  function send(dx, dy) {
    if (state !== 'held') return;
    state = 'flying';
    finger = null;
    p2.want = {};
    p2.do('cheer');
    sound('puff');
    if (thrown === 2) {
      // Far too far: up onto the hill, and on it rolls.
      const [x, z] = OVER[0];
      land = [x, hillAt(x, z) + 0.2, z];
      cast.arc(fruit.position, { x, y: land[1], z }, 1.2, 1.3, (k) => {
        fruit.scale.setScalar(HELD - (HELD - DOWN) * k * 0.5);
      });
      theatre.box(1.1, 2.35, 6.8, 5.1, [1.15, 2.3, 5.2, 4.8]);
      cast.sit('wolf', false);
      later(0.8, chase);
      later(1.2, () => {
        sound('thud');
        rolled = 0;
        state = 'gone';
      });
      return;
    }
    const x = clamp(WOLF_HOME[0] + 0.2 + dx * 1.9, 0.1, 2.9);
    const z = clamp(WOLF_HOME[1] + 0.2 + dy * 1.4, -0.7, 1.9);
    // Always far enough that he has to run for it.
    land = [Math.abs(x - WOLF_HOME[0]) < 0.9 ? WOLF_HOME[0] + (dx < 0 ? -1.1 : 1.3) : x, REST, z];
    const to = { x: land[0], y: land[1], z: land[2] };
    if (thrown === 0) {
      cast.arc(fruit.position, to, 0.8, 1.0, (k) => {
        fruit.rotation.z = -k * 7;
        fruit.scale.setScalar(HELD - (HELD - DOWN) * k);
      });
      timer = 0.95;
      later(0.8, () => {
        sound('thud');
        cast.dust(to.x, to.z, 0.5);
        cast.arc(fruit.position, { x: to.x, y: to.y, z: to.z }, 0.3, 0.25);
      });
    } else {
      // By way of his head.
      const [hx, hy, hz] = tricks.mouth();
      cast.arc(fruit.position, { x: hx - 0.1, y: hy + 0.55, z: hz - 0.1 }, 0.55, 0.7);
      timer = 1.35;
      later(0.55, () => {
        sound('boing');
        tricks.honk();
        wolf.hop(0.1);
        cast.arc(fruit.position, to, 0.7, 0.9, (k) => {
          fruit.rotation.z = -k * 6;
          fruit.scale.setScalar(HELD - (HELD - DOWN) * k);
        });
      });
    }
    cast.sit('wolf', false);
  }

  /** Off he goes. */
  function chase() {
    if (thrown < 2) state = 'fetching';
    cast.sit('wolf', false);
    tricks.tongue(true);
    sound('pant');
    wolf.look(null);
    if (thrown === 2) {
      // Slowly enough to be seen all the way.
      go.wolf.go(AWAY, 1.57, 1.2);
      for (const [i, p] of pigs.entries()) later(0.6 + i * 0.2, () => p.do('laugh'));
      later(1.6, () => sound('pant'));
      return;
    }
    // He stops with his nose at it.
    const dx = land[0] - go.wolf.me.x;
    const dz = land[2] - go.wolf.me.z;
    const far = Math.hypot(dx, dz) || 1;
    go.wolf.go([[land[0] - (dx / far) * 0.72, land[2] - (dz / far) * 0.72]], Math.atan2(dx, dz), GALLOP);
  }

  /** He is home with it, or without. */
  function home() {
    state = 'resting';
    timer = 0.9;
    tricks.tongue(true);
    sound('pant');
    cast.sit('wolf');
    wolf.look([p2.group.position.x, p2.group.position.y + 0.5, p2.group.position.z]);
    wolf.turned.wag = 0.8;
    const [dx, dz, tilt] = LIES[lying.length % LIES.length];
    const at = [WOLF_HOME[0] + dx, REST, WOLF_HOME[1] + dz];
    const from = fruit.rotation.z;
    // Set down with its stalk up again, after all that tumbling.
    cast.arc(fruit.position, { x: at[0], y: at[1], z: at[2] }, lying.length ? 0.35 : 0.7, 0.15, (k) => {
      fruit.rotation.z = from + (Math.round(from / (Math.PI * 2)) * Math.PI * 2 + tilt - from) * k;
    });
    later(lying.length ? 0.35 : 0.72, () => {
      // It stays lying there; the next one is another.
      const one = fruit.clone();
      one.position.copy(fruit.position);
      cast.scene.add(one);
      lying.push(one);
      fruit.visible = false;
      caught += 1;
      cast.party([at[0], 1.6, at[2]]);
    });
  }

  /** After the game is over they are still on their way, on the far hill. */
  function overTheHill(dt) {
    const { me } = go.wolf;
    me.y = hillAt(me.x, me.z);
    if (!go.wolf.going && wolf.group.visible && me.x > 9.5) wolf.group.visible = false;
    if (rolled < 0) return;
    rolled = Math.min(length, rolled + dt * 0.9);
    const at = roll.getPointAt(rolled / length);
    fruit.position.set(at.x, hillAt(at.x, at.z) + 0.2 + Math.abs(Math.sin(rolled * 3.4)) * 0.12, at.z);
    fruit.rotation.z -= dt * 7;
    if (rolled >= length) fruit.visible = false;
  }

  return {
    get steps() {
      return caught;
    },
    get done() {
      return state === 'gone';
    },
    start() {
      theatre.box(0.3, 2.4, 6.4, 5.1, [0.25, 2.3, 4.4, 4.8]);
      p2.items.stick.scale.setScalar(0.0001);
      fruit.visible = true;
      hand();
      sound('oink');
    },
    /** @param {number} px @param {number} py @param {boolean} down */
    touch(px, py, down) {
      if (state !== 'held') return false;
      if (down) {
        const hit = theatre.nearest([{ what: 'apple', at: [fruit.position.x, fruit.position.y, fruit.position.z], r: 2.2, run() {} }], px, py);
        if (!hit) return false;
        finger = { x0: px, y0: py, x: px, y: py };
        sound('soft');
        return true;
      }
      if (!finger) return false;
      finger.x = px;
      finger.y = py;
      return true;
    },
    lift() {
      if (!finger) return;
      const dx = finger.x - finger.x0;
      const dy = finger.y - finger.y0;
      const long = Math.hypot(dx, dy);
      finger = null;
      // A tap is a little toss: nobody has to manage a stroke.
      if (long < STROKE) {
        send(0.8, -0.4);
        return;
      }
      const power = clamp(long / 140, 0.5, 1);
      send((dx / long) * power, (dy / long) * power);
    },
    step() {
      send(0.8, -0.4);
    },
    byItself() {
      send(0.8, -0.4);
    },
    coach() {
      if (state !== 'held' || finger) return null;
      const on = theatre.onScreen(fruit.position.x, fruit.position.y, fruit.position.z);
      return { kind: 'drag', at: [{ x: on.x, y: on.y, r: Math.max(34, on.unit * 0.32) }], to: { x: on.x + Math.max(110, on.unit * 1.2), y: on.y - Math.max(36, on.unit * 0.4) } };
    },
    help() {
      hint = 1.6;
      sound('oink');
    },
    update(dt) {
      time += dt;
      hint = Math.max(0, hint - dt);
      for (const one of soon) one.wait -= dt;
      const due = soon.filter((one) => one.wait <= 0);
      soon = soon.filter((one) => one.wait > 0);
      for (const one of due) one.run();
      if (thrown === 2 && state !== 'held' && state !== 'resting') {
        overTheHill(dt);
        return;
      }
      if (state === 'held') {
        // Her arm swings, ready to throw.
        const swing = Math.sin(time * (hint > 0 ? 11 : 4)) * (hint > 0 ? 0.6 : 0.3);
        const drawn = finger ? clamp((finger.y - finger.y0) / 90, -0.6, 0.6) : 0;
        p2.want = { upLx: 0.25 - swing * 0.6 - drawn * 0.6, upLz: 1.4 + drawn * 0.3, elL: 0.1, mouth: 0.4 };
        hand();
        fruit.rotation.z = Math.sin(time * 2) * 0.12;
        watch();
      } else if (state === 'flying') {
        watch();
        timer -= dt;
        if (timer <= 0) chase();
      } else if (state === 'fetching') {
        if (go.wolf.going) return;
        state = 'bringing';
        // The apple is in his mouth now: his tongue waits until he has set it down.
        tricks.tongue(false);
        sound('pop');
        go.wolf.go([[WOLF_HOME[0], WOLF_HOME[1]]], -1.2, 2.2);
      } else if (state === 'bringing') {
        const [x, y, z] = tricks.mouth();
        fruit.position.set(x, y - 0.06, z);
        if (!go.wolf.going) {
          thrown += 1;
          home();
        }
      } else if (state === 'resting') {
        timer -= dt;
        if (timer <= 0 && !go.wolf.going) {
          state = 'held';
          tricks.tongue(false);
          fruit.visible = true;
          hand();
          sound('oink');
        }
      }
    },
    stop() {
      fruit.removeFromParent();
      for (const one of lying) one.removeFromParent();
    },
  };
}
