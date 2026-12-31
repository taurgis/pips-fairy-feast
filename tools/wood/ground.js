/** @file The ground of the wood, painted for one layout: grass in light and shade, the paths, the brook, and the shadows of all that stands on it. */

import { CatmullRomCurve3, Vector3 } from 'three';
import { bends, LAYOUTS } from '../../src/render/wood/layout.js';
import { FIELD, FLOOR } from '../../src/render/wood/field.js';
import { BROOK, fromPaths, off, planting } from '../../src/render/wood/planting.js';
import { clear, flowerlet, leaf, oval, pick, reseed, rnd, shade, sheet, stroke } from './brush.js';

const GRASS = [FLOOR, '#2f7a50', '#4b9850', '#74b553', '#a0cf5c', '#c6e272'];
const SAND = ['#a67a4f', '#c99c69', '#e3bd86', '#f0d6a5', '#fae9c6'];
const WATER = ['#2f7d96', '#4aa5b6', '#79cbd0', '#b5e8e2', '#f2fffb'];

/** Smooth noise, 0 to 1. */
function noise(x, y) {
  const at = (i, j) => {
    const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [x - i, y - j].map((k) => k * k * (3 - 2 * k));
  return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
}
const cloud = (x, y) => noise(x, y) * 0.55 + noise(x * 2.1 + 9, y * 2.1) * 0.3 + noise(x * 4.3, y * 4.3 + 5) * 0.15;
const smooth = (a, b, v) => {
  const k = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

/** A line through points, in steps, with its direction. */
function along(points, step = 0.05) {
  const curve = new CatmullRomCurve3(points.map(([x, z]) => new Vector3(x, 0, z)), false, 'centripetal');
  const count = Math.ceil(curve.getLength() / step);
  return Array.from({ length: count + 1 }, (_, i) => {
    const p = curve.getPointAt(i / count);
    const d = curve.getTangentAt(i / count);
    return [p.x, p.z, d.x, d.z];
  });
}

/** @param {'wide'|'tall'} name @param {Record<string, number[]>} doors @returns {HTMLCanvasElement} */
export function ground(name, doors) {
  const layout = LAYOUTS[name];
  const { x0, x1, z0, z1, pixels } = FIELD[name];
  const [w, h] = [(x1 - x0) * pixels, (z1 - z0) * pixels];
  const X = (x) => (x - x0) * pixels;
  const Z = (z) => (z - z0) * pixels;
  const u = pixels;
  const c = sheet(w, h);
  const water = BROOK[name];
  const plants = planting(layout, name);
  reseed(41);

  // How light it is: a clearing round the houses and the paths, dusk under the trees.
  const light = (x, z) => {
    let near = Math.min(...Object.values(layout.houses).map(([hx, hz]) => Math.hypot((x - hx) * 0.8, z - hz - 0.4)));
    near = Math.min(near, fromPaths(layout, x, z) + 0.7, off(water.line, x, z) + 1);
    const open = 1 - smooth(0.9, 4.4, near);
    const patch = cloud(x * 0.55, z * 0.8);
    const rim = Math.min(smooth(0, 2.4, Math.min(x - x0, x1 - x)), smooth(0, 2.6, z - z0));
    return (0.04 + open * 0.62 + (patch - 0.5) * 0.62 * (0.35 + open)) * rim;
  };
  const low = sheet(w / 8, h / 8);
  const picture = low.createImageData(low.canvas.width, low.canvas.height);
  for (let j = 0; j < low.canvas.height; j += 1) {
    for (let i = 0; i < low.canvas.width; i += 1) {
      const hex = shade(GRASS, light(x0 + ((i + 0.5) * 8) / u, z0 + ((j + 0.5) * 8) / u));
      picture.data.set([parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16), 255], (j * low.canvas.width + i) * 4);
    }
  }
  low.putImageData(picture, 0, 0);
  c.imageSmoothingQuality = 'high';
  c.drawImage(low.canvas, 0, 0, w, h);

  // Grass: short blades, lighter and darker than what is under them.
  const inside = (x, z) => x > x0 + 0.5 && x < x1 - 0.5 && z > z0 + 0.6;
  for (let i = 0; i < w * h * 0.011; i += 1) {
    const [x, z] = [rnd(x0, x1), rnd(z0, z1)];
    const k = light(x, z);
    if (!inside(x, z) || k < 0.05) continue;
    const up = rnd(0.06, 0.15) * u;
    leaf(c, X(x), Z(z), up * 0.5, u * 0.012, -Math.PI / 2 + rnd(-0.5, 0.5), clear(shade(GRASS, k + rnd(-0.16, 0.2)), 0.6));
  }
  // Clover, small flowers and fallen leaves.
  for (let i = 0; i < 900; i += 1) {
    const [x, z] = [rnd(x0, x1), rnd(z0, z1)];
    const k = light(x, z);
    if (!inside(x, z)) continue;
    if (k > 0.42 && i % 2) for (let n = 0; n < 4; n += 1) flowerlet(c, X(x + rnd(-0.2, 0.2)), Z(z + rnd(-0.13, 0.13)), u * rnd(0.022, 0.034), pick(['#ffffff', '#fff6c4', '#ffd6e4', '#e2d8ff']), '#ffc93c');
    else if (k > 0.1) for (const a of [0, 2.1, 4.2]) oval(c, X(x) + Math.cos(a) * u * 0.022, Z(z) + Math.sin(a) * u * 0.018, u * 0.02, u * 0.016, clear(shade(GRASS, k + 0.2), 0.8));
  }

  // The paths, as one: a worn edge, sand, a lighter middle, two faint tracks.
  const ways = layout.trails.map((one) => {
    const points = bends(layout, one).map((p) => [...p]);
    const end = one.ends[1];
    if (doors[end]) {
      const [x, z] = layout.points[end];
      const door = [layout.houses[end][0] + doors[end][0], layout.houses[end][1] + doors[end][1]];
      points.push([door[0] + (x - door[0]) * 0.2, (z + door[1]) / 2], door);
    }
    return { half: one.wide * 0.66, line: along(points) };
  });
  const paint = (into, grow, colour, wobble) => {
    into.fillStyle = colour;
    for (const { half, line } of ways) {
      for (const [x, z] of line) {
        into.beginPath();
        into.ellipse(X(x), Z(z), (half + grow + (cloud(x * 2.6, z * 2.6) - 0.5) * wobble) * u, (half * 0.86 + grow * 0.8 + (cloud(x * 2.6 + 7, z * 2.6) - 0.5) * wobble) * u, 0, 0, 7);
        into.fill();
      }
    }
  };
  const trod = sheet(w, h);
  c.filter = `blur(${u * 0.07}px)`;
  paint(c, 0.12, clear('#2d6a3c', 0.16), 0.2);
  c.filter = 'none';
  paint(trod, 0.02, SAND[0], 0.24);
  paint(trod, -0.02, SAND[1], 0.24);
  paint(trod, -0.055, SAND[2], 0.24);
  trod.globalCompositeOperation = 'source-atop';
  trod.filter = `blur(${u * 0.06}px)`;
  paint(trod, -0.16, SAND[3], 0.2);
  trod.filter = 'none';
  for (const { line, half } of ways) {
    line.forEach(([x, z, dx, dz], i) => {
      for (const s of [-1, 1]) if (i % 3) oval(trod, X(x - dz * s * half * 0.42), Z(z + dx * s * half * 0.42), u * 0.035, u * 0.022, clear(SAND[1], 0.35), Math.atan2(dz, dx));
      for (let n = 0; n < 2; n += 1) {
        const a = rnd(-1, 1) * half;
        const k = rnd();
        const r = rnd(0.008, 0.026) * u;
        const [px, pz] = [X(x - dz * a), Z(z + dx * a)];
        if (k < 0.5) oval(trod, px, pz, r * 1.4, r, clear(pick([SAND[1], SAND[4]]), 0.6));
        else if (k > 0.965) {
          oval(trod, px + 1.5, pz + 2, r * 2.2, r * 1.5, clear('#7c5a3c', 0.55));
          oval(trod, px, pz, r * 2.2, r * 1.5, pick(['#cfc7b4', '#b9b3a6', '#e4d8bf']));
          oval(trod, px - r * 0.5, pz - r * 0.5, r, r * 0.5, 'rgba(255,255,255,0.5)');
        }
      }
    });
  }
  c.drawImage(trod.canvas, 0, 0);
  // Grass that hangs over the edge.
  for (const { line, half } of ways) {
    for (const [x, z, dx, dz] of line) {
      for (const s of [-1, 1]) {
        if (rnd() < 0.42) continue;
        const a = s * (half * (Math.abs(dx) > 0.7 ? 0.86 : 1) + 0.045 + rnd(-0.03, 0.06));
        const [px, pz] = [x - dz * a, z + dx * a];
        if (fromPaths(layout, px, pz) < half * 0.82) continue;
        for (let n = 0; n < 3; n += 1) leaf(c, X(px) + rnd(-4, 4), Z(pz) - u * 0.03, u * rnd(0.05, 0.1), u * 0.014, -Math.PI / 2 + rnd(-0.6, 0.6), shade(GRASS, light(px, pz) + rnd(-0.18, 0.2)));
      }
    }
  }

  brook(c, water, { X, Z, u, h });
  bridge(c, layout, water, { X, Z, u });

  // Where a house stands the ground is worn, and its shade falls to the right and to the front.
  const dark = sheet(w, h);
  dark.fillStyle = '#123f49';
  for (const [id, [x, z]] of Object.entries(layout.houses)) {
    const [half, deep] = id === 'pigs' ? [1.85, 0.55] : [1.2, 0.8];
    dark.beginPath();
    dark.moveTo(X(x - half), Z(z + deep));
    for (const [dx, dz] of [[-half + 0.12, deep + 0.16], [half + 0.3, deep + 0.26], [half + 0.95, deep - 0.15], [half + 1, -deep], [half, -deep], [half, deep]]) dark.lineTo(X(x + dx), Z(z + dz));
    dark.fill();
  }
  c.save();
  c.filter = `blur(${u * 0.09}px)`;
  c.globalAlpha = 0.46;
  c.globalCompositeOperation = 'multiply';
  c.drawImage(dark.canvas, 0, 0);
  c.restore();

  // The shade of the trees: leafy, with spots of sun in it.
  const under = sheet(w, h);
  for (const { name: what, x, z, high } of plants) {
    if (what === 'mist') continue;
    const tree = high > 1.35;
    const r = tree ? high * 0.27 : high * 0.42;
    const [cx, cz] = [x + (tree ? high * 0.13 : 0.05), z + (tree ? high * 0.06 : 0.02)];
    under.fillStyle = '#1c5560';
    under.beginPath();
    under.ellipse(X(cx), Z(cz), r * u * 0.92, r * u * 0.52, 0, 0, 7);
    under.fill();
    if (!tree) continue;
    for (let i = 0; i < 26; i += 1) {
      const a = rnd(0, 7);
      oval(under, X(cx + Math.cos(a) * r), Z(cz + Math.sin(a) * r * 0.6), u * rnd(0.07, 0.2), u * rnd(0.05, 0.12), '#1c5560');
    }
    under.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 11; i += 1) {
      const a = rnd(0, 7);
      const d = Math.sqrt(rnd()) * 0.9;
      oval(under, X(cx + Math.cos(a) * r * d), Z(cz + Math.sin(a) * r * d * 0.6), u * rnd(0.04, 0.11), u * rnd(0.025, 0.06), 'rgba(0,0,0,0.85)');
    }
    under.globalCompositeOperation = 'source-over';
  }
  c.save();
  c.filter = `blur(${u * 0.035}px)`;
  c.globalCompositeOperation = 'multiply';
  c.globalAlpha = 0.52;
  c.drawImage(under.canvas, 0, 0);
  c.globalAlpha = 1;
  // Pools of sun in the clearing.
  c.globalCompositeOperation = 'soft-light';
  c.filter = `blur(${u * 0.22}px)`;
  for (let i = 0; i < 150; i += 1) {
    const [x, z] = [rnd(x0 + 2, x1 - 2), rnd(z0 + 2, z1)];
    if (light(x, z) > 0.42) oval(c, X(x), Z(z), u * rnd(0.2, 0.75), u * rnd(0.12, 0.36), 'rgba(255,240,150,0.55)', -0.35);
  }
  c.restore();

  // The edges run out into the floor of the wood, where the picture ends.
  for (const [a, b, from, to] of [[0, 0, 0, u * 1.6], [w, 0, w, w - u * 1.6]]) {
    const g = c.createLinearGradient(from, b, to, b);
    g.addColorStop(0, FLOOR);
    g.addColorStop(1, clear(FLOOR, 0));
    c.fillStyle = g;
    c.fillRect(Math.min(a, to), 0, u * 1.6, h);
  }
  const g = c.createLinearGradient(0, 0, 0, u * 1.8);
  g.addColorStop(0, FLOOR);
  g.addColorStop(1, clear(FLOOR, 0));
  c.fillStyle = g;
  c.fillRect(0, 0, w, u * 1.8);
  return c.canvas;
}

