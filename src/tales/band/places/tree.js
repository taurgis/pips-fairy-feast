/**
 * @file The tree they sleep under: a branch for the cat, a bare top twig for the cock, an owl to the left, the
 * moon to the right with its face, and far off behind a little light in a house.
 */

import { Group } from 'three';
import { createLand } from '../../../render/land/land.js';
import { owl as makeOwl } from '../../../render/figures/owl.js';
import { ball, flat, plank as block, rod, rope, solid } from '../../../render/figures/shapes.js';
import { reseed } from '../../../render/scenery.js';
import { glow } from '../things.js';

const TREE = Object.freeze({ x: -0.2, z: -1.3 });
/** Where the cat lies on her branch, and where the cock stands on his twig. */
export const BRANCH = Object.freeze([1.35, 1.38, -0.72]);
export const TWIG = Object.freeze([0, 3.05, -1.05]);
/** What the cock sees to the left, to the right and far behind. */
export const OWL = Object.freeze([-2.35, 2.25, -1.25]);
export const MOON = Object.freeze([3.4, 4.25, -6]);
/** Under the owl's bough, and before the far fir: nothing stands between it and the child. */
export const LIGHT = Object.freeze([-2.5, 0.4, -6.5]);
const BARK = '#7a5234';

function tree() {
  const g = new Group();
  const [tx, tz] = [TREE.x, TREE.z];
  const [bx, by, bz] = BRANCH;
  const bark = [
    rod([tx, 1.15, tz], 0.34, 2.35, BARK, { top: 0.21, sides: 14 }),
    ...[-1, 1].map((s) => rod([tx + s * 0.32, 0.12, tz + 0.06], 0.13, 0.5, BARK, { top: 0.08, rot: [0, 0, s * 1.05] })),
    // The cat's branch, flat on top where she lies.
    rope([[tx + 0.15, 0.95, tz], [0.75, 1.15, -0.95], [bx - 0.2, by - 0.13, bz], [bx + 0.55, by - 0.08, bz + 0.05]], (t) => 0.15 - 0.075 * t, BARK, 16),
    // The owl's.
    rope([[tx - 0.15, 1.6, tz], [-1.4, 2.05, -1.25], [OWL[0] - 0.4, OWL[1] - 0.06, OWL[2]]], (t) => 0.13 - 0.07 * t, BARK, 12),
    // Up into the top, where it grows thin.
    rope([[tx, 2.2, tz], [tx + 0.06, 2.55, -1.2], [tx - 0.02, 2.82, -1.12]], (t) => 0.16 - 0.11 * t, BARK, 12),
    ball([tx - 0.05, 1.2, tz + 0.3], [0.1, 0.15, 0.05], '#4f3320'),
  ];
  g.add(solid(bark));
  return g;
}

/** The thinnest bough, right at the top: it gives under a cock, and on it he can turn. */
function twig() {
  const [wx, wy, wz] = TWIG;
  const from = [TREE.x - 0.02, 2.8, -1.12];
  const g = new Group();
  g.position.set(from[0], from[1], from[2]);
  const at = (x, y, z) => [x - from[0], y - from[1], z - from[2]];
  g.add(solid([rope([at(...from), at(wx - 0.05, wy - 0.045, wz), at(wx + 0.38, wy - 0.035, wz), at(wx + 0.62, wy + 0.07, wz)], (t) => 0.055 - 0.04 * t, BARK, 18)]));
  g.add(solid([], [[0, 0.06, 0.6], [0.05, 0.01, -0.5], [-0.05, 0.08, 0.1]].map(([x, y, a]) => ball([wx + 0.64 + x - from[0], wy + 0.09 + y - from[1], wz - from[2]], [0.07, 0.035, 0.012], '#6fa366', null, [0, 0, a]))));
  return g;
}

