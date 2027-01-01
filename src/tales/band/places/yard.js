/**
 * @file Before the robbers' house by night: dark logs, the window they tumble through with the room behind it,
 * the door, the roof for the cock, and far off a hill where the wolf sings to the moon.
 */

import { Group } from 'three';
import { createLand } from '../../../render/land/land.js';
import { ball, flat, placed, plank as block, rod, solid } from '../../../render/figures/shapes.js';
import { reseed } from '../../../render/scenery.js';
import { shingles } from '../../../render/wood/houses/roofs.js';
import { breakWindow } from './window.js';

/** The front of the house, its window, and where the cock stands on the ridge. */
export const HOUSE = Object.freeze({ x: 0, z: -1.5, wide: 5.2, high: 2.65 });
export const WINDOW = Object.freeze({ x: -0.3, low: 0.9, high: 2.3, wide: 2.2 });
export const RIDGE = Object.freeze([1.35, 3.5, -2.15]);
export const ROBBERS = Object.freeze([[-1.05, -2.55], [0, -2.65], [0.8, -2.5]]);
export const HILL = Object.freeze([5.4, 2.2, -9]);
const LOGS = ['#8a5c3b', '#7a5136'];

/** The logs of the front round the window and the door. */
function front() {
  const { wide, high, z } = HOUSE;
  const inked = [];
  const holes = [[WINDOW.x - WINDOW.wide / 2, WINDOW.x + WINDOW.wide / 2, WINDOW.low, WINDOW.high], [1.4, 2.3, 0, 1.85]];
  const R = 0.11;
  for (let i = 0; i * R * 2 < high; i += 1) {
    const y = R + i * R * 2;
    let from = -wide / 2;
    const cuts = holes.filter(([, , low, top]) => y > low - R * 0.7 && y < top + R * 0.7).sort((a, b) => a[0] - b[0]);
    for (const [a, b] of [...cuts, [wide / 2, wide / 2]]) {
      if (a - from > 0.08) inked.push(rod([(from + a) / 2, y, z], R, a - from, LOGS[i % 2], { axis: 'x', sides: 10 }));
      from = Math.max(from, b);
    }
    for (const s of [-1, 1]) inked.push(rod([s * (wide / 2 + 0.04), y, z], 0.1, 0.14, '#d9b07c', { axis: 'x', sides: 10 }));
  }
  const frame = '#4a3020';
  inked.push(
    block([WINDOW.x, WINDOW.low - 0.04, z + 0.12], [WINDOW.wide + 0.3, 0.13, 0.3], frame, 0.04),
    block([WINDOW.x, WINDOW.high + 0.05, z + 0.08], [WINDOW.wide + 0.24, 0.12, 0.2], frame, 0.04),
    ...[-1, 1].map((s) => block([WINDOW.x + s * (WINDOW.wide / 2 + 0.05), (WINDOW.low + WINDOW.high) / 2, z + 0.08], [0.11, WINDOW.high - WINDOW.low + 0.1, 0.18], frame, 0.03)),
    block([1.85, 0.92, z + 0.02], [0.86, 1.82, 0.08], '#5a3d2a', 0.08),
    block([1.85, 1.9, z + 0.08], [1.1, 0.13, 0.2], frame, 0.04),
    ball([1.57, 0.92, z + 0.1], 0.05, '#e8b84a'),
  );
  return solid(inked);
}

/** The room that is seen through the window: a warm wall, a floor and a table full of good things. */
function within() {
  const z = HOUSE.z - 1.6;
  const back = [
    block([0, 1.35, z], [5, 2.7, 0.1], '#a8673c', 0.01),
    block([0, 0.01, HOUSE.z - 0.8], [5, 0.04, 1.6], '#8a5a32', 0.005),
    ...[-1, 1].map((s) => block([s * 2.5, 1.35, HOUSE.z - 0.8], [0.1, 2.7, 1.6], '#915a36', 0.01)),
  ];
  const things = [flat([-1.1, 1.75, z + 0.07], [0.2, 0.25, 0.01], '#ffd66e'), flat([1.1, 1.6, z + 0.07], [0.26, 0.04, 0.02], '#5a3a24'), flat([1.1, 1.72, z + 0.09], [0.08, 0.09, 0.02], '#c9573f')];
  return solid([], [...back, ...things]);
}

/** What stands on the robbers' table. */
export function spread(top) {
  return [
    ball([-0.62, top + 0.14, 0], [0.24, 0.15, 0.17], '#b5652f'),
    ...[-1, 1].map((s) => rod([-0.62 + s * 0.27, top + 0.17, 0], 0.035, 0.12, '#f3e3c2', { axis: 'x', sides: 7 })),
    ball([-0.05, top + 0.09, 0.08], [0.22, 0.1, 0.13], '#d9a05a'),
    rod([0.45, top + 0.1, -0.05], 0.17, 0.18, '#f4c13d', { sides: 14 }),
    rod([0.85, top + 0.14, 0.06], 0.08, 0.28, '#8aa9b8', { top: 0.06 }),
    ...[[0.14, 0.05, -0.12], [0.22, 0.05, -0.02], [0.28, 0.05, -0.14]].map(([x, y, dz]) => ball([x, top + y, dz], 0.065, '#d8262f')),
  ];
}

