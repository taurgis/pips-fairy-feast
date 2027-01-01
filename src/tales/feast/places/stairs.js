/**
 * @file The stairs of the castle, twelve steps down from the ball to the door, under a great clock with wide
 * eyes, and the bell rope that hangs in the middle.
 */

import { Group, Mesh, MeshBasicMaterial, CircleGeometry } from 'three';
import { bake } from '../../../render/figures/bake.js';
import { ball, flat, loop, plank as block, rod, rope, solid } from '../../../render/figures/shapes.js';
import { reseed, rnd } from '../../../render/scenery.js';
import { hanging, windows } from './hall.js';

const GOLD = '#e8b23c';
export const STEPS = 12;
const [TOP, RUN] = [2.4, 0.34];
/** Where the middle of step `i` is (0 the top, STEPS the floor at the bottom). @returns {[number, number, number]} */
export const stepAt = (i) => [-3.2 + i * 0.45, TOP * (1 - i / STEPS), -1.35 + i * RUN * 0.45];
export const ROPE = Object.freeze({ x: 3.2, top: 4.4, z: 0.9 });
/** Where a wheel of the coach leans against the wall, and is a pumpkin again. */
export const LEFT = Object.freeze([3, 0.46, -2.5]);
const FACE = Object.freeze([1.9, 3.4, -2.72]);
const WALL = -2.95;
const DOORWAY = 4.2;

/** Steps with a runner of red, a rail on the far side and posts. */
function flight() {
  const inked = [];
  const plain = [];
  for (let i = 0; i < STEPS; i += 1) {
    const [x, y, z] = stepAt(i);
    inked.push(block([x, y / 2 - 0.02, z], [0.5, Math.max(0.06, y - 0.01), 1.6], '#e2d5ea', 0.03));
    inked.push(block([x, y - 0.015, z], [0.56, 0.06, 1.68], '#f3ecf8', 0.02));
    plain.push(block([x, y + 0.024, z], [0.57, 0.014, 0.75], '#b8404a', 0.004), block([x, y + 0.03, z - 0.38], [0.57, 0.01, 0.04], GOLD, 0.002), block([x, y + 0.03, z + 0.38], [0.57, 0.01, 0.04], GOLD, 0.002));
    if (i % 2 === 0) inked.push(rod([x, y + 0.45, z - 0.78], 0.04, 0.9, GOLD, { sides: 8 }), ball([x, y + 0.92, z - 0.78], 0.062, GOLD));
  }
  const line = [0, 4, 8, STEPS].map((i) => {
    const [x, y, z] = stepAt(Math.min(i, STEPS - 0.5));
    return [x, y + 0.88, z - 0.78];
  });
  inked.push(rope(line, 0.045, '#8a5a32', 16));
  // The landing at the top.
  inked.push(block([-4.2, TOP / 2, -1.5], [1.8, TOP, 2], '#e2d5ea', 0.03), block([-4.2, TOP + 0.01, -1.5], [1.86, 0.06, 2.06], '#f3ecf8', 0.02));
  plain.push(block([-4.2, TOP + 0.052, -1.35], [1.86, 0.012, 0.75], '#b8404a', 0.004));
  return { inked, plain };
}

/** Stones in the wall, a window on the night, a hanging, candles, and the castle door that stands open. */
function walls() {
  const inked = [
    block([0, 3, -3], [20, 8, 0.3], '#ded0ea', 0.04),
    block([0, 0.1, -2.82], [20, 0.2, 0.1], '#cbb9e0', 0.02),
    block([0, 0.9, -2.83], [20, 0.08, 0.1], GOLD, 0.02),
    block([DOORWAY, 1.2, -2.86], [1.62, 2.4, 0.1], '#c7b4da', 0.04),
    ball([DOORWAY, 2.4, -2.86], [0.81, 0.62, 0.05], '#c7b4da'),
    // The door leaf, swung open to the side.
    block([DOORWAY + 1.16, 1.18, -2.66], [0.62, 2.34, 0.09], '#8a5a32', 0.04, [0, -0.5, 0]),
    ...[0.55, 1.75].map((y) => block([DOORWAY + 1.16, y, -2.6], [0.6, 0.09, 0.03], '#4a4458', 0.01, [0, -0.5, 0])),
    ball([DOORWAY + 0.98, 1.15, -2.5], 0.07, GOLD),
  ];
  const plain = [
    block([DOORWAY, 1.2, -2.8], [1.34, 2.36, 0.02], '#353c72', 0.01),
    ball([DOORWAY, 2.38, -2.81], [0.67, 0.5, 0.012], '#353c72'),
    ...Array.from({ length: 12 }, () => flat([DOORWAY + rnd(-0.55, 0.55), rnd(0.8, 2.6), -2.78], [0.022, 0.022, 0.006], '#fff2b8')),
    ...Array.from({ length: 36 }, (_, i) => block([rnd(-8, 8), rnd(1.2, 5), -2.86], [rnd(0.3, 0.6), 0.22, 0.02], i % 2 ? '#d5c6e3' : '#e8ddf1', 0.01)),
  ];
  for (const one of [windows(-0.9, WALL), hanging(-2.9, WALL), hanging(0.5, WALL)]) {
    inked.push(...one.inked);
    plain.push(...one.plain);
  }
  for (const x of [-1.9, 3.1, 5.9]) {
    inked.push(block([x, 2.2, -2.8], [0.3, 0.07, 0.18], GOLD, 0.02), rod([x, 2.38, -2.76], 0.04, 0.3, '#fdf6e3', { sides: 7 }));
    plain.push(ball([x, 2.62, -2.76], [0.045, 0.085, 0.045], '#ffc23d'), ball([x, 2.6, -2.75], [0.022, 0.045, 0.022], '#fff2a8'));
  }
  return { inked, plain };
}

