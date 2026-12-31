/**
 * @file What grows in the wood and where, by the names of the painted things (`cells.js`). The ground is
 * painted from the same list, so that every tree has its shade. `tools/wood` reads it too.
 */

import { reseed, rnd } from '../scenery.js';

/**
 * @typedef {Object} Plant
 * @property {string} name of the painted thing
 * @property {number} x where its foot is
 * @property {number} z and how far to the front
 * @property {number} high in units
 * @property {number} [wide] how much wider than painted
 * @property {number} [haze] how far off it looks, 0 to 1
 * @property {boolean} [flip] mirrored
 * @property {boolean} [still] does not move in the wind
 */

const ROUND = ['oak', 'beech', 'lime', 'blue', 'birch', 'apple'];
const BLOOMS = ['daisy', 'pinks', 'blues', 'daisy', 'bells'];

/** Where the brook runs, `[x, z]`, and how wide it is on either side. */
export const BROOK = Object.freeze({
  wide: { half: 0.36, line: [[-27, 0.4], [-11, 2.3], [-8.4, 3.1], [-6.2, 3.55], [-4, 3.2], [-2.05, 3.25], [0, 3.6], [2, 4.4], [3.4, 5.4], [4.6, 7]] },
  tall: { half: 0.34, line: [[-9, 2], [-4.4, 2.9], [-2.4, 2.7], [-1, 3], [0.2, 3.02], [1.3, 2.75], [2.8, 2.35], [5, 2.6], [9, 2.2]] },
});

/** How far `(x, z)` is from a line of points. */
export function off(line, x, z) {
  let least = Infinity;
  for (let i = 1; i < line.length; i += 1) {
    const [ax, az] = line[i - 1];
    const [bx, bz] = line[i];
    const long = (bx - ax) ** 2 + (bz - az) ** 2 || 1;
    const k = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / long));
    least = Math.min(least, Math.hypot(x - ax - (bx - ax) * k, z - az - (bz - az) * k));
  }
  return least;
}

/** How far a point is from the nearest path. */
export function fromPaths(layout, x, z) {
  return Math.min(...layout.pieces.map(([a, b]) => off([layout.points[a], layout.points[b]], x, z)));
}

/** Whether something `high` here would stand in front of a house or its door, seen from the camera. */
function hides(layout, x, z, high, half) {
  const back = high / Math.sin(layout.pitch);
  return Object.values(layout.houses).some(([hx, hz]) => Math.abs(x - hx) < 1.45 + half && z >= hz - 0.2 && z - back < hz + 0.95);
}
const nearHouse = (layout, x, z) => Object.values(layout.houses).some(([hx, hz]) => Math.abs(x - hx) < 1.75 && Math.abs(z - hz) < 1.35);

/**
 * @param {import('./layout.js').Layout} layout
 * @param {'wide'|'tall'} name
 * @param {number} rich how much grows between the trees, 0 to 1
 * @returns {Plant[]}
 */
