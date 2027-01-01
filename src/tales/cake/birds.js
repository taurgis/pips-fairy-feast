/**
 * @file Small birds: the white one that sings and leads the way, and the brown ones that eat the crumbs. On
 * the ground they hop on both feet and peck with the whole front; singing, the head goes up and the beak
 * opens wide with the tail pumping; flying, a burst of wing beats lifts them and with folded wings they drop.
 */

import { Group } from 'three';
import { bake, show } from '../../render/figures/bake.js';
import { ball, clamp, during, ease, flat, rod, rope, shadow, solid } from '../../render/figures/shapes.js';

const INK = '#1d3b40';
const { sin, PI, max, abs } = Math;

const TONES = {
  white: { coat: '#ffffff', belly: '#fff6e6', wing: '#eef0f4', beak: '#f2a32e' },
  sparrow: { coat: '#9a7250', belly: '#e9d8b8', wing: '#7d5a3c', beak: '#5a4632' },
  robin: { coat: '#8a7259', belly: '#e8763a', wing: '#6d5844', beak: '#4a3a2a' },
  finch: { coat: '#a88a4c', belly: '#f3dc92', wing: '#6f5a32', beak: '#8a6a3a' },
};

/** @param {keyof typeof TONES} [tone] @param {number} [size] */
export function bird(tone = 'white', size = 1) {
  const c = TONES[tone];
  const root = new Group();
  const body = new Group();
  body.position.y = 0.19;
  root.add(body);
  // The white one is its own kind: slim, with a crest and a long tail, to be known at once.
  const rare = tone === 'white';
  body.add(
    solid([
      ball([0, 0, -0.01], rare ? [0.11, 0.112, 0.18] : [0.13, 0.125, 0.17], c.coat, null, [rare ? -0.34 : -0.2, 0, 0]),
      ball([0, -0.025, 0.05], rare ? [0.094, 0.096, 0.115] : [0.108, 0.105, 0.12], c.belly),
    ]),
  );
  const head = new Group();
  head.position.set(0, 0.12, 0.09);
  head.add(
    solid(
      [ball([0, 0.025, 0.01], [0.1, 0.095, 0.098], c.coat)],
      [-1, 1].flatMap((s) => [
        flat([s * 0.068, 0.047, 0.076], [0.022, 0.027, 0.014], INK, [0, s * 0.7, 0]),
        flat([s * 0.075, 0.057, 0.087], [0.008, 0.008, 0.005], '#ffffff'),
        flat([s * 0.074, 0.005, 0.072], [0.024, 0.016, 0.006], '#f6a99c', [0, s * 0.8, 0]),
      ]),
    ),
  );
  if (rare) {
    head.add(
      solid(
        [-0.5, 0, 0.45].map((lean, i) =>
          rope([[lean * 0.02, 0.1, 0], [lean * 0.07, 0.19, -0.015], [lean * 0.1 - 0.01, 0.21 - Math.abs(lean) * 0.03, -0.07]], (t) => 0.022 - 0.014 * t, i === 1 ? '#ffd24d' : c.coat, 6),
        ),
      ),
    );
  }
  body.add(head);
  const upper = new Group();
  upper.position.set(0, 0.022, 0.095);
  upper.add(solid([rod([0, 0.008, 0.035], 0.028, 0.075, c.beak, { axis: 'z', top: 0.004, sides: 8 })]));
  head.add(upper);
  const lower = new Group();
  lower.position.set(0, 0.014, 0.095);
  lower.add(solid([rod([0, -0.01, 0.028], 0.02, 0.058, c.beak, { axis: 'z', top: 0.003, sides: 8 })]));
  head.add(lower);
  const tail = new Group();
  tail.position.set(0, 0.015, -0.15);
  tail.add(
    solid(
      rare
        ? [-1, 0, 1].map((s) => rope([[s * 0.02, 0.01, 0], [s * 0.05, 0.06, -0.14], [s * 0.1, 0.03, -0.3]], (t) => 0.026 + 0.012 * sin(t * PI) - 0.014 * t, s ? c.wing : '#ffd24d', 10))
        : [ball([0, 0.02, -0.08], [0.06, 0.022, 0.12], c.wing, null, [0.3, 0, 0])],
    ),
  );
  body.add(tail);
  const wings = [-1, 1].map((s) => {
    const wing = new Group();
    wing.position.set(s * 0.115, 0.04, 0.02);
    wing.add(solid([ball([s * 0.012, -0.02, -0.07], [0.028, 0.072, 0.135], c.wing, null, [-0.25, 0, 0])]));
    body.add(wing);
    return wing;
  });
  const legs = new Group();
  legs.add(
    solid(
      [],
      [-1, 1].flatMap((s) => [
        rod([s * 0.045, 0.045, 0], 0.011, 0.1, '#c98a3a', { sides: 5 }),
        ball([s * 0.045, 0.008, 0.022], [0.022, 0.01, 0.045], '#c98a3a'),
      ]),
    ),
  );
  root.add(legs);
  const tree = bake(root);
  const b = tree.bone;
  const bones = { body: b(body), head: b(head), upper: b(upper), lower: b(lower), tail: b(tail), wings: wings.map(b), legs: b(legs) };

  const group = new Group();
  const inner = new Group();
  inner.scale.setScalar(size);
  inner.add(tree.object);
  const spot = shadow(0.16, 0.2);
  inner.add(spot);
  group.add(inner);

  let t = Math.random() * 9;
  let song = 0;
  let trill = false;
  let peck = 0;
  let pecks = 0;
  let puff = 0;
  let dance = 0;
  /** A flight: where from, where to, how long, and how high it goes. */
  let flight = null;
  let hop = null;
  const self = {
    group,
    /** Sings for `s` seconds; with `more`, a trill that shakes the whole bird. */
    sing(s = 0.8, more = false) {
      song = s;
      trill = more;
    },
    /** Pecks `n` times. */
    peck(n = 3) {
      pecks = n;
      peck = 0.0001;
    },
    /** Puffs itself up with pride for a while. */
    proud(s = 2) {
      puff = s;
    },
    dance(s = 1.6) {
      dance = s;
    },
    get flying() {
      return Boolean(flight);
    },
    /** A short hop on both feet. @param {number[]} to */
    hop(to) {
      hop = { from: group.position.clone(), to, t: 0 };
      turn(to);
    },
    /** Flies to a place in bursts, and lands. @param {number[]} to @param {number} [long] */
    fly(to, long = 1.3) {
      flight = { from: group.position.clone(), to, t: 0, long };
      turn(to);
    },
    put(at, facing = 0) {
      group.position.set(at[0], at[1], at[2]);
      group.rotation.y = facing;
      flight = null;
      hop = null;
      pecks = 0;
      song = 0;
    },
    face(facing) {
      group.rotation.y = facing;
    },
    update(dt, calm) {
      t += dt;
      const live = calm ? 0 : 1;
      song = max(0, song - dt);
      puff = max(0, puff - dt);
      dance = max(0, dance - dt);
      let flap = 0;
      let dive = 0;
      if (flight) {
        flight.t += dt;
        const k = clamp(flight.t / flight.long);
        const e = ease(k);
        const { from, to } = flight;
        // Bounding: up with each burst, down between them.
        const bursts = max(1, Math.round(flight.long * 2.6));
        const beat = (k * bursts) % 1;
        const bound = sin(beat * PI * 2) * 0.09 * during(k, 0, 0.12, 0.85, 1) * live;
        group.position.set(from.x + (to[0] - from.x) * e, from.y + (to[1] - from.y) * e + sin(k * PI) * 0.5 + bound, from.z + (to[2] - from.z) * e);
        flap = k < 1 && (beat < 0.55 || k > 0.85 || k < 0.15) ? sin(t * 38) : -0.05;
        dive = -sin(k * PI) * 0.25;
        if (k >= 1) flight = null;
      }
      if (hop) {
        hop.t += dt;
        const k = clamp(hop.t / 0.24);
        const { from, to } = hop;
        group.position.set(from.x + (to[0] - from.x) * k, from.y + (to[1] - from.y) * k + sin(k * PI) * 0.11, from.z + (to[2] - from.z) * k);
        if (k >= 1) hop = null;
      }
      let bow = 0;
      if (pecks > 0) {
        peck += dt;
        bow = during(peck, 0, 0.09, 0.14, 0.24);
        if (peck > 0.42) {
          peck = 0.0001;
          pecks -= 1;
        }
      }
      const singing = song > 0 ? ease(song * 6) : 0;
      const open = singing * (0.35 + abs(sin(t * (trill ? 26 : 9))) * 0.65);
      const round = 1 + (puff > 0 ? ease(puff * 3) * 0.2 : 0) + sin(t * 3.3) * 0.015 * live;
      bones.body.scale.set(round, round, 1 + (round - 1) * 0.4);
      bones.body.rotation.x = bow * 0.85 - singing * 0.18 + dive;
      bones.body.rotation.z = dance > 0 ? sin(t * 9) * 0.28 * live : 0;
      bones.body.position.y = (bones.body.userData.y ??= bones.body.position.y) + (dance > 0 ? abs(sin(t * 9)) * 0.06 * live : 0);
      // A bird moves its head in quick jerks and holds it.
      const beat = Math.floor(t * 1.4) % 4;
      const look = calm || singing || flight ? 0 : [0, 0.5, -0.1, -0.55][beat] * ease(((t * 1.4) % 1) * 7);
      const back = calm || singing || flight ? 0 : [-0.55, 0, 0.5, -0.1][beat] * (1 - ease(((t * 1.4) % 1) * 7));
      bones.head.rotation.y = look + back;
      bones.head.rotation.x = bow * 0.55 - singing * 0.5;
      bones.upper.rotation.x = -open * 0.3;
      bones.lower.rotation.x = open * 0.55;
      bones.tail.rotation.x = singing * sin(t * 13) * 0.25 * live - bow * 0.6 + (flight ? 0 : max(0, sin(t * 2.7)) ** 8 * 0.35 * live);
      bones.wings.forEach((wing, i) => {
        const s = i ? 1 : -1;
        wing.rotation.z = s * (flight ? 0.35 + max(-0.3, flap) * 1.15 : dance > 0 ? abs(sin(t * 18)) * 0.5 * live : 0);
        wing.rotation.x = flight ? -0.2 : 0;
      });
      show(bones.legs, !flight);
      spot.visible = !flight && !hop && group.position.y < 0.05;
    },
  };
  /** Turns to where it goes. @param {number[]} to */
  function turn(to) {
    const dx = to[0] - group.position.x;
    const dz = to[2] - group.position.z;
    if (abs(dx) + abs(dz) > 0.05) group.rotation.y = Math.atan2(dx, dz);
  }
  return self;
}
