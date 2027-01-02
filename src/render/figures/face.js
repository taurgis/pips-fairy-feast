/**
 * @file The head of a person: one rounded skin with cheeks and a chin, ears, a nose, eyes of Pip's kind with a
 * white, an iris and a spot of light, lids, brows and a mouth; and hair in locks over a cap.
 */

import { Color } from 'three';
import { dome, loft, strand } from './loft.js';
import { ball, flat, placed, rope, solid, sparing } from './shapes.js';

const { sin, cos, max, sqrt, sign, exp, PI } = Math;
export const R = 0.4;
const INK = '#1d3b40';
const LINE = '#4a2c22';

/** How far forward the face reaches at `x`, `y`. */
export const front = (x, y, inset = 0) => sqrt(max(0, 1 - (x / R) ** 2 - ((y - 0.36) / (R * 0.95)) ** 2)) * R * 0.92 - inset;
/** A point on the head: `a` round it from the front, `e` up, `off` above the skin. */
export const on = (a, e, off = 0) => [sin(a) * cos(e) * (R + off), 0.36 + sin(e) * (R * 0.95 + off), cos(a) * cos(e) * (R * 0.92 + off)];

const bump = (v, at, wide) => exp(-(((v - at) / wide) ** 2));

/** Works out the shade of a face as if it looked up a little: or half of it turns brown when it looks aside. */
function lit(head) {
  const { normal } = head.attributes;
  for (let i = 0; i < normal.count; i++) {
    const y = normal.getY(i) + 0.7;
    const long = Math.hypot(normal.getX(i), y, normal.getZ(i)) || 1;
    normal.setXYZ(i, normal.getX(i) / long, y / long, normal.getZ(i) / long);
  }
  return head;
}

/** The skull with its cheeks and chin. `jaw`: how wide it stays below, `cheeks` how full they are. */
export const skull = (skin, { jaw = 0, cheeks = 1 } = {}) => lit(ball([0, 0.36, 0], [R, R * 0.95, R * 0.92], skin, (v, u) => {
  const low = max(0, -u.y);
  v.x *= 1 - (0.2 - jaw) * low ** 2.2 + 0.035 * cheeks * bump(u.y, -0.28, 0.24);
  v.z *= 1 - 0.1 * low ** 2;
  if (u.z > 0) v.z += 0.022 * bump(u.y, -0.72, 0.2) * bump(u.x, 0, 0.35);
  // The back of the head is fuller than the face is.
  else v.z *= 1 + 0.05 * bump(u.y, 0.15, 0.5);
}));

/** An ear with its hollow. */
const ear = (s, skin) => [ball([s * 0.398, 0.335, -0.015], [0.034, 0.072, 0.056], skin, (v, u) => {
  if (u.x * s > 0.3) v.x -= s * 0.016 * bump(Math.hypot(u.y, u.z), 0, 0.5);
}, [0, s * 0.35, s * -0.12])];

/**
 * The parts of a face, each a group that moves. Hung on `head`.
 * @param {Group} head
 * @param {{ size?: number, iris?: string, lash?: number, brow?: string, thick?: number, old?: boolean }} look
 *   `size` of the eyes; `lash`: how far the lashes stand out at the side
 */
