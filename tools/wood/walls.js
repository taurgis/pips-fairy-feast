/** @file The wall and the floor of a room in a tale, painted so that they go on for ever; see `indoors.js`. */

import { clear, leaf, mix, oval, pick, reseed, rnd, shade, sheet, stroke } from './brush.js';

export const WOOD = ['#5d3823', '#7f4f2f', '#a56c40', '#c58d58', '#dfb07a', '#f0cd9c'];
const PANEL = ['#4f8078', '#68998f', '#82b1a5', '#9cc6b8', '#bfddce'];
const PAPER = ['#e5c594', '#f0d6a8', '#f6e2bb', '#fbeccd', '#fff5e0'];
/** So many pixels to a metre of the tale. */
const METRE = 256;

/** A block with round corners. */
export function box(c, x, y, w, h, r, colour) {
  c.beginPath();
  c.moveTo(x + r, y);
  for (const [ax, ay, bx, by] of [[x + w, y, x + w, y + h], [x + w, y + h, x, y + h], [x, y + h, x, y], [x, y, x + w, y]]) c.arcTo(ax, ay, bx, by, r);
  c.fillStyle = colour;
  c.fill();
}

/** Lines of the grain in a board that runs upright, and now and then a knot. */
function grain(c, x, y, w, h, row, light, knots) {
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  for (let i = 0; i < w / 3.2; i += 1) {
    const px = x + rnd(0, w);
    const from = y + rnd(-0.2, 0.9) * h;
    const long = rnd(0.12, 0.5) * h;
    const bend = rnd(-3, 3);
    stroke(c, [[px, from], [px + bend, from + long * 0.5], [px, from + long]], rnd(0.5, 1.5), 0.3, clear(shade(row, light + (rnd() < 0.62 ? -0.24 : 0.2)), 0.38));
  }
  for (let i = 0; i < knots; i += 1) {
    const [px, py] = [x + w * rnd(0.25, 0.75), y + h * rnd(0.15, 0.85)];
    for (const [k, dark] of [[1, 0.1], [0.72, 0.24], [0.46, 0.05], [0.2, 0.3]]) oval(c, px, py, 8 * k, 17 * k, clear(shade(row, light - dark), 0.6));
  }
  c.restore();
}