function table() {
  const top = 0.78;
  const g = placed(solid([
    block([0, top - 0.04, 0], [2.3, 0.09, 0.7], '#a8703f', 0.03),
    ...[-1, 1].map((s) => block([s * 0.95, top / 2 - 0.03, 0], [0.12, top - 0.08, 0.4], '#8a5a32', 0.03)),
    ...spread(top),
  ]), WINDOW.x, 0, HOUSE.z - 0.75);
  return g;
}

function roof() {
  const g = new Group();
  const { wide, high, z } = HOUSE;
  const tones = ['#7d6a9c', '#8d79ad', '#6b5a8b', '#9a86b8'];
  g.add(placed(solid(shingles(wide + 0.7, high - 0.08, 1.9, tones, { rows: 6, across: 14, askew: 0.04, ridge: '#5d4e7c' })), 0, 0, z - 0.65));
  g.add(solid([
    block([-1.75, 3.35, z - 0.9], [0.42, 1, 0.42], '#8f8a8a', 0.05),
    block([-1.75, 3.87, z - 0.9], [0.54, 0.12, 0.54], '#6f6a6d', 0.03),
  ]));
  return g;
}

/** A round hill far off with a dark fir, for the wolf against the moon. */
function hill() {
  const [x, y, z] = HILL;
  return solid([], [
    // A dome with a flat foot, narrower at the top, and a lighter one before it.
    ball([x, 0, z], [2.9, y, 0.8], '#31486f', (v, u) => { if (u.y < 0) v.y = 0; else v.x *= 1 - u.y * 0.3; }, null, [32, 22]),
    ball([x - 2.2, 0, z + 0.3], [1.9, y * 0.55, 0.5], '#2a3f62', (v, u) => { if (u.y < 0) v.y = 0; }, null, [24, 16]),
    ball([x + 1.2, y - 0.2, z + 0.1], [0.22, 0.6, 0.1], '#1d2b4a', (v, u) => { v.x *= 1 - (u.y + 1) * 0.4; }),
    ball([x - 1.3, y - 0.35, z + 0.1], [0.18, 0.45, 0.1], '#1d2b4a', (v, u) => { v.x *= 1 - (u.y + 1) * 0.4; }),
    // The moon behind him.
    ball([x - 0.1, y + 0.85, z - 1.2], [1.05, 1.05, 0.1], '#fff1b8', null, null, [28, 20]),
  ]);
}

export function yard() {
  reseed(1187);
  const g = new Group();
  const land = createLand({
    far: 'deep',
    path: [[1.85, -1.3], [1.9, -0.2], [1.2, 1], [1.8, 2.6], [1.5, 4.4]],
    wide: 0.55,
    mown: [[0, -2.3, 3, 1.1]],
    trees: [[-5.4, -3.2, 1.2, 'fir'], [-4, -6, 1.1, 'fir2'], [1.2, -6.8, 1.05, 'fir'], [-6.8, -0.6, 1.05, 'oak'], [7.6, -3, 1.1, 'fir2']],
    bushes: [[-3.5, -1.3, 0.95], [3.5, -1.5, 0.85], [-5, 1.4, 0.75], [4.6, 0.8, 0.8]],
    more: [[-2.9, 0.2, 1, 'toads'], [3.1, 0.1, 1, 'log'], [-4.4, 3.6, 1, 'verge'], [4.4, 3.6, 1, 'verge'], [0, 4.8, 1, 'verge']],
    free: [[0, -2.3, 3.1, 1.5], [0, 0, 2.6, 1.2]],
    shade: [[0, -1.3, 6]],
  });
  g.add(land.group);
  const glass = breakWindow(WINDOW, HOUSE.z + 0.04);
  const moonHill = hill();
  g.add(within(), table(), front(), roof(), glass.object, moonHill);
  // The smoke from the chimney, which a loud noise sends back down.
  const smoke = new Group();
  const puffs = [0, 1, 2, 3].map((i) => {
    const p = solid([], [ball([0, 0, 0], [0.2, 0.15, 0.15], '#aeb4c4'), ball([0.14, 0.06, 0], [0.13, 0.11, 0.11], '#bfc5d4')]);
    smoke.add(p);
    return { object: p, at: i / 4 };
  });
  g.add(smoke);
  /** How much the house shakes, 0 to 1, and whether the hill and the moon show. */
  let shake = 0;
  let back = 0;
  return {
    group: g,
    land,
    window: glass,
    hill: moonHill,
    shake(k) {
      shake = k;
    },
    reset(light = 'night') {
      land.light(light);
      glass.reset();
      moonHill.visible = false;
      shake = 0;
      back = 0;
    },
    update(t, calm, dt) {
      land.update(t, calm);
      glass.update(dt);
      back += ((shake > 0.75 ? 1 : 0) - back) * Math.min(1, dt * 3);
      for (const p of puffs) {
        p.at = (p.at + dt * (calm ? 0.04 : 0.16) * (1 - back * 2)) % 1;
        if (p.at < 0) p.at += 1;
        p.object.position.set(-1.75 + Math.sin(p.at * 4 + 1) * 0.16 + p.at * 0.35, 4 + p.at * 1.5, HOUSE.z - 0.9);
        p.object.scale.setScalar(0.35 + Math.sin(p.at * Math.PI) * 0.75);
      }
      // The whole front shivers: a picture of the noise, also with the sound off.
      const j = calm ? 0 : shake * shake * 0.03;
      for (const part of g.children) {
        if (part === land.group || part === moonHill) continue;
        part.position.x += Math.sin(t * 47 + part.id) * j - (part.userData.shook ?? 0);
        part.userData.shook = Math.sin(t * 47 + part.id) * j;
      }
    },
  };
}