export function features(head, { size = 1, iris = '#5b3a24', lash = 0, brow = '#6b3f2a', thick = 1, old = false }) {
  const [wx, wy] = [0.073 * size, 0.09 * size];
  const deep = new Color(INK);
  const warm = new Color(iris);
  const pupils = [];
  const eyes = [1, -1].map((s) => {
    const x = 0.145 * s;
    const yaw = s * 0.38;
    const lid = Array.from({ length: 7 }, (_, i) => {
      const k = i / 6;
      const a = PI * (0.97 - 0.94 * k);
      // The outer end runs on a little: lashes.
      const out = (s > 0 ? k : 1 - k) > 0.95 ? lash * 0.022 : 0;
      const px = cos(a) * wx * 1.04 + s * out;
      return [px * cos(yaw), sin(a) * wy * 1.02 + out * 0.4, -px * sin(yaw) + 0.012];
    });
    const eye = placed(solid([], [
      dome([0, 0, -0.012], [wx, wy, 0.032], '#fffaf0', { corners: 16, yaw, row: true }),
      rope(lid, (t) => (0.006 + 0.0045 * sin(PI * t)) * (1 + 0.15 * lash), LINE, 8),
    ]), x, 0.385, front(x, 0.385, -0.004));
    const shine = -0.016;
    const pupil = placed(solid([], [
      dome([0, 0, 0], [wx * 0.8, wy * 0.84, 0.012], (_x, y, _z, _a, _b, _c, out) => out.copy(deep).lerp(warm, max(0, Math.min(1, 0.42 - (y / wy) * 0.95))), { corners: 14, yaw, row: true }),
      dome([0, 0.002, 0.007], [wx * 0.42, wy * 0.46, 0.008], '#10262b', { corners: 10, yaw }),
      dome([shine, wy * 0.3, 0.014], [wx * 0.22, wy * 0.22, 0.006], '#ffffff', { corners: 8, yaw }),
      dome([-shine * 0.9, -wy * 0.28, 0.013], [wx * 0.11, wy * 0.11, 0.005], '#ffffff', { corners: 6, yaw }),
    ]), -s * 0.004, -0.004, 0.019);
    eye.add(pupil);
    pupils.push(pupil);
    head.add(eye);
    return eye;
  });
  const arc = (up) => {
    const shape = [1, -1].map((s) => rope([-1, -0.5, 0, 0.5, 1].map((d) => {
      const x = s * 0.145 + d * wx;
      const y = 0.375 + (up ? 0.032 : -0.032) * (1 - d * d) * (up ? 1 : 1);
      return [x, y, front(x, y) + 0.013];
    }), 0.0115, LINE, 7));
    const group = solid([], shape);
    head.add(group);
    return group;
  };
  const shut = arc(false);
  const glee = arc(true);
  const brows = [1, -1].map((s) => {
    const b = placed(solid([], [
      rope([[0.058, 0.001, -0.002], [0.022, 0.011, 0.004], [-0.022, 0.008, 0.004], [-0.06, -0.013, -0.006]].map(([x, y, z]) => [x * -s, y, z]), (t) => (0.006 + 0.0065 * sin(PI * (0.25 + 0.7 * t))) * thick, brow, 7),
    ]), s * 0.15, 0.515, front(0.15, 0.515) + 0.01);
    b.rotation.y = s * 0.35;
    head.add(b);
    return b;
  });
  const mouth = placed(solid([], [
    flat([0, 0, 0], [0.062, 0.05, 0.02], '#7a2d2d'), flat([0, -0.022, 0.008], [0.038, 0.02, 0.016], '#ff8f86'),
  ]), 0, 0.195, front(0, 0.195, 0.002));
  mouth.traverse((m) => {
    const p = m.geometry?.attributes.position;
    if (!p) return;
    for (let i = 0; i < p.count; i += 1) {
      const y = p.getY(i);
      p.setY(i, (y > 0 ? y * 0.3 : y) + p.getX(i) ** 2 * 5);
    }
  });
  const lip = (x, y) => [x, y, front(x, y) + 0.007];
  const smile = solid([], [
    rope([lip(-0.072, 0.212), lip(-0.045, 0.192), lip(0, 0.184), lip(0.045, 0.192), lip(0.072, 0.212)], (t) => 0.0055 + 0.0065 * sin(PI * t), '#8a3b35', 9),
  ]);
  head.add(mouth, smile);
  // What an old face has beside it: two small folds at the eyes.
  const lines = old ? [1, -1].map((s) => rope([0, 1, 2].map((i) => {
    const [x, y] = [s * (0.085 + i * 0.045), 0.277 - i * (2 - i) * 0.014];
    return [x, y, front(x, y) + 0.001];
  }), 0.005, '#d79a80', 4)) : [];
  return { eyes, pupils, shut, glee, brows, mouth, smile, lines };
}

/** Nose, ears and the blush on the cheeks. `nose`: how large. */
export function details(skin, { nose = 1, ears = true }) {
  const tip = { dark: new Color('#ee9a7c'), light: new Color('#ffd0b4') };
  return {
    inked: ears ? [1, -1].flatMap((s) => ear(s, skin)) : [],
    plain: [
      ball([0, 0.298, front(0, 0.298, 0.006)], [0.04 * nose, 0.034 * nose, 0.045 * nose], tip),
      ...[1, -1].map((s) => dome([s * 0.245, 0.25, front(0.245, 0.25, 0.012)], [0.07, 0.046, 0.022], '#f7a393', { corners: 14, yaw: s * 0.66, pitch: 0.2 })),
    ],
  };
}