/** The moon: a round face that opens its eyes when somebody looks at it. */
function moon() {
  const g = new Group();
  g.add(solid([], [
    ball([0, 0, 0], [0.62, 0.62, 0.12], '#fff1b8', null, null, [28, 20]),
    ...[[-0.3, 0.28, 0.11], [0.34, -0.18, 0.08], [0.02, 0.4, 0.06]].map(([x, y, r]) => flat([x, y, 0.11], [r, r, 0.01], '#f0dc94')),
    ...[-1, 1].map((s) => flat([s * 0.3, -0.06, 0.11], [0.1, 0.06, 0.012], '#f7b9a0')),
  ]));
  const arc = (x, y, dy) => rope([[x - 0.09, y, 0.13], [x, y + dy, 0.14], [x + 0.09, y, 0.13]], 0.018, '#7a6a3c', 8);
  const shut = solid([], [arc(-0.18, 0.08, -0.06), arc(0.18, 0.08, -0.06), arc(0, -0.18, -0.07)]);
  const open = solid([], [
    ...[-1, 1].flatMap((s) => [flat([s * 0.18, 0.09, 0.12], [0.06, 0.08, 0.012], '#4a3f2a'), flat([s * 0.18 + 0.02, 0.12, 0.135], [0.02, 0.02, 0.008], '#ffffff')]),
    rope([[-0.14, -0.15, 0.13], [0, -0.24, 0.14], [0.14, -0.15, 0.13]], 0.02, '#7a6a3c', 8),
  ]);
  g.add(shut, open);
  g.position.set(MOON[0], MOON[1], MOON[2]);
  open.visible = false;
  return {
    object: g,
    look(on) {
      open.visible = on;
      shut.visible = !on;
    },
  };
}

/** A house so far off that only its window tells. It is not there until somebody has seen its light. */
function far() {
  const g = new Group();
  g.add(solid([], [
    block([0, 0, 0], [0.9, 0.62, 0.05], '#243354', 0.02),
    ball([0, 0.3, 0], [0.62, 0.42, 0.03], '#1b2844', (v, u) => { if (u.y < 0) v.y = 0; else v.x *= 1 - u.y * 0.85; }),
  ]));
  const window_ = solid([], [
    block([0, -0.02, 0.05], [0.3, 0.26, 0.02], '#ffd66e', 0.01),
    block([0, -0.02, 0.07], [0.025, 0.26, 0.01], '#a8743a', 0.002),
    block([0, -0.02, 0.07], [0.3, 0.025, 0.01], '#a8743a', 0.002),
  ]);
  // A warm glow round it, and two thin rays that flash: so a small light is seen between the trees.
  const halo = glow([1, 0.72, 0.2], 0.6);
  halo.position.z = 0.1;
  const rays = [glow([1, 0.86, 0.45], 0.9), glow([1, 0.86, 0.45], 0.9)];
  rays[1].rotation.z = Math.PI / 2;
  for (const ray of rays) ray.position.z = 0.11;
  window_.add(halo, ...rays);
  g.add(window_);
  g.position.set(LIGHT[0], LIGHT[1], LIGHT[2]);
  g.scale.setScalar(0.85);
  return { object: g, window: window_, halo, rays };
}