/** Paper with stripes and roses above, panels of painted wood below; the bottom of the picture is the floor. */
export function wall() {
  const [w, h] = [4 * METRE, 6 * METRE];
  const c = sheet(w, h);
  const up = (metres) => h - metres * METRE;
  c.fillStyle = PAPER[2];
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 8; i += 1) {
    const x = (i * w) / 8;
    c.fillStyle = clear(i % 2 ? PAPER[3] : PAPER[1], 0.5);
    c.fillRect(x, 0, w / 8, h);
    c.fillStyle = clear('#e39a8c', 0.5);
    c.fillRect(x + 5, 0, 2, h);
    c.fillRect(x + w / 8 - 7, 0, 2, h);
  }
  // A rose on its stem, in the wide stripes, half a step lower in every other one.
  reseed(811);
  for (let i = 0; i < 8; i += 1) {
    for (let n = 0; n < 8; n += 1) {
      const x = ((i + 0.5) * w) / 8;
      const y = up(1.72 + n * 0.72 + (i % 2) * 0.36);
      const side = (i + n) % 2 ? 1 : -1;
      stroke(c, [[x - side * 5, y + 34], [x + side * 3, y + 14], [x, y - 8]], 1.8, 1.2, '#8fae78');
      for (const [dx, dy, turn, long] of [[-13, 20, 0.5, 11], [13, 11, -0.6, 11], [-10, 4, 0.4, 8]]) leaf(c, x + side * dx, y + dy, long, 7, side * turn, shade(['#86a873', '#a9c48c', '#c5d9a4'], rnd()));
      for (const [k, colour] of [[1, '#dd8f88'], [0.76, '#eaaaa0'], [0.5, '#f5c6ba'], [0.24, '#dd8f88']]) oval(c, x + (1 - k) * 2, y - 14 - (1 - k) * 2, 12 * k, 11 * k, colour, 0.4);
    }
  }
  // Old paper: hardly seen blots, that go round to the other side.
  for (let i = 0; i < 90; i += 1) {
    const [x, y, r] = [rnd(0, w), rnd(0, h), rnd(30, 120)];
    for (const dx of [-w, 0, w]) oval(c, x + dx, y, r, r * 0.8, clear(rnd() < 0.5 ? PAPER[0] : PAPER[4], 0.07));
  }
  const dim = c.createLinearGradient(0, 0, 0, up(1.2));
  for (const [k, alpha] of [[0, 0.32], [0.32, 0.12], [0.6, 0], [0.86, 0], [1, 0.3]]) dim.addColorStop(k, clear('#b9854f', alpha));
  c.fillStyle = dim;
  c.fillRect(0, 0, w, up(1.2));
  // Panels.
  const top = up(1.24);
  c.fillStyle = PANEL[2];
  c.fillRect(0, top, w, h - top);
  for (let i = 0; i < 4; i += 1) {
    const x = i * METRE;
    grain(c, x, top, METRE, h - top, PANEL, 0.5, 0);
    const [px, py, pw, ph] = [x + 34, top + 34, METRE - 68, METRE * 1.24 - 120];
    box(c, px - 6, py - 6, pw + 12, ph + 12, 9, PANEL[1]);
    box(c, px - 3, py + 2, pw + 9, ph + 5, 8, PANEL[4]);
    box(c, px, py, pw, ph, 7, PANEL[3]);
    box(c, px + 13, py + 13, pw - 26, ph - 26, 5, PANEL[4]);
    box(c, px + 16, py + 17, pw - 29, ph - 30, 5, PANEL[1]);
    box(c, px + 16, py + 17, pw - 33, ph - 34, 5, mix(PANEL[2], PANEL[3], 0.45));
    grain(c, px + 16, py + 17, pw - 33, ph - 34, PANEL, 0.62, 0);
    // The joint between two boards.
    c.fillStyle = clear(PANEL[0], 0.7);
    c.fillRect(x - 1.5, top, 3, h - top);
    c.fillStyle = clear(PANEL[4], 0.7);
    c.fillRect(x + 1.5, top, 2, h - top);
  }
  c.fillStyle = clear(PANEL[0], 0.7);
  c.fillRect(w - 1.5, top, 1.5, h - top);
  // The skirting board, and the shade in the corner of wall and floor.
  c.fillStyle = PANEL[3];
  c.fillRect(0, h - 48, w, 48);
  c.fillStyle = PANEL[4];
  c.fillRect(0, h - 50, w, 5);
  c.fillStyle = clear(PANEL[0], 0.45);
  c.fillRect(0, h - 45, w, 3);
  for (const [y, tall, alpha] of [[h - 90, 90, 0.4], [top, 46, -0.4]]) {
    const g = c.createLinearGradient(0, y, 0, y + tall);
    g.addColorStop(alpha > 0 ? 0 : 1, clear('#274a4c', 0));
    g.addColorStop(alpha > 0 ? 1 : 0, clear('#274a4c', Math.abs(alpha)));
    c.fillStyle = g;
    c.fillRect(0, y, w, tall);
  }
  return c.canvas;
}

/** Boards that run towards who looks, each with its own colour, grain and nails. */
export function boards() {
  const size = 4 * METRE;
  const c = sheet(size, size);
  const wide = size / 6;
  reseed(823);
  for (let i = 0; i < 6; i += 1) {
    const x = i * wide;
    const cut = size * (((i * 0.37) % 1) * 0.8 + 0.1);
    // Two boards after one another; the second goes on over the edge of the picture.
    for (const [from, long, light] of [[cut, size * 0.56, rnd(0.5, 0.66)], [cut + size * 0.56, size * 0.44, rnd(0.42, 0.6)]]) {
      for (const dy of [-size, 0]) {
        const y = from + dy;
        if (y > size || y + long < 0) continue;
        reseed(9000 + i * 17 + Math.round(long));
        const g = c.createLinearGradient(x, 0, x + wide, 0);
        g.addColorStop(0, shade(WOOD, light + 0.07));
        g.addColorStop(0.5, shade(WOOD, light));
        g.addColorStop(1, shade(WOOD, light - 0.05));
        c.fillStyle = g;
        c.fillRect(x, y, wide, long);
        grain(c, x, y, wide, long, WOOD, light, 1);
        c.fillStyle = clear(WOOD[0], 0.6);
        c.fillRect(x, y - 1.5, wide, 3);
        c.fillStyle = clear(WOOD[5], 0.5);
        c.fillRect(x, y + 1.5, wide, 2);
        for (const px of [0.2, 0.8]) for (const py of [y + 16, y + long - 16]) {
          oval(c, x + wide * px + 0.8, py + 1, 4, 4, clear(WOOD[5], 0.6));
          oval(c, x + wide * px, py, 3.4, 3.4, WOOD[0]);
        }
      }
    }
    c.fillStyle = clear(WOOD[0], 0.75);
    c.fillRect(x - 2, 0, 4, size);
    c.fillStyle = clear(WOOD[5], 0.55);
    c.fillRect(x + 2, 0, 2.5, size);
  }
  c.fillStyle = clear(WOOD[0], 0.75);
  c.fillRect(size - 2, 0, 2, size);
  return c.canvas;
}

