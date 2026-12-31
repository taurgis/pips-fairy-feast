/**
 * @file What makes a house look built by hand: roofs of thatch, shakes, slates or wafers, a foot of field
 * stones, timber, ivy and moss. Everything is laid on a slope or a wall that is there already.
 */

import { Euler, Vector3 } from 'three';
import { ball, flat, plank as block, rod } from '../../figures/shapes.js';
import { rnd } from '../../scenery.js';

/** How steep every roof is. */
const SLOPE = 0.78;
const turn = new Euler(SLOPE, 0, 0);
const point = new Vector3();

/** A place on the front of a roof: `x` along it, `k` from its ridge (0) to its eaves (1), `up` off it. */
export function onRoof(y, d, x, k, up = 0.1) {
  point.set(x, up, (k - 0.5) * d * 0.86).applyEuler(turn);
  return [point.x, y + 0.42 + point.y, d * 0.27 + point.z];
}

/**
 * Gives roof and gables their storybook shape: narrower at the ridge than at the eaves, the ridge hanging a
 * little between its ends.
 */
export function shaped(list, w, y, { narrow = 0.76, sag = 0.1 } = {}) {
  for (const shape of list) {
    const at = shape.attributes.position;
    for (let i = 0; i < at.count; i += 1) {
      const [x, h] = [at.getX(i), at.getY(i)];
      const k = Math.max(0, Math.min(1.1, (h - y + 0.06) / 0.95));
      at.setX(i, x * (1.04 + (narrow - 1.04) * k));
      at.setY(i, h - k * sag * (1 - Math.min(1, (x / (w / 2)) ** 2)));
    }
  }
  return list;
}

/** A small window in a roof, under a gable of its own, round and lit from within. */
export function dormer(x, y, d, { wall, beam, top, glass = '#ffe08a' }) {
  const [px, py, pz] = onRoof(y, d, x, 0.6, 0);
  const z = pz + 0.2;
  const inked = [
    block([px, py + 0.1, pz - 0.05], [0.5, 0.52, 0.5], wall, 0.05),
    rod([px, py + 0.13, z + 0.01], 0.175, 0.05, beam, { axis: 'z', sides: 14 }),
  ];
  for (const s of [-1, 1]) inked.push(block([px + s * 0.2, py + 0.43, pz - 0.02], [0.52, 0.09, 0.66], top, 0.03, [0, 0, -s * 0.72]));
  const plain = [
    rod([px, py + 0.13, z + 0.025], 0.13, 0.05, glass, { axis: 'z', sides: 14 }),
    block([px, py + 0.13, z + 0.055], [0.025, 0.26, 0.012], beam), block([px, py + 0.13, z + 0.055], [0.26, 0.025, 0.012], beam),
  ];
  return { inked, plain };
}

/** The slabs under a roof, the back slope plain: nobody sees it. */
const slabs = (w, y, d, colour) => [
  block([0, y + 0.4, d * 0.27], [w - 0.06, 0.16, d * 0.78], colour, 0.05, [SLOPE, 0, 0]),
  block([0, y + 0.42, -d * 0.27], [w, 0.2, d * 0.78], colour, 0.09, [-SLOPE, 0, 0]),
];

/**
 * Golden thatch: one thick soft mat, drawn straws on it, a shaggy edge below, and over the ridge a second
 * layer that is cut in scallops and pegged down.
 */