/** Clear water between banks, with stones and stripes of light along the stream. */
function brook(c, { line, half }, { X, Z, u }) {
  const run = along(line);
  const band = (grow, colour, blur = 0) => {
    c.filter = blur ? `blur(${u * blur}px)` : 'none';
    c.fillStyle = colour;
    c.beginPath();
    const side = (s) => run.map(([x, z, dx, dz]) => {
      const a = s * (half + grow + (cloud(x * 1.7 + s * 5, z * 1.7) - 0.5) * 0.26);
      return [X(x - dz * a), Z(z + dx * a * 0.82)];
    });
    for (const p of [...side(-1), ...side(1).reverse()]) c.lineTo(...p);
    c.fill();
    c.filter = 'none';
  };
  band(0.13, clear('#1f5a3c', 0.5), 0.05);
  band(0.08, '#6d5a3a');
  band(0.045, '#a58a58');
  band(0, WATER[0]);
  band(-0.06, WATER[1], 0.03);
  band(-0.16, WATER[2], 0.06);
  run.forEach(([x, z, dx, dz], i) => {
    const turn = Math.atan2(dz, dx);
    if (i % 2 === 0) {
      const a = rnd(-0.75, 0.75) * half;
      leaf(c, X(x - dz * a), Z(z + dx * a * 0.8), u * rnd(0.06, 0.24), u * rnd(0.006, 0.016), turn, clear(pick([WATER[3], WATER[4], WATER[4]]), rnd(0.4, 0.9)));
    }
    if (i % 9 === 0) {
      const s = rnd() < 0.5 ? -1 : 1;
      const a = s * (half + rnd(-0.06, 0.09));
      const r = u * rnd(0.04, 0.095);
      const [px, pz] = [X(x - dz * a), Z(z + dx * a * 0.82)];
      oval(c, px + r * 0.2, pz + r * 0.35, r * 1.15, r * 0.75, 'rgba(18,60,70,0.4)');
      oval(c, px, pz, r, r * 0.68, pick(['#9aa8a6', '#b7bdb2', '#8898a0']));
      oval(c, px - r * 0.25, pz - r * 0.2, r * 0.55, r * 0.3, '#dfe3d8');
    }
    if (i % 41 === 20) {
      const [px, pz] = [X(x), Z(z + rnd(-0.12, 0.12))];
      for (const [ox, oz, r] of [[0, 0, 0.1], [0.17, 0.05, 0.075]]) {
        oval(c, px + ox * u, pz + oz * u + 2, r * u, r * u * 0.62, 'rgba(18,70,80,0.35)');
        oval(c, px + ox * u, pz + oz * u, r * u, r * u * 0.6, '#5fae58');
        oval(c, px + ox * u - 2, pz + oz * u - 1, r * u * 0.7, r * u * 0.36, '#8fce68');
      }
      flowerlet(c, px + u * 0.02, pz - u * 0.03, u * 0.06, '#ffd9e6', '#ffcf4a');
    }
  });
}

