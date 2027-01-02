/**
 * @file The barrel with everybody in it: it can stand, lie and roll, snouts and ears peek out of its ends, and
 * it carries off whatever it rolls through.
 */

import { Group } from 'three';
import { ball, flat, loop, rod, solid } from '../../render/figures/shapes.js';
import { shirt } from './places/hill.js';
import { barrel } from './things.js';

/** Half its height, and how thick it is in the middle. */
export const HALF = 0.62;
export const ROUND = 0.57;

/** A pig's snout and ears peeking out, or the whole face of a fox; `+y` is out of the barrel. */
function peek(fox) {
  const g = new Group();
  if (fox) {
    // His face, or two ears alone would look like spikes.
    g.add(solid(
      [
        ball([0, 0.02, 0], [0.17, 0.11, 0.15], '#f58b36'),
        rod([0, 0.15, 0.02], 0.085, 0.13, '#fff6ec', { top: 0.035, sides: 12 }),
        ball([0, 0.225, 0.02], [0.04, 0.032, 0.036], '#4a2f25'),
        ...[-1, 1].map((s) => rod([s * 0.11, 0.04, -0.17], 0.065, 0.17, '#f58b36', { top: 0.008, rot: [-1.35, 0, -s * 0.3], sides: 8 })),
      ],
      [-1, 1].map((s) => flat([s * 0.075, 0.125, -0.055], [0.026, 0.02, 0.032], '#2b1c16')),
    ));
    return g;
  }
  g.add(solid(
    [rod([0, 0.09, 0], 0.11, 0.16, '#f7a8b0', { sides: 14 }), ...[-1, 1].map((s) => rod([s * 0.13, 0.06, -0.1], 0.07, 0.16, '#f08f9b', { top: 0.005, sides: 7 }))],
    [-1, 1].map((s) => flat([s * 0.04, 0.175, 0], [0.022, 0.012, 0.03], '#8a3b45')),
  ));
  return g;
}

/** Stalks stuck all round it. */
function hay() {
  const things = [];
  for (let i = 0; i < 46; i += 1) {
    const a = i * 2.4;
    const y = ((i % 7) - 3) * 0.17;
    things.push(rod([Math.sin(a) * 0.62, y, Math.cos(a) * 0.62], 0.016, 0.34, ['#f7d06a', '#e3ae3c', '#f0c14e'][i % 3], { rot: [Math.cos(a) * 1.2, (i % 5) * 0.4, -Math.sin(a) * 1.2], sides: 5 }));
  }
  return solid(things);
}

export function roller() {
  const object = new Group();
  /** Turns the way it goes. */
  const yaw = new Group();
  /** 0 standing, a quarter turn lying. */
  const tip = new Group();
  /** Rolls about its own middle. */
  const spin = new Group();
  object.add(yaw);
  yaw.add(tip);
  tip.add(spin);
  const tub = barrel();
  tub.position.y = -HALF;
  const straw = hay();
  spin.add(tub, straw);
  const peeks = new Group();
  // Three snouts and an ear: two at one end, a snout and the fox at the other.
  for (const [end, x, z, fox] of [[1, 0.13, 0.1, false], [1, -0.16, -0.08, false], [-1, -0.12, 0.08, false], [-1, 0.17, -0.1, true]]) {
    const one = peek(Boolean(fox));
    one.position.set(Number(x), Number(end) * (HALF - 0.02), Number(z));
    if (end < 0) one.rotation.x = Math.PI;
    peeks.add(one);
  }
  spin.add(peeks);
  /** The dark of the barrel, seen when its lid is off. */
  const hole = solid([rod([0, HALF + 0.02, 0], 0.43, 0.02, '#3a2414', { sides: 24 })]);
  spin.add(hole);
  /** Lies over the top of it, and does not turn with it. */
  const cloth = new Group();
  const worn = shirt();
  worn.position.set(0, 0.62, 0.1);
  worn.rotation.x = -1.2;
  cloth.add(worn);
  object.add(cloth);

  const reset = () => {
    object.scale.setScalar(1);
    object.rotation.set(0, 0, 0);
    yaw.rotation.y = 0;
    tip.rotation.z = 0;
    spin.rotation.y = 0;
    straw.visible = false;
    cloth.visible = false;
    peeks.visible = false;
    hole.visible = false;
  };
  reset();

  return Object.assign(object, {
    parts: {
      yaw,
      tip,
      spin,
      straw,
      cloth,
      peeks,
      hole,
      /** Lying, `lie` from 0 to 1, turned `way` round, and rolled `metres` far. */
      set(lie, way, metres) {
        tip.rotation.z = (lie * Math.PI) / 2;
        yaw.rotation.y = way;
        spin.rotation.y = metres / ROUND;
      },
      reset,
    },
  });
}

/** The height of its middle, standing or lying. */
export const middle = (lie) => HALF + (ROUND - HALF) * lie;
/** What a toy of a hat looks like on a head that came out of the wrong end. */
export function hats() {
  const straw = () => solid(
    Array.from({ length: 22 }, (_, i) => rod([Math.sin(i * 2.4) * 0.14, 0.05 + (i % 3) * 0.02, Math.cos(i * 2.4) * 0.14], 0.014, 0.3, ['#f7d06a', '#e3ae3c'][i % 2], { rot: [Math.cos(i * 2.4) * 1.25, 0, -Math.sin(i * 2.4) * 1.25], sides: 5 })),
  );
  /** A dome of cloth, flat below. */
  const dome = (color) => ball([0, 0, 0], [0.27, 0.22, 0.25], color, (v, u) => {
    if (u.y < 0) v.y *= 0.15;
  });
  // The blue cloth from the washing line, its two corners hanging down.
  const blue = solid([
    dome('#3f7fc0'),
    ...[-1, 1].map((s) => rod([s * 0.28, -0.04, 0], 0.09, 0.26, '#3f7fc0', { top: 0.005, sides: 4, rot: [0, 0, Math.PI + s * 0.7] })),
    ball([0, 0.22, 0], [0.05, 0.04, 0.05], '#f4f1ea'),
  ]);
  // The striped shirt pulled on as a cap: a sleeve hangs down at each side, and one is tied on top.
  const shirtCap = solid([
    dome('#f4f1ea'),
    ...[[0.07, 0.258], [0.15, 0.188]].map(([y, r]) => loop([0, Number(y), 0], Number(r), 0.028, '#d8473f', { rot: [Math.PI / 2, 0, 0] })),
    ...[-1, 1].flatMap((s) => [
      rod([s * 0.32, -0.07, 0], 0.075, 0.3, '#f4f1ea', { rot: [0, 0, s * 0.55], sides: 10 }),
      rod([s * 0.365, -0.135, 0], 0.085, 0.05, '#d8473f', { rot: [0, 0, s * 0.55], sides: 10 }),
    ]),
    rod([0.04, 0.27, 0], 0.065, 0.16, '#d8473f', { rot: [0, 0, -0.5], top: 0.04, sides: 8 }),
  ]);
  return { straw: straw(), wisp: straw(), blue, shirtCap };
}