export function thatch(w, y, d, tones, { straws = 90, fringe = 26, peaks = 7 } = {}) {
  const inked = slabs(w, y, d, tones[0]);
  const down = SLOPE - Math.PI / 2;
  const tone = () => tones[Math.floor(rnd(0, tones.length - 0.01))];
  inked.push(block(onRoof(y, d, 0, 0.5, 0.12), [w + 0.02, 0.17, d * 0.86], tones[0], 0.08, [SLOPE, 0, 0]));
  for (let i = 0; i < fringe; i += 1) {
    const x = -w / 2 + ((i + 0.5) * w) / fringe;
    inked.push(rod(onRoof(y, d, x, 0.96 + rnd(0, 0.035), 0.12), 0.05, 0.26, tone(), { top: (w / fringe) * 0.62, sides: 6, rot: [down - 0.12, 0, rnd(-0.08, 0.08)] }));
  }
  const plain = [];
  for (let i = 0; i < straws; i += 1) {
    const x = rnd(-w / 2 + 0.05, w / 2 - 0.05);
    plain.push(block(onRoof(y, d, x, 0.42 + ((i * 0.618) % 1) * 0.46, 0.207), [rnd(0.018, 0.034), 0.008, rnd(0.16, 0.4)], i % 3 ? tones[2] : tones[3] ?? tones[1], 0.002, [SLOPE, rnd(-0.06, 0.06), 0]));
  }
  // The ridge: a cap with scallops, each with pegs of hazel across it.
  inked.push(block(onRoof(y, d, 0, 0.13, 0.2), [w + 0.06, 0.1, d * 0.2], tones[1], 0.05, [SLOPE, 0, 0]));
  for (let i = 0; i < peaks; i += 1) {
    const x = -w / 2 + ((i + 0.5) * w) / peaks;
    inked.push(ball(onRoof(y, d, x, 0.25, 0.2), [(w / peaks) * 0.52, 0.05, 0.15], tones[1], null, [SLOPE, 0, 0], [10, 6]));
    for (const s of [-1, 1]) plain.push(block(onRoof(y, d, x + (s * w) / peaks / 4, 0.17, 0.262), [0.03, 0.02, 0.26], '#8f5f2c', 0.004, [SLOPE, s * 0.7, 0]));
  }
  inked.push(rod([0, y + 0.85, 0], 0.13, w + 0.1, tones[1], { axis: 'x', sides: 10 }));
  // Straight along the top: a mat this large has no points in its middle that could hang.
  return { inked: shaped(inked, w, y, { sag: 0 }), plain: shaped(plain, w, y, { sag: 0 }) };
}

/** Rows of shakes, slates or biscuits, each a little askew. `round`: how round their corners are. */
export function shingles(w, y, d, tones, { rows = 5, across = 9, thick = 0.05, round = 0.05, askew = 0.05, ridge = tones[0], gap = 0.014 } = {}) {
  const inked = slabs(w, y, d, tones[0]);
  for (let row = 0; row < rows; row += 1) {
    const shift = row % 2 ? 0.5 : 0;
    for (let i = 0; i < across + (row % 2 ? 1 : 0); i += 1) {
      const step = w / across;
      const a = Math.max(-w / 2, -w / 2 + (i - shift) * step);
      const b = Math.min(w / 2, -w / 2 + (i + 1 - shift) * step);
      if (b - a < 0.05) continue;
      const long = (d * 0.86) / rows + 0.1;
      inked.push(block(onRoof(y, d, (a + b) / 2, (row + 0.6) / rows + rnd(-0.012, 0.02), 0.11 + rnd(0, 0.012)), [b - a - gap, thick, long], tones[Math.floor(rnd(0, tones.length - 0.01))], round, [SLOPE - 0.1, rnd(-askew, askew), 0]));
    }
  }
  for (let i = 0; i < 6; i += 1) inked.push(rod([((i - 2.5) * (w + 0.08)) / 6, y + 0.83, 0], 0.1, (w + 0.08) / 6, ridge, { axis: 'x', sides: 9 }));
  return shaped(inked, w, y);
}

/** Cushions of moss with a few small flowers on a roof. */
export function moss(y, d, places) {
  return places.flatMap(([x, k, r], n) => {
    const [px, py, pz] = onRoof(y, d, x, k, 0.13);
    return [
      ball([px, py, pz], [r * 1.6, r * 0.26, r], n % 2 ? '#7fae4a' : '#6a9c45', null, [SLOPE, 0, 0], [9, 6]),
      ball([px + r, py - r * 0.3, pz + r * 0.35], [r * 0.9, r * 0.24, r * 0.7], '#7fae4a', null, [SLOPE, 0, 0], [8, 5]),
    ];
  });
}