export function planting(layout, name, rich = 1) {
  reseed(83);
  const { line, half } = BROOK[name];
  const back = name === 'wide' ? -11 : -15.5;
  const hazeAt = (z) => Math.max(0, Math.min(0.8, (back + 3 - z) / 11));
  /** @type {Plant[]} */
  const all = [];
  const add = (what, x, z, high, more = {}) => all.push({ name: what, x, z, high, haze: hazeAt(z), flip: rnd() < 0.5, ...more });

  /** No tree grows so high that it covers a house behind it, its door or what stands beside it. */
  const under = (x, z, high) => Object.values(layout.houses).reduce((most, [hx, hz]) => (
    z > hz + 0.4 && Math.abs(x - hx) < 1.75 + high * 0.36 ? Math.min(most, Math.max(1.5, (z - hz - 0.95) * Math.sin(layout.pitch))) : most), high);

  layout.trees.forEach(([x, z, s, kind], i) => {
    if (kind > 2) add(i % 2 ? 'fir' : 'fir2', x, z, under(x, z, 3.3 * s));
    else add(s < 0.6 ? 'apple' : ROUND[(i * 2 + kind) % 5], x, z, under(x, z, 3.35 * s));
  });
  layout.oaks.forEach(([x, z, s], i) => add(i === 1 ? 'old' : 'oak', x, z, under(x, z, 4.6 * s), { flip: i === 2 }));
  // The wood goes on on all sides, as far as any screen shows.
  const reach = name === 'wide' ? 25 : 11;
  const end = name === 'wide' ? -22 : -28;
  for (let z = back - 1; z > end; z -= 1.7) {
    for (let x = -reach; x < reach; x += 2.1) {
      const what = rnd() < 0.34 ? 'fir' : ROUND[Math.floor(rnd(0, 4.99))];
      add(what, x + rnd(-0.6, 0.6), z + rnd(-0.5, 0.5), rnd(3.6, 5));
    }
    add('mist', rnd(-reach * 0.6, reach * 0.6), z + 0.7, 2.6, { wide: 1.7, haze: 0, still: true });
  }
  const side = name === 'wide' ? 9.6 : 6.2;
  for (let z = back; z < 3.4; z += 1.75) {
    for (let x = side; x < reach; x += 2) {
      for (const s of [-1, 1]) {
        const at = [s * (x + rnd(-0.5, 0.5)), z + rnd(-0.5, 0.5)];
        if (off(line, at[0], at[1]) > 0.9) add(rnd() < 0.3 ? 'fir' : ROUND[Math.floor(rnd(0, 4.99))], at[0], at[1], under(at[0], at[1], rnd(3.1, 4.4)));
      }
    }
  }

  /** Tries places in the box until `wanted` of them are free. */
  const strew = (wanted, tries, [x0, x1, z0, z1], [near, far], size, make) => {
    let made = 0;
    for (let i = 0; i < tries && made < wanted * rich; i += 1) {
      const [x, z] = [rnd(x0, x1), rnd(z0, z1)];
      const d = fromPaths(layout, x, z);
      const turning = Object.values(layout.spots).some(([sx, sz]) => Math.hypot(x - sx, z - sz) < 0.95);
      const lives = [layout.owl, layout.wolf].some(([ox, oz], n) => Math.abs(x - ox) < 0.75 + n * 0.45 && z > oz - 0.5 && z < oz + 1.1);
      if (d < near || d > far || turning || lives || nearHouse(layout, x, z) || off(line, x, z) < half + 0.3) continue;
      if (hides(layout, x, z, size, size * 0.5) || all.some((p) => p.high < 1.3 && Math.abs(p.x - x) < size * 0.55 && Math.abs(p.z - z) < 0.28)) continue;
      make(x, z, made);
      made += 1;
    }
  };
  const [w, top] = name === 'wide' ? [8.6, -11] : [4.8, -16];
  strew(26, 900, [-w, w, top, 3.4], [0.95, 9], 0.95, (x, z, n) => add(['bush', 'bush2', 'roses'][n % 3], x, z, rnd(0.7, 1.05)));
  strew(16, 900, [-w, w, top, 5], [0.7, 9], 0.7, (x, z) => add('fern', x, z, rnd(0.55, 0.8)));
  strew(8, 400, [-w, w, -9, 4.4], [0.7, 3], 1, (x, z) => add('bells', x, z, rnd(0.85, 1.1)));
  strew(9, 400, [-w, w, -10, 4.6], [0.65, 4], 0.6, (x, z) => add('toads', x, z, rnd(0.42, 0.62), { still: true }));
  strew(7, 300, [-w, w, -10, 4.6], [0.7, 9], 0.6, (x, z) => add('rocks', x, z, rnd(0.36, 0.56), { still: true }));
  strew(3, 300, [-w, w, -8, 4.2], [0.9, 3], 0.75, (x, z) => add('log', x, z, 0.66, { still: true }));
  strew(30, 900, [-w, w, -9, 5], [0.5, 2.2], 0.55, (x, z, n) => add(BLOOMS[n % 3], x, z, rnd(0.42, 0.58)));
  strew(44, 900, [-w, w, -10, 5], [0.42, 6], 0.45, (x, z) => add('grass', x, z, rnd(0.3, 0.46)));
  // Reeds along the water, not before the bridge.
  for (let i = 0; i < 16 * rich; i += 1) {
    const x = rnd(-w, w);
    const s = i % 2 ? 1 : -1;
    let z = 0;
    for (let k = -2; k < 7; k += 0.05) if (off(line, x, k) < off(line, x, z)) z = k;
    if (z > 5 || fromPaths(layout, x, z) < 1) continue;
    if ([layout.owl, layout.wolf].some(([ox, oz]) => Math.hypot(x - ox, z - oz) < 1)) continue;
    add('reeds', x, z + s * (half + 0.12), rnd(0.55, 0.85));
  }
  return all.sort((a, b) => a.z - b.z);
}
