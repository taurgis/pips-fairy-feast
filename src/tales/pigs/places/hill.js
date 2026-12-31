/**
 * @file The long hill down to home: a sandy road with one wide bend, trees and stones beside it, a haystack and
 * a washing line across it. The road is one still piece that comes towards the child as the barrel goes.
 */

import { Group, Mesh, MeshLambertMaterial, PlaneGeometry } from 'three';
import { ball, block, flat, rod, rope, solid } from '../../../render/figures/shapes.js';
import { hen } from '../blow-things.js';
import { bush, flutterers, meadow, tree } from './land.js';
import { backdrop, distance, reseed, ridge, rnd, still } from './parts.js';

/** Where along the depth the barrel is, and the things are, in metres of road. */
export const NEAR = 1;
export const HAY = 8;
export const WASH = 16;
/** Where the wolf is coming up: beyond both, so that the barrel has them on when it gets there. */
export const WOLF_AT = 25;
/** Stones in the road: how far down, and how far from its middle. */
export const BUMPS = Object.freeze([[4.5, -0.45], [12, 0.55], [20.5, -0.3]]);
/** Where the road ends, at home. */
export const HOME = 36;

/** How far the middle of the road is to the side, `d` metres down: straight, one wide bend, straight. */
export function bend(d) {
  const k = Math.min(1, Math.max(0, (d - 3) / 32));
  return Math.sin(k * Math.PI * 2) * 1.35;
}

/** A stone or a blade by the road is a few pixels, and there are very many. */
const PEBBLE = [8, 6];

/** The road and what stands beside it, `d` metres down at `z = -d`. */
function road() {
  const plain = [];
  const inked = [];
  for (let d = -4; d < 60; d += 1.7) {
    for (const side of [-1, 1]) {
      const x = bend(d) + side * (1.55 + rnd(0, 0.35));
      inked.push(ball([x, 0.06, -d - rnd(0, 0.8)], [rnd(0.09, 0.17), 0.09, 0.12], '#b9b3a6', null, null, PEBBLE));
      plain.push(ball([x + side * 0.4, 0.1, -d], [0.05, 0.16, 0.03], '#5ba845', null, [0, 0, side * 0.3], PEBBLE));
    }
  }
  for (let d = 2; d < 60; d += 4.2) {
    for (const side of [-1, 1]) inked.push(...tree(bend(d) + side * (3.1 + rnd(0, 1.2)), -d - (side > 0 ? 2 : 0), rnd(0.75, 1)));
  }
  for (let d = 5; d < 50; d += 9) inked.push(...bush(bend(d) - 2.5, -d, 0.35));
  for (const [d, side] of BUMPS) plain.push(ball([bend(d) + side, 0.05, -d], [0.34, 0.13, 0.26], '#a9a295'), ball([bend(d) + side - 0.08, 0.13, -d], [0.16, 0.08, 0.13], '#bdb6a8'));
  const g = still(inked, plain);
  g.add(sand());
  return g;
}

/** The road itself: one ribbon that bends. */
function sand() {
  const long = 68;
  const strip = new PlaneGeometry(2.6, long, 1, 136);
  strip.rotateX(-Math.PI / 2);
  strip.translate(0, 0.02, 6 - long / 2);
  const at = strip.attributes.position;
  for (let i = 0; i < at.count; i += 1) at.setX(i, at.getX(i) + bend(-at.getZ(i)));
  return new Mesh(strip, new MeshLambertMaterial({ color: '#e6c78e' }));
}

/** A big soft heap of hay, right on the road. */
function haystack() {
  const things = [ball([0, 0.3, 0], [1.05, 0.85, 0.6], '#efc75e')];
  for (let i = 0; i < 40; i += 1) {
    const a = rnd(-1.3, 1.3);
    const h = rnd(0.1, 1.05);
    things.push(rod([Math.sin(a) * (1.1 - h * 0.5), h, Math.cos(a) * 0.55 * (1.1 - h * 0.4)], 0.018, rnd(0.25, 0.5), ['#f7d06a', '#e3ae3c'][i % 2], { rot: [rnd(-0.8, 0.8), 0, rnd(-1.2, 1.2)], sides: 5 }));
  }
  return solid(things);
}

/** A shirt, hung by its shoulders: the middle of its top at the origin. */
export function shirt() {
  return solid([
    block([0, -0.36, 0], [0.62, 0.72, 0.07], '#f4f1ea', 0.05),
    block([-0.42, -0.17, 0], [0.34, 0.2, 0.06], '#f4f1ea', 0.05, [0, 0, 0.55]),
    block([0.42, -0.17, 0], [0.34, 0.2, 0.06], '#f4f1ea', 0.05, [0, 0, -0.55]),
    ...[-0.12, -0.34, -0.56].map((y) => block([0, y, 0.04], [0.62, 0.07, 0.015], '#d8473f', 0.005)),
  ]);
}

/** Two posts and a line over the road, with washing on it. */
function washing() {
  const g = new Group();
  g.add(solid([
    rod([-1.9, 0.75, 0], 0.07, 1.5, '#8a5c3b'),
    rod([1.9, 0.75, 0], 0.07, 1.5, '#8a5c3b'),
    rope([[-1.9, 1.45, 0], [0, 1.2, 0], [1.9, 1.45, 0]], 0.015, '#6b4a30', 14),
    block([-1.2, 1.02, 0], [0.4, 0.55, 0.05], '#4f8fbf', 0.04),
    block([1.15, 1.08, 0], [0.5, 0.42, 0.05], '#f2c14e', 0.04),
  ]));
  const one = shirt();
  one.position.set(0, 1.2, 0);
  g.add(one);
  return { group: g, shirt: one };
}

