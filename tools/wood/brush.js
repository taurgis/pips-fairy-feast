/**
 * @file The brush for the pictures of the wood: leaves, bark, an ink line round what is painted. Runs in a
 * browser, only when `npm run paint` makes the pictures. The light comes from the upper left.
 */

let seed = 7;
export const reseed = (value) => {
  seed = value;
};
export function rnd(a = 0, b = 1) {
  seed = (seed * 16807) % 2147483647;
  return a + (b - a) * (seed / 2147483647);
}
export const pick = (list) => list[Math.floor(rnd(0, list.length - 0.0001))];

/** Where the light comes from, on the picture. */
export const LIGHT = [-0.55, -0.83];
export const INK = '#1d3f45';

/** @param {number} w @param {number} h */
export function sheet(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(w);
  canvas.height = Math.ceil(h);
  return /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
}

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export function mix(a, b, k) {
  const [p, q] = [channels(a), channels(b)];
  return `#${p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join('')}`;
}
export function clear(hex, alpha) {
  const [r, g, b] = channels(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}
/** The colour at `k`, from 0 to 1, of a row from dark to light. */
export function shade(row, k) {
  const at = Math.max(0, Math.min(0.9999, k)) * (row.length - 1);
  const i = Math.floor(at);
  return mix(row[i], row[i + 1], at - i);
}

/** One leaf: a pointed oval. */
export function leaf(c, x, y, long, wide, turn, colour) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.beginPath();
  c.moveTo(-long, 0);
  c.quadraticCurveTo(0, -wide * 1.5, long, 0);
  c.quadraticCurveTo(0, wide * 1.5, -long, 0);
  c.fillStyle = colour;
  c.fill();
  c.restore();
}

export function oval(c, x, y, rx, ry, colour, turn = 0) {
  c.beginPath();
  c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), turn, 0, Math.PI * 2);
  c.fillStyle = colour;
  c.fill();
}

/** A stroke that is thick in the middle or at its start. */
export function stroke(c, points, from, to, colour) {
  c.fillStyle = colour;
  for (let i = 0; i < points.length - 1; i += 1) {
    const [ax, ay] = points[i];
    const [bx, by] = points[i + 1];
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 1.5));
    for (let s = 0; s < steps; s += 1) {
      const k = (i + s / steps) / (points.length - 1);
      const r = from + (to - from) * k;
      c.beginPath();
      c.arc(ax + ((bx - ax) * s) / steps, ay + ((by - ay) * s) / steps, Math.max(0.3, r), 0, Math.PI * 2);
      c.fill();
    }
  }
}

/** Puts an ink line of `thick` pixels round everything on `from`, and draws both on `to`. */
export function inked(to, from, thick = 3, colour = INK) {
  const { width, height } = from.canvas;
  const line = sheet(width, height);
  for (let i = 0; i < 20; i += 1) {
    const a = (i / 20) * Math.PI * 2;
    line.drawImage(from.canvas, Math.cos(a) * thick, Math.sin(a) * thick);
  }
  line.globalCompositeOperation = 'source-in';
  line.fillStyle = colour;
  line.fillRect(0, 0, width, height);
  to.drawImage(line.canvas, 0, 0);
  to.drawImage(from.canvas, 0, 0);
}

/**
 * A crown of leaves: puffs from the back to the front, each with its own light and a dark foot, so that the
 * round shapes read. `row` from dark to light.
 * @param {CanvasRenderingContext2D} c @param {number[][]} puffs `[x, y, r]`, the farthest first
 */
export function crown(c, puffs, row, { size = 9, dense = 1, squash = 0.88, blossom = null } = {}) {
  const top = Math.min(...puffs.map(([, y, r]) => y - r));
  const foot = Math.max(...puffs.map(([, y, r]) => y + r));
  const left = Math.min(...puffs.map(([x, , r]) => x - r));
  const right = Math.max(...puffs.map(([x, , r]) => x + r));
  for (const [x, y, r] of puffs) {
    // The body, and a leafy edge.
    const depth = 0.12 + 0.2 * (1 - (y - top) / (foot - top));
    oval(c, x, y, r * 0.95, r * 0.95 * squash, shade(row, depth));
    const round = Math.round((r / size) * 9);
    for (let i = 0; i < round; i += 1) {
      const a = (i / round) * Math.PI * 2 + rnd(-0.1, 0.1);
      const lit = -(Math.cos(a) * -LIGHT[0] + Math.sin(a) * -LIGHT[1]);
      leaf(c, x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95 * squash, size * rnd(0.8, 1.25), size * 0.55, a + rnd(-0.7, 0.7), shade(row, 0.22 + 0.2 * lit + rnd(-0.05, 0.05)));
    }
    const count = Math.round(((r * r) / (size * size)) * 7 * dense);
    const dabs = [];
    for (let i = 0; i < count; i += 1) {
      const a = rnd(0, Math.PI * 2);
      const d = Math.sqrt(rnd()) * 0.96;
      const [dx, dy] = [Math.cos(a) * d, Math.sin(a) * d];
      const own = dx * LIGHT[0] + dy * LIGHT[1];
      const [gx, gy] = [(x + dx * r - (left + right) / 2) / ((right - left) / 2), (y + dy * r - (top + foot) / 2) / ((foot - top) / 2)];
      const whole = gx * LIGHT[0] + gy * LIGHT[1];
      dabs.push([dx, dy, 0.44 + own * 0.36 + whole * 0.2]);
    }
    dabs.sort((p, q) => p[2] - q[2]);
    for (const [dx, dy, k] of dabs) {
      // Leaves hang outward from the middle of their puff.
      const turn = Math.atan2(dy + 0.35, dx) + rnd(-0.6, 0.6);
      leaf(c, x + dx * r, y + dy * r * squash, size * rnd(0.75, 1.2), size * rnd(0.42, 0.6), turn, shade(row, k + rnd(-0.07, 0.07)));
    }
    if (blossom) {
      for (let i = 0; i < count * 0.22; i += 1) {
        const a = rnd(0, Math.PI * 2);
        const d = Math.sqrt(rnd()) * 0.92;
        const k = Math.cos(a) * d * LIGHT[0] + Math.sin(a) * d * LIGHT[1];
        flowerlet(c, x + Math.cos(a) * d * r, y + Math.sin(a) * d * r * squash, size * 0.5, shade(blossom, 0.5 + k * 0.6), '#ffe08a');
      }
    }
  }
}