/** The planks of the bridge, flat on the ground: Pip walks over it as over a path. */
function bridge(c, layout, { line, half }, { X, Z, u }) {
  const way = along(bends(layout, layout.trails[0]), 0.02);
  const mid = way.reduce((best, p) => (off(line, p[0], p[1]) < off(line, best[0], best[1]) ? p : best));
  const [x, z, dx, dz] = mid;
  c.save();
  c.translate(X(x), Z(z));
  c.rotate(Math.atan2(dz, dx) + Math.PI / 2);
  const long = (half + 0.2) * 2 * u;
  const wide = 0.98 * u;
  c.filter = `blur(${u * 0.05}px)`;
  c.fillStyle = 'rgba(14,52,62,0.55)';
  c.fillRect(-wide / 2 + u * 0.05, -long / 2 + u * 0.06, wide + u * 0.08, long);
  c.filter = 'none';
  const count = 8;
  for (let i = 0; i < count; i += 1) {
    const y = -long / 2 + (i * long) / count;
    const w = wide * rnd(0.96, 1.05);
    c.fillStyle = '#53341f';
    c.beginPath();
    c.roundRect(-w / 2, y, w, long / count - 1, 4);
    c.fill();
    const base = pick(['#b98652', '#a97645', '#c79660']);
    c.fillStyle = base;
    c.beginPath();
    c.roundRect(-w / 2 + 2, y + 1.5, w - 4, long / count - 3.6, 3);
    c.fill();
    stroke(c, [[-w / 2 + 6, y + 4], [w / 2 - 6, y + 4]], 1.1, 1.1, 'rgba(255,226,176,0.6)');
    for (let n = 0; n < 3; n += 1) {
      const px = rnd(-w * 0.4, w * 0.3);
      stroke(c, [[px, y + rnd(6, long / count - 7)], [px + rnd(8, 24), y + long / count / 2]], 0.8, 0.4, 'rgba(84,52,30,0.5)');
    }
    for (const s of [-1, 1]) oval(c, s * (w / 2 - 9), y + long / count / 2 - 2, 1.8, 1.8, '#5a3b26');
  }
  c.restore();
}