/** Further off than over a flat meadow: from the hill one sees a long way down. */
function valley() {
  const g = new Group();
  g.add(backdrop(150, 60, ['#7ec3ea', '#aedcf0', '#def2ea', '#f7f2d6'], -55, -6));
  g.add(
    distance((far) => {
      ridge(far, 150, -48, (x) => 3.4 + Math.sin(x * 0.13 + 1) * 1.1 + Math.sin(x * 0.37) * 0.3, '#bddfc2', '#a8d4b4');
      ridge(far, 150, -42, (x) => 1.7 + Math.sin(x * 0.21 + 4) * 0.8, '#93cb93', '#7fbc82');
    }),
  );
  return g;
}

/** A frog, sitting. */
function frog() {
  return solid(
    [
      ball([0, 0.17, 0], [0.22, 0.17, 0.2], '#5bb04a'),
      ...[-1, 1].flatMap((s) => [ball([s * 0.11, 0.33, 0.07], 0.08, '#5bb04a'), ball([s * 0.19, 0.07, -0.02], [0.1, 0.07, 0.17], '#4a9a3c')]),
    ],
    [-1, 1].map((s) => flat([s * 0.11, 0.35, 0.14], [0.03, 0.035, 0.02], '#23303a')),
  );
}

/** A wooden signpost with an arrow, on its own foot, so that it can fall. */
function signpost() {
  return solid([
    rod([0, 0.55, 0], 0.06, 1.1, '#8a5c3b', { sides: 8 }),
    block([0.05, 0.98, 0.07], [0.72, 0.3, 0.07], '#d9a56a', 0.03),
    block([0.45, 0.98, 0.07], [0.22, 0.22, 0.07], '#d9a56a', 0.02, [0, 0, Math.PI / 4]),
  ]);
}

/**
 * What happens beside the road as the barrel comes by: a hen flies up, a sign falls over, a frog jumps
 * across. Each starts when it is `AHEAD` metres in front and takes its own time.
 */
const AHEAD = 4.5;

function sights(track, sound) {
  const bird = hen();
  bird.group.scale.setScalar(1.5);
  const sign = signpost();
  const jumper = frog();
  jumper.scale.setScalar(2);
  track.add(bird.group, sign, jumper);
  const list = [
    {
      d: 6,
      cry: 'cluck',
      place(t, calm) {
        const k = Math.min(1, t / 1.6);
        bird.group.position.set(bend(6) - 1.7 - k * 2.4, Math.sin(k * Math.PI * 0.85) * (calm ? 0.5 : 1.7), -6 - k);
        bird.group.rotation.set(0, Math.PI * 0.9, calm ? 0 : Math.sin(t * 9) * 0.25 * (k < 1 ? 1 : 0));
        for (const [i, wing] of bird.wings.entries()) wing.rotation.x = (i ? 1 : -1) * (k > 0 && k < 1 ? -Math.abs(Math.sin(t * 22)) * 1.4 : 0);
      },
    },
    {
      d: 11,
      cry: 'plank',
      place(t) {
        // Over it goes, and bounces once.
        const k = Math.min(1, t / 0.7);
        const bounce = t > 0.7 && t < 1.2 ? Math.sin(((t - 0.7) / 0.5) * Math.PI) * 0.18 : 0;
        sign.position.set(bend(11) + 1.75, 0, -11);
        sign.rotation.z = -(k * k * 1.42 - bounce);
      },
    },
    {
      d: 19,
      cry: 'boing',
      place(t) {
        const k = Math.min(1, t / 0.9);
        jumper.position.set(bend(19) - 1.6 + k * 3.3, Math.sin(k * Math.PI) * 1.5, -19);
        jumper.rotation.y = k < 1 ? 1.2 : 0;
      },
    },
  ];
  /** Since each began, or -1. */
  const since = list.map(() => -1);
  return {
    reset() {
      since.fill(-1);
      for (const one of list) one.place(0, false);
    },
    /** @param {number} s how far down the barrel is */
    update(s, dt, calm) {
      for (const [i, one] of list.entries()) {
        if (since[i] < 0) {
          if (s <= 0 || one.d - s > AHEAD) continue;
          since[i] = 0;
          sound(one.cry);
        }
        since[i] += dt;
        one.place(since[i], calm);
      }
    },
  };
}

export function hill(sound) {
  reseed(1313);
  const g = new Group();
  g.add(valley());
  const things = [];
  // Only the ground: the tufts move along with the road.
  meadow(things, 40);
  // And on into the distance, down to the hills.
  things.push(block([0, -0.06, -30], [150, 0.1, 40], '#8fc75e', 0.01));
  g.add(solid([], things));
  const track = new Group();
  const hay = haystack();
  const wash = washing();
  hay.position.set(bend(HAY), 0, -HAY);
  wash.group.position.set(bend(WASH), 0, -WASH);
  track.add(road(), hay, wash.group);
  g.add(track);
  const passing = sights(track, sound);
  passing.reset();
  let down = 0;
  const fly = flutterers();
  g.add(fly.object);

  return {
    group: g,
    hay,
    shirt: wash.shirt,
    /** The barrel is `s` metres down the road. */
    at(s) {
      down = s;
      track.position.z = NEAR + s;
    },
    reset() {
      hay.visible = true;
      wash.shirt.visible = true;
      track.position.z = NEAR;
      down = 0;
      passing.reset();
    },
    update(t, calm, dt) {
      fly.update(t, calm);
      passing.update(down, dt, calm);
    },
  };
}