/** The clock's face of cream with twelve marks, its two eyes and a little mouth. */
function clock() {
  const [x, y, z] = FACE;
  const inked = [
    rod([x, y, z], 1.06, 0.16, '#8a5a32', { axis: 'z', sides: 28 }),
    rod([x, y, z + 0.06], 0.92, 0.08, '#fdf6e3', { axis: 'z', sides: 28 }),
    loop([x, y, z + 0.11], 0.97, 0.05, GOLD, { seg: [5, 32] }),
    ball([x, y + 1.16, z], [0.16, 0.14, 0.1], GOLD),
  ];
  const plain = [];
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    plain.push(block([x + Math.sin(a) * 0.76, y + Math.cos(a) * 0.76, z + 0.11], [0.045, i % 3 ? 0.08 : 0.16, 0.012], '#3a3148', 0.003, [0, 0, -a]));
  }
  return { inked, plain };
}

/** Hands round the middle of the clock: a short one and a long one, and the eyes above them. */
function moving() {
  const [x, y, z] = FACE;
  const hand = (len, wide, colour) => {
    const g = new Group();
    g.position.set(x, y, z + 0.14);
    g.add(solid([block([0, len / 2 - 0.06, 0], [wide, len, 0.02], colour, 0.008), rod([0, len - 0.02, 0], wide * 0.85, wide * 1.5, colour, { top: 0.004, sides: 4 })]));
    return g;
  };
  // A short broad hand and a long thin one, each with a point, so that they are told apart by shape.
  const hour = hand(0.46, 0.11, '#3a3148');
  const minute = hand(0.72, 0.055, '#b8404a');
  const eyes = new Group();
  // Under the middle, where the hands do not cross them at eleven and twelve.
  eyes.position.set(x, y - 0.26, z + 0.14);
  for (const s of [-1, 1]) eyes.add(solid([], [flat([s * 0.26, 0, 0], [0.13, 0.16, 0.02], '#ffffff'), flat([s * 0.26, -0.01, 0.018], [0.065, 0.085, 0.012], '#23282c'), flat([s * 0.26 + 0.02, 0.04, 0.032], [0.022, 0.022, 0.006], '#ffffff')]));
  const holder = new Group();
  holder.add(hour, minute, eyes);
  const tree = bake(holder);
  return { object: tree.object, hour: tree.bone(hour), minute: tree.bone(minute), eyes: tree.bone(eyes) };
}

/** The bell and its rope with a tassel; `swing` moves them from the top. */
function bellRope() {
  const { x, top, z } = ROPE;
  const g = new Group();
  g.position.set(x, top, z);
  const inked = [
    rope([[0, 0, 0], [0.01, -0.9, 0.01], [0, -2, 0]], 0.075, '#f2b53a', 20),
    ball([0, -2.1, 0], [0.16, 0.14, 0.16], '#2f8f6a'),
    ...[0, 1, 2, 3, 4, 5].map((i) => rod([Math.sin(i * 1.05) * 0.09, -2.34, Math.cos(i * 1.05) * 0.09], 0.05, 0.32, '#2f8f6a', { top: 0.02, sides: 6 })),
  ];
  for (let i = 0; i < 10; i += 1) inked.push(loop([0, -0.18 - i * 0.18, 0], 0.08, 0.022, '#b5802f', { rot: [Math.PI / 2 - 0.4, 0, 0], seg: [4, 10] }));
  g.add(solid(inked));
  const bell = new Group();
  bell.position.set(x, top + 0.25, z);
  bell.add(solid([ball([0, -0.14, 0], [0.26, 0.24, 0.26], GOLD, (v, u) => {
    if (u.y < -0.3) v.y = -0.09 + (u.y + 0.3) * 0.02;
    if (u.y < -0.3) {
      v.x *= 1.12;
      v.z *= 1.12;
    }
  }), ball([0, -0.28, 0], 0.06, '#b8860b'), rod([0, 0.14, 0], 0.03, 0.14, '#8a5a32')]));
  return { g, bell };
}