const BRICK = ['#7d3a2c', '#a24c39', '#bf6249', '#d47c5e', '#e79c7c'];
const LIME = ['#dcbf90', '#ecd4a6', '#f6e4be', '#fbeed0', '#fff8e6'];

/** A wall of stone with lime on it: bricks along the floor and where the lime came off, and apples in a row. */
export function lime() {
  const size = 4 * METRE;
  const c = sheet(size, size);
  c.fillStyle = '#e2c6a4';
  c.fillRect(0, 0, size, size);
  reseed(841);
  const [bw, bh] = [size / 12, size / 28];
  for (let j = 0; j < 28; j += 1) {
    for (let i = 0; i < 12; i += 1) {
      const x = i * bw + (j % 2) * bw * 0.5;
      const k = rnd(0.3, 0.72);
      const nick = rnd(2, 6);
      for (const dx of [-size, 0]) {
        box(c, x + dx + 4, j * bh + 4, bw - 7, bh - 6, nick, shade(BRICK, k - 0.2));
        box(c, x + dx + 4, j * bh + 4, bw - 9, bh - 9, nick, shade(BRICK, k + 0.18));
        box(c, x + dx + 6, j * bh + 6, bw - 11, bh - 11, nick, shade(BRICK, k));
      }
    }
  }
  // The lime lies over it, with a worn edge and a few holes.
  const coat = sheet(size, size);
  const low = (x) => size - METRE * (0.66 + 0.05 * Math.sin((x / size) * Math.PI * 6) + 0.035 * Math.sin((x / size) * Math.PI * 14 + 1));
  // A little past both sides: an edge at the side of the picture would let the bricks show through at
  // every seam.
  coat.beginPath();
  coat.moveTo(-12, 0);
  coat.lineTo(size + 12, 0);
  for (let x = size + 12; x >= -12; x -= 6) coat.lineTo(x, low(x) + rnd(-3, 3));
  coat.closePath();
  coat.fillStyle = LIME[2];
  coat.fill();
  coat.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 170; i += 1) {
    const [x, y, r] = [rnd(0, size), rnd(0, size), rnd(24, 110)];
    for (const dx of [-size, 0, size]) oval(coat, x + dx, y, r, r * rnd(0.4, 0.8), clear(pick([LIME[1], LIME[3], LIME[4]]), 0.12), rnd(-0.6, 0.6));
  }
  for (let i = 0; i < 8; i += 1) {
    const [x, y] = [((i + 0.5) * size) / 8, size - METRE * 3.2];
    for (const [dx, r, colour] of i % 2 ? [[0, 17, '#a9bd7a'], [3, 13, '#bfd090']] : [[0, 17, '#d9806c'], [3, 13, '#e39a83']]) oval(coat, x - +dx, y - +dx, +r, +r * 0.94, String(colour));
    stroke(coat, [[x, y - 13], [x + 3, y - 25]], 2, 1.6, '#9a7450');
    leaf(coat, x + 11, y - 22, 10, 6, -0.4, '#8fae78');
    oval(coat, x + size / 16, y + 3, 4, 4, '#c9a46a');
  }
  coat.globalCompositeOperation = 'destination-out';
  for (const [x, y, r] of [[0.2, 0.52, 46], [0.27, 0.545, 34], [0.71, 0.42, 38], [0.655, 0.44, 26], [0.94, 0.66, 30]]) {
    for (let i = 0; i < 14; i += 1) oval(coat, x * size + rnd(-0.5, 0.5) * r, y * size + rnd(-0.3, 0.3) * r, r * rnd(0.5, 0.8), r * rnd(0.3, 0.5), '#000');
  }
  // The shade of its edge on the bricks.
  const cast = sheet(size, size);
  cast.drawImage(coat.canvas, 0, 0);
  cast.globalCompositeOperation = 'source-in';
  cast.fillStyle = '#5d2c22';
  cast.fillRect(0, 0, size, size);
  c.globalAlpha = 0.45;
  c.drawImage(cast.canvas, 2, 7);
  c.globalAlpha = 1;
  c.drawImage(coat.canvas, 0, 0);
  const corner = c.createLinearGradient(0, size - 80, 0, size);
  corner.addColorStop(0, 'rgba(70,34,26,0)');
  corner.addColorStop(1, 'rgba(70,34,26,0.4)');
  c.fillStyle = corner;
  c.fillRect(0, size - 80, size, 80);
  return c.canvas;
}