/** How far the face looks down out of its hair, and how wide the hair is open round it. */
const [LOOK, OPEN] = [-0.55, 1.3];
/**
 * The cap of hair on the skull, drawn round the face so that the hairline is one smooth curve. `short`: cut at
 * the neck. `open`: how far it is open round the face.
 */
const crown = (hair, { short = false, open = OPEN } = {}) => {
  const rows = 11;
  return ball([0, 0.36, 0], [1, 1, 1], hair, (v, u) => {
    const row = (Math.acos(max(-1, Math.min(1, u.y))) / PI) * rows;
    const level = Math.hypot(u.x, u.z) || 1;
    // The first rows turn the edge in; the rest go from the hairline to the back of the head.
    const from = row < 2.01 ? open : open + ((row - 2) / (rows - 2)) * (PI - open);
    const size = row < 0.5 ? 0.5 : row < 1.5 ? 0.97 : row < 2.5 ? 1.075 : 1.1;
    const [x, y, z] = [(sin(from) * u.x) / level, (sin(from) * -u.z) / level, cos(from)];
    const up = y * cos(LOOK) + z * sin(LOOK);
    const ahead = z * cos(LOOK) - y * sin(LOOK);
    // Short or taken up: it ends above the ears, and behind them in the neck.
    const cut = short ? max(0, Math.min(1, (0.08 - 0.56 * max(0, Math.min(1, (-ahead - 0.05) / 0.35)) - up) / 0.2)) : 0;
    const k = size - cut * 0.16;
    v.set(x * R * k, up * R * 0.95 * k, ahead * R * (ahead < 0 ? 0.97 : 0.92) * k);
  }, null, [26, rows / 0.84]);
};

/** A lock from one place on the head to another, lying on the cap. */
const lock = (from, to, wide, hair, more = {}) => strand(
  [on(...from, 0.022), on((from[0] + to[0]) / 2 + (more.sag ?? 0), (from[1] + to[1]) / 2 + (more.arch ?? 0.1), 0.05), on(...to, more.lift ?? 0.03)],
  wide, hair, { flat: 0.5, steps: 5, sides: sparing() ? 4 : 6, ...more },
);

/** The ways of wearing hair: what lies on the head. Buns and braids hang on their own. */
export const HAIR = {
  /** A parting to the side, and the hair swept both ways. */
  swept: (hair) => [
    crown(hair),
    lock([0.35, 1.12], [-0.45, 0.62], 0.088, hair),
    lock([0.3, 1.16], [-0.85, 0.5], 0.1, hair),
    lock([0.2, 1.24], [-1.28, 0.22], 0.11, hair),
    lock([0.42, 1.12], [0.92, 0.5], 0.09, hair),
    lock([0.5, 1.18], [1.3, 0.2], 0.1, hair),
  ],
  /** Parted in the middle and taken up, clear of the ears. */
  parted: (hair) => [
    crown(hair, { short: true }),
    ...[1, -1].flatMap((s) => [
      lock([s * 0.05, 1.05], [s * 0.78, 0.5], 0.095, hair),
      lock([s * 0.06, 1.15], [s * 1.18, 0.3], 0.105, hair),
      lock([s * 0.1, 1.25], [s * 1.55, 0.14], 0.1, hair),
      // One thin lock that got away, before the ear.
      lock([s * 1.12, 0.36], [s * 1.2, -0.28], 0.034, hair, { lift: 0.016, arch: 0 }),
      // Behind, it is drawn up into the bun in strands: one smooth ball of hair looks like a helmet.
      lock([s * 1.75, 0.12], [s * 2.75, 1.08], 0.07, hair, { lift: 0.045, arch: 0.06 }),
      lock([s * 2.35, -0.3], [s * 2.98, 0.95], 0.075, hair, { lift: 0.045, arch: 0.06 }),
    ]),
    lock([PI, -0.42], [PI, 0.85], 0.06, hair, { lift: 0.045, arch: 0 }),
  ],
  /** A boy's: short and thick, falling over the forehead to one side, with one end that stands up behind. */
  tousled: (hair) => [
    crown(hair, { short: true, open: 1.24 }),
    lock([0.5, 1.15], [0.1, 0.42], 0.12, hair, { lift: 0.045, sag: 0.1 }),
    lock([0.45, 1.2], [-0.36, 0.44], 0.13, hair, { lift: 0.05, sag: 0.08 }),
    lock([0.4, 1.25], [-0.78, 0.36], 0.13, hair, { lift: 0.05 }),
    lock([0.2, 1.3], [-1.2, 0.12], 0.12, hair, { lift: 0.04 }),
    lock([0.6, 1.15], [0.62, 0.4], 0.11, hair, { lift: 0.045, sag: 0.12 }),
    lock([0.7, 1.2], [1.14, 0.14], 0.12, hair, { lift: 0.04 }),
    lock([2.6, 1.1], [2.2, 0.75], 0.09, hair, { lift: 0.13, arch: 0.05 }),
  ],
  /** Combed back from a high forehead, close at the sides: a man's. */
  short: (hair) => [
    crown(hair, { short: true }),
    ...[-0.6, -0.2, 0.2, 0.6].map((a) => lock([a * 1.4, 0.68], [a * 0.9 - 0.25, 1.15], 0.085, hair, { lift: 0.05, tip: 0.4 })),
    ...[1, -1].map((s) => lock([s * 1.3, 0.6], [s * 1.25, -0.12], 0.075, hair, { lift: 0.014 })),
  ],
};