/** A wheel of gold that leans against the wall, and the pumpkin it was. */
function leftBehind() {
  const [x, y, z] = LEFT;
  const wheel = solid([
    loop([x, y, z], 0.4, 0.055, GOLD, { seg: [6, 24] }),
    ball([x, y, z], 0.09, '#e07a2c', null, null, [8, 6]),
    ...[0, 1, 2, 3].map((i) => rod([x, y, z], 0.025, 0.78, GOLD, { axis: 'x', rot: [0, 0, (i * Math.PI) / 4], sides: 6 })),
  ]);
  const gourd = solid(
    [-1, 0, 1].map((s) => ball([x + s * 0.17, 0.27, z], [0.2, 0.27, 0.24], s ? '#e8862c' : '#f29a38', null, null, [12, 10])),
    [rod([x, 0.57, z], 0.045, 0.14, '#5f8a3a', { top: 0.03, sides: 6 }), ball([x + 0.14, 0.56, z + 0.05], [0.12, 0.03, 0.07], '#7cae4a', null, null, [8, 6])],
  );
  return { wheel, gourd };
}

/** @param {import('three').PointLight} lamp */
export function stairs(lamp) {
  reseed(39);
  const g = new Group();
  const f = flight();
  const c = clock();
  const wall = walls();
  const floor = [block([0, -0.06, 0.5], [20, 0.1, 8], '#d6c3ae', 0.01)];
  for (let i = -8; i <= 8; i += 1) for (let j = -2; j <= 4; j += 2) floor.push(block([i * 0.9 + (j % 4) * 0.45, 0, j * 0.9 - 0.2], [0.88, 0.012, 0.88], '#e9dcc8', 0.003));
  g.add(solid([...wall.inked, ...f.inked, ...c.inked], [...wall.plain, ...f.plain, ...c.plain, ...floor]));
  const m = moving();
  const r = bellRope();
  const holder = new Group();
  holder.add(r.g, r.bell);
  const furniture = bake(holder);
  const pull = furniture.bone(r.g);
  const bell = furniture.bone(r.bell);
  const left = leftBehind();
  g.add(m.object, furniture.object, left.wheel, left.gourd);
  // A ring of light that shows the stroke.
  const ring = new Mesh(new CircleGeometry(1.18, 40), new MeshBasicMaterial({ color: '#fff2b0', transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
  ring.position.set(FACE[0], FACE[1], FACE[2] - 0.02);
  g.add(ring);
  let struck = 9;
  let t = 0;
  let strikes = 0;
  return {
    group: g,
    clockFace: FACE,
    rope: pull,
    /** The wheel of the coach is there, or it is a pumpkin again. */
    wheel(pumpkin = false) {
      left.wheel.visible = !pumpkin;
      left.gourd.visible = pumpkin;
    },
    /**
     * One more stroke: the bell swings, the hands move on, the clock looks startled.
     * @param {boolean} [counted] no: the first clang, before the twelve
     */
    strike(counted = true) {
      if (counted) strikes += 1;
      struck = 0;
      return strikes;
    },
    get strikes() {
      return strikes;
    },
    reset() {
      left.wheel.visible = false;
      left.gourd.visible = false;
      strikes = 0;
      struck = 9;
      lamp.position.set(0.5, 3, 0.5);
    },
    load: () => Promise.resolve(true),
    update(dt, calm) {
      t += dt;
      struck += dt;
      const swing = Math.max(0, 1 - struck / 1.4);
      const move = calm ? 0.4 : 1;
      bell.rotation.z = Math.sin(struck * 16) * 0.5 * swing * move;
      pull.rotation.z = Math.sin(t * 1.4) * 0.025 + Math.sin(struck * 12) * 0.09 * swing * move;
      pull.position.y = ROPE.top - (struck < 0.35 ? Math.sin((struck / 0.35) * Math.PI) * 0.35 : 0);
      // The long hand goes a twelfth on with each stroke, up to twelve.
      m.minute.rotation.z = -(strikes / 12) * Math.PI * 2;
      m.hour.rotation.z = -((11 + strikes / 12) / 12) * Math.PI * 2;
      const wide = 1 + (struck < 0.5 ? Math.sin((struck / 0.5) * Math.PI) * 0.35 : 0);
      const blink = (t % 3.7) < 0.12 && struck > 1 ? 0.15 : 1;
      m.eyes.scale.set(wide, wide * blink, 1);
      ring.material.opacity = Math.max(0, 0.55 - struck) * 0.9;
      ring.scale.setScalar(1 + struck * 0.5);
    },
  };
}