const STONES = ['#a9aaa2', '#bdbbae', '#94989a', '#c9c3b2'];

/** A foot of field stones along the front and the sides, open at the door. @param {number[]} open from and to */
export function footing(w, front, open, sides = true) {
  const inked = [];
  for (let x = -w / 2 - 0.02; x < w / 2; ) {
    const wide = rnd(0.15, 0.27);
    const middle = x + wide / 2;
    if (middle < open[0] || middle > open[1]) inked.push(ball([middle, 0.09, front + 0.01], [wide * 0.54, rnd(0.09, 0.13), 0.075], STONES[Math.floor(rnd(0, 3.99))], null, null, [8, 6]));
    x += wide * 0.94;
  }
  for (const s of sides ? [-1, 1] : []) for (let i = 0; i < 5; i += 1) inked.push(ball([s * (w / 2 + 0.01), 0.09, front - 0.16 - i * 0.27], [0.075, rnd(0.09, 0.13), 0.14], STONES[i % 4], null, null, [7, 5]));
  return inked;
}

/** A chimney of field stones with a cap. `lean`: how crooked it stands. */
export function chimney(x, y, z, high, tones = STONES, lean = 0) {
  const inked = [block([x, y, z], [0.26, high, 0.26], tones[0], 0.04, [0, 0, lean])];
  const rows = Math.round(high / 0.13);
  for (let i = 0; i < rows; i += 1) {
    const at = y - high / 2 + 0.07 + i * 0.13;
    const dx = -lean * (at - y);
    for (const s of i % 2 ? [-0.075, 0.075] : [-0.11, 0.02, 0.12]) inked.push(block([x + dx + s, at, z + 0.125], [i % 2 ? 0.135 : 0.1, 0.11, 0.05], tones[(i + (s > 0 ? 1 : 2)) % tones.length], 0.02, [0, 0, lean]));
  }
  inked.push(block([x - (lean * high) / 2, y + high / 2 + 0.02, z], [0.35, 0.08, 0.35], tones[1], 0.03, [0, 0, lean]));
  return inked;
}

const LEAF = ['#3f8a48', '#57a24e', '#2f7544', '#76b556'];

/** Ivy that climbs from the ground along `[x, y]` points on a wall at `z`, with leaves that stand off it. */
export function ivy(points, z, { flowers = null, dense = 7 } = {}) {
  const plain = [];
  for (let i = 1; i < points.length; i += 1) {
    const [a, b] = [points[i - 1], points[i]];
    for (let n = 0; n < dense; n += 1) {
      const k = n / dense;
      const [x, y] = [a[0] + (b[0] - a[0]) * k + rnd(-0.07, 0.07), a[1] + (b[1] - a[1]) * k + rnd(-0.05, 0.05)];
      const r = rnd(0.05, 0.085);
      plain.push(ball([x, y, z + rnd(0, 0.03)], [r, r * 0.8, 0.03], LEAF[Math.floor(rnd(0, 3.99))], null, [0, 0, rnd(-1, 1)], [6, 4]));
      if (flowers && n % 3 === 1) plain.push(flat([x + 0.04, y + 0.02, z + 0.06], [0.035, 0.035, 0.02], flowers[n % flowers.length]));
    }
  }
  return plain;
}

/** Beams on a plastered wall at `z`: `[x, y, long, turn]`. */
export const timber = (list, z, colour) => list.map(([x, y, long, a]) => block([x, y, z + 0.015], [0.09, long, 0.05], colour, 0.02, [0, 0, a]));

/** Low steps of stone before a door. */
export const doorstep = (x, z, wide = 0.6) => [block([x, 0.05, z + 0.13], [wide, 0.1, 0.2], '#c9c3b2', 0.03)];
