/**
 * @file The things of the new pages: the hunter, grandmother's nightcap, the curls of scent, and what
 * hands hold. Nothing sharp is near anybody: the scissors cut a seam, as in cloth.
 */

import { Group } from 'three';
import { bake } from '../../render/figures/bake.js';
import { person } from '../../render/figures/people.js';
import { ball, block, flat, loop, placed, rod, rope, solid } from '../../render/figures/shapes.js';

const COAT = '#4f7a3a';
const HAT = '#3b5a30';
const BEARD = '#8a5a34';

/** The hunter: built like the others, with a short coat, a hat with a feather and a friendly beard. */
export const hunter = () =>
  person({
    height: 1.34,
    dress: COAT,
    short: true,
    socks: '#8a6a4a',
    shoes: '#5a3b28',
    hair: BEARD,
    wear: {
      head: [
        // Beard and moustache, round a mouth that stays free.
        ball([0, 0.04, 0.2], [0.27, 0.2, 0.17], BEARD),
        ball([0.09, 0.235, 0.36], [0.11, 0.045, 0.05], BEARD, null, [0, 0, -0.3]),
        ball([-0.09, 0.235, 0.36], [0.11, 0.045, 0.05], BEARD, null, [0, 0, 0.3]),
        ball([0, 0.72, -0.02], [0.34, 0.22, 0.33], HAT),
        rod([0, 0.64, -0.02], 0.5, 0.05, HAT),
        loop([0, 0.69, -0.02], 0.34, 0.035, '#d9a550', { rot: [Math.PI / 2, 0, 0] }),
        ball([0.3, 0.9, -0.06], [0.05, 0.17, 0.03], '#e07b2c', null, [0, 0, -0.55]),
      ],
      torso: [
        rod([0, 0.36, 0], 0.34, 0.07, '#5a3b28'),
        block([0, 0.36, 0.34], [0.1, 0.09, 0.03], '#d9a550', 0.02),
        ball([0, 0.63, 0.02], [0.3, 0.13, 0.27], '#44692f'),
      ],
    },
    manner: { quick: 0.95, stride: 0.6 },
  });

/** Grandmother's nightcap, as the wolf wears it, to set on her own head or to whirl down. */
export const capShapes = () => [
  ball(
    [0, 0.74, -0.03],
    [0.37, 0.2, 0.34],
    '#fff3f7',
    (v, u) => {
      if (u.y < 0) v.y *= 0.25;
    },
    [-0.15, 0, 0],
  ),
  loop([0, 0.72, -0.02], 0.35, 0.05, '#f3a9c0', { rot: [Math.PI / 2 - 0.15, 0, 0] }),
  ball([0.25, 0.86, -0.1], 0.08, '#f3a9c0'),
];

/** A baked prop that starts out of sight. */
function prop(shapes, plain) {
  const group = new Group();
  group.add(solid(shapes, plain));
  const { object } = bake(group);
  object.visible = false;
  return object;
}

export const fallingCap = () => {
  const made = new Group();
  // Shifted down, so that it turns about its own middle.
  made.add(placed(solid(capShapes()), 0, -0.75, 0));
  const { object } = bake(made);
  object.visible = false;
  return object;
};

export const scissors = () =>
  prop(
    [
      rod([0.028, 0.11, 0], 0.016, 0.22, '#c9d2da'),
      rod([-0.028, 0.11, 0], 0.016, 0.22, '#c9d2da'),
      loop([0.05, -0.04, 0], 0.045, 0.016, '#e07b2c'),
      loop([-0.05, -0.04, 0], 0.045, 0.016, '#e07b2c'),
    ],
    [],
  );

export const needle = () =>
  prop(
    [rod([0, -0.02, 0.05], 0.011, 0.2, '#c9d2da')],
    [
      rope(
        [
          [0, 0.08, 0.05],
          [0.09, 0.02, 0.09],
          [0.05, -0.12, 0.1],
          [0.14, -0.2, 0.08],
        ],
        0.008,
        '#d8262f',
      ),
    ],
  );

export const bottle = () =>
  prop(
    [
      ball([0, 0, 0], [0.08, 0.11, 0.08], '#f2a03d'),
      rod([0, 0.13, 0], 0.033, 0.09, '#f2a03d'),
      rod([0, 0.185, 0], 0.037, 0.03, '#8d5630'),
    ],
    [],
  );

export const hanky = () =>
  prop(
    [block([0, 0, 0], [0.52, 0.025, 0.52], '#dceffa', 0.01)],
    [
      ...[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return flat([0.11 + Math.cos(a) * 0.055, 0.02, 0.1 + Math.sin(a) * 0.055], [0.038, 0.008, 0.038], '#e8687c');
      }),
      flat([0.11, 0.028, 0.1], [0.03, 0.008, 0.03], '#ffd24d'),
    ],
  );

/** How many stitches close the seam. */
/** The way of the scent from where Pip stands to the bed. It passes in front of her, not through her. */
export const TRAIL = [
  [1.25, 0.95],
  [0.75, 1.5],
  [-0.1, 1.6],
  [-0.9, 1.3],
  [-0.95, 1],
];
const SCENT_AT = 0.62;

/** Curls of scent along the way, each on its own bone. */
export function scents() {
  const root = new Group();
  const curls = TRAIL.slice(1).map(([x, z], i) => {
    const spiral = Array.from({ length: 22 }, (_, k) => {
      const a = (k / 21) * Math.PI * 3.3;
      const r = 0.03 + (k / 21) * 0.13;
      return [Math.cos(a) * r, Math.sin(a) * r + (k / 21) * 0.08, 0];
    });
    const curl = placed(solid([rope(spiral, (t) => 0.016 + 0.018 * t, '#b6e36c', 40)]), x, SCENT_AT + i * 0.02, z);
    root.add(curl);
    return curl;
  });
  const tree = bake(root);
  tree.object.visible = false;
  return { object: tree.object, curls: curls.map(tree.bone), at: SCENT_AT };
}