/** A small flower of five round leaves. */
export function flowerlet(c, x, y, r, colour, heart) {
  const from = rnd(0, 1);
  for (let i = 0; i < 5; i += 1) {
    const a = ((i + from) / 5) * Math.PI * 2;
    oval(c, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.52, r * 0.52, colour);
  }
  if (heart) oval(c, x, y, r * 0.36, r * 0.36, heart);
}

/** A trunk from its foot at `(x, y)` up, with roots, bark and moss. */
export function trunk(c, x, y, tall, wide, row, { lean = 0, branches = 0, moss = true } = {}) {
  const edge = (side) => {
    const out = [];
    for (let i = 0; i <= 10; i += 1) {
      const k = i / 10;
      const flare = 1 + 1.25 * (1 - k) ** 5;
      const w = wide * (1 - 0.38 * k) * flare * (1 + Math.sin(k * 9 + side) * 0.04);
      out.push([x + lean * k * k + side * w, y - tall * k]);
    }
    return out;
  };
  const [l, r] = [edge(-1), edge(1)];
  c.beginPath();
  c.moveTo(...l[0]);
  for (const p of l) c.lineTo(...p);
  for (const p of r.reverse()) c.lineTo(...p);
  // Roots that grip the ground.
  c.quadraticCurveTo(x + wide * 1.3, y + wide * 0.75, x + wide * 0.45, y + wide * 0.25);
  c.quadraticCurveTo(x, y + wide * 0.8, x - wide * 0.55, y + wide * 0.28);
  c.quadraticCurveTo(x - wide * 1.5, y + wide * 0.7, ...l[0]);
  const light = c.createLinearGradient(x - wide * 1.2, 0, x + wide * 1.2, 0);
  light.addColorStop(0, shade(row, 0.85));
  light.addColorStop(0.35, shade(row, 0.62));
  light.addColorStop(0.75, shade(row, 0.3));
  light.addColorStop(1, shade(row, 0.12));
  c.fillStyle = light;
  c.fill();
  c.save();
  c.clip();
  for (let i = 0; i < tall / 3; i += 1) {
    const k = rnd();
    const at = rnd(-1, 1);
    const [px, py] = [x + lean * k * k + at * wide * (1.15 - 0.3 * k), y - tall * k];
    const long = rnd(0.06, 0.2) * tall;
    const dark = rnd() < 0.6;
    stroke(c, [[px, py], [px + rnd(-2, 2), py - long * 0.5], [px + rnd(-1, 1), py - long]], rnd(0.6, 1.5), 0.3, clear(shade(row, dark ? 0.02 : 0.98), dark ? 0.55 : 0.4));
  }
  // The shade under the crown.
  const under = c.createLinearGradient(0, y - tall, 0, y - tall * 0.45);
  under.addColorStop(0, clear(row[0], 0.75));
  under.addColorStop(1, clear(row[0], 0));
  c.fillStyle = under;
  c.fillRect(x - wide * 4, y - tall, wide * 8, tall);
  if (moss) {
    for (let i = 0; i < 26; i += 1) oval(c, x - wide * rnd(0.3, 1.9), y - rnd(-0.02, 0.2) * tall * (rnd() < 0.3 ? 1.6 : 1), rnd(1.5, 4), rnd(1.2, 2.6), shade(['#4b7a3d', '#8fb955'], rnd()));
  }
  c.restore();
  for (let i = 0; i < branches; i += 1) {
    const side = i % 2 ? 1 : -1;
    const k = 0.72 + 0.09 * i;
    const [bx, by] = [x + lean * k * k, y - tall * k];
    stroke(c, [[bx, by], [bx + side * wide * 1.6, by - tall * 0.12], [bx + side * wide * 3, by - tall * 0.3]], wide * 0.42, wide * 0.18, shade(row, side < 0 ? 0.55 : 0.25));
  }
}