/** A beard of one piece from ear to ear round the chin, and a moustache in two locks. */
export const beard = (hair) => [
  ball([0, 0.36, 0], [1, 1, 1], hair, (v, u) => {
    const [a, e] = [Math.atan2(u.x, u.z), Math.asin(max(-1, Math.min(1, u.y)))];
    const side = Math.min(1, Math.abs(a) / 1.25);
    // Its edge runs from under the mouth up to the ears, and behind them there is none.
    const edge = -0.66 + 0.62 * side ** 1.6;
    const full = max(0, Math.min(1, (edge - e) / 0.16)) * max(0, Math.min(1, (1.75 - Math.abs(a)) / 0.3));
    const p = on(a, e, -0.03 + 0.09 * full * (1 + 0.1 * sin(a * 9)));
    v.set(p[0] * (1 - 0.08 * full), p[1] - 0.36 - 0.05 * full * max(0, cos(a)), p[2] + 0.02 * full);
  }, null, [30, 20]),
  ...[1, -1].map((s) => strand([on(s * 0.015, -0.3, 0.02), on(s * 0.16, -0.32, 0.045), on(s * 0.34, -0.48, 0.03)], 0.034, hair, { flat: 0.7, steps: 5, sides: 6, root: 0.8 })),
];

/** A bun with its turns showing. */
export const bunShape = (hair) => [
  ball([0, 0.1, 0], [0.18, 0.155, 0.18], hair, (v, u) => v.multiplyScalar(1 + 0.05 * sin(Math.atan2(u.x, u.z) * 3 + u.y * 5)), null, [20, 12]),
];

/** A braid that hangs from y = 0, `long`, with a bow at its end. */
export function braidShape(hair, bow, s, long = 0.4) {
  const n = 5;
  const rings = Array.from({ length: n * 2 + 1 }, (_, i) => {
    const k = i / (n * 2);
    const w = (0.074 - 0.022 * k) * (i % 2 ? 1 : 0.72);
    return { x: s * (0.035 * k + (i % 4 < 2 ? 0.008 : -0.008)), y: 0.02 - k * long * 0.8, rx: w, rz: w * 0.86 };
  });
  const end = 0.02 - long * 0.8;
  return [
    loft(rings, hair, { around: 9, steps: 2 }),
    loft([{ x: s * 0.035, y: end + 0.012, rx: 0.03 }, { x: s * 0.045, y: end - 0.055, rx: 0.052, rz: 0.042 }, { x: s * 0.055, y: end - 0.12, rx: 0.012 }], hair, { around: 8, steps: 2 }),
    ball([s * 0.035, end, 0.03], [0.028, 0.026, 0.024], bow),
    ...[1, -1].map((w) => ball([s * 0.035 + w * 0.05, end + 0.008, 0.026], [0.042, 0.032, 0.018], bow, (v, u) => {
      v.y *= 0.5 + 0.5 * (u.x * w + 1) / 2 + 0.2 * sign(u.x * w);
    }, [0, 0, w * 0.25])),
  ];
}