export function treePlace() {
  reseed(887);
  const g = new Group();
  const land = createLand({
    far: 'hills',
    path: [[-9, 2.3], [-3, 1.7], [1, 2.1], [4, 1.6], [9, 2.2]],
    wide: 0.6,
    trees: [[-6.5, -2.6, 1.2, 'fir'], [-4.4, -4.6, 1.15, 'beech'], [5.4, -3.6, 1.2, 'fir2'], [7.4, -1.4, 1.1, 'oak'], [1.6, -7, 0.85, 'fir'], [-2.6, -7.4, 0.9, 'fir2'], [6.6, -7, 1, 'fir'], [-8, 0.2, 1, 'fir2']],
    bushes: [[-3.6, -1.5, 0.9], [3.4, -2, 0.85], [-6, 1.4, 0.7]],
    more: [
      // The crown of their tree, painted as the others are, high on its trunk.
      [TREE.x - 0.05, TREE.z - 0.5, 0.78, 'canopy', 1.5], [TREE.x - 1.05, TREE.z - 0.55, 0.46, 'canopy', 1.75], [TREE.x + 1.05, TREE.z - 0.55, 0.5, 'canopy', 1.6],
      // And a little in front of the trunk, so that its top is lost in leaves.
      [TREE.x, TREE.z + 0.36, 0.34, 'canopy', 1.9],
      [-2.4, 0.9, 1, 'toads'], [3.8, 0.2, 1, 'rocks'], [-4.4, 3.6, 1, 'verge'], [4.4, 3.6, 1, 'verge'], [0, 4.6, 1, 'verge'],
    ],
    free: [[TREE.x, -0.5, 2.4, 1.7]],
    shade: [[TREE.x, TREE.z + 0.4, 4.6]],
  });
  g.add(land.group);
  const owl = makeOwl();
  owl.object.position.set(OWL[0], OWL[1], OWL[2]);
  owl.object.rotation.y = 0.35;
  const sky = moon();
  const house = far();
  const top = twig();
  g.add(tree(), top, owl.object, sky.object, house.object);
  /** How much he weighs on the top bough, and how far it has given. */
  let weight = 0;
  let bent = 0;
  /** How far the evening has fallen, or -1; whether the little light twinkles, and how far it has come up. */
  let dusk = -1;
  let found = false;
  let seen = false;
  let lit = 0;
  /** The window comes first, small, then its glow, then the twinkle. */
  const step = (from) => Math.min(1, Math.max(0, (lit - from) / 0.35));
  function reveal() {
    house.object.visible = lit > 0;
    house.window.scale.setScalar(0.25 + 0.75 * step(0));
    house.halo.visible = lit > 0.3;
    for (const ray of house.rays) ray.visible = lit > 0.65;
  }
  return {
    group: g,
    land,
    owl,
    moon: sky,
    house,
    /** The cock lands on the top bough or leaves it; returns how far below `TWIG` his feet are now. @param {number} [k] */
    weigh(k) {
      if (k !== undefined) weight = k;
      return bent * 0.06;
    },
    /** Night falls over the dawn, bit by bit. */
    dusk() {
      dusk = 0;
    },
    /** The light far off begins to twinkle; the first time, it comes up out of the dark wood. */
    sparkle(on) {
      found = on;
      if (on) seen = true;
    },
    /** The light is there from the first picture: they have seen it already. */
    shine() {
      seen = true;
      lit = 1;
      reveal();
    },
    /** @param {'dawn'|'night'} light */
    reset(light = 'night') {
      land.light(light);
      dusk = -1;
      found = false;
      sky.look(false);
      seen = false;
      lit = 0;
      reveal();
      weight = 0;
      bent = 0;
    },
    update(t, calm, dt) {
      if (dusk >= 0 && dusk < 1) {
        dusk = Math.min(1, dusk + dt / 2.6);
        land.fade('dawn', 'night', dusk);
      }
      land.update(t, calm);
      owl.update(dt, calm);
      if (seen && lit < 1) {
        lit = Math.min(1, lit + dt / 1.2);
        reveal();
      }
      const beat = calm ? 0 : Math.sin(t * (found ? 11 : 2.2));
      house.halo.scale.setScalar((found ? 0.55 + beat * 0.08 : 0.4 + beat * 0.04) * step(0.3));
      // A twinkle: short and now and then, often when it is found.
      const flash = calm ? 0.5 : Math.max(0, Math.sin(t * (found ? 7 : 2.6))) ** 6;
      for (const ray of house.rays) ray.scale.set((found ? 0.55 : 0.3) + flash * 0.55, 0.035, 1);
      // A bough is a spring: it bends, comes back a little and settles.
      bent += (weight - bent) * Math.min(1, dt * 7);
      top.position.y = 2.8 - bent * 0.04 + (calm ? 0 : Math.sin(t * 1.7) * 0.008 * bent);
      top.rotation.z = -bent * 0.045;
    },
  };
}
