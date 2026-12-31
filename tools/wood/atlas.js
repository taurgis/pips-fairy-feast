/** @file The things that grow in the wood, painted on one sheet. `CELLS` says where each stands on it and how large it is in the wood. */

import { crown, flowerlet, INK, inked, leaf, mix, oval, pick, reseed, rnd, shade, sheet, stroke, trunk } from './brush.js';

const BARK = ['#38271f', '#5c4030', '#80593d', '#a87c52', '#cfa574'];
const GREY = ['#3a3433', '#5d5450', '#857a70', '#aba08f', '#d0c6b0'];
const BIRCH = ['#8c8f8c', '#b9bdb6', '#dcdfd6', '#f1f1e8', '#fffef6'];
const OAK = ['#1c4a3c', '#2b6b43', '#428b48', '#68ab4c', '#9ccb55', '#d6e677'];
const BEECH = ['#1d5545', '#2f7850', '#4b9b58', '#78bb5f', '#aad86d', '#e2f08f'];
const LIME = ['#2f5d34', '#4c8238', '#74a63d', '#a0c748', '#cbe05d', '#f3f491'];
const BLUE = ['#173f45', '#225c56', '#347a66', '#529a75', '#83bc86', '#bfdda2'];
const FIR = ['#143a3c', '#1d5349', '#2d6e55', '#478a5f', '#73aa6e', '#abcb87'];

const wobble = (list, by) => list.map(([x, y, r]) => [x + rnd(-by, by), y + rnd(-by, by), r * rnd(0.94, 1.06)]);

/** A tree with leaves. The cell is `w` by `h`, the foot at the middle below. */
function leafy({ row, bark = BARK, puffs, tall, wide, size = 8, lean = 0, branches = 2, blossom = null, more = null }) {
  return (c, w, h) => {
    const x = w / 2;
    const y = h - 24;
    trunk(c, x, y, tall * h, wide * w, bark, { lean: lean * w, branches });
    more?.(c, x, y, w, h);
    crown(c, wobble(puffs.map(([px, py, r]) => [px * w, py * h, r * w]), 3), row, { size, blossom });
  };
}

/** A fir: boughs that hang, one over the other. */
function fir(row, tiers) {
  return (c, w, h) => {
    const x = w / 2;
    const y = h - 18;
    trunk(c, x, y, h * 0.24, w * 0.05, BARK, { moss: false });
    for (let i = 0; i < tiers; i += 1) {
      const k = i / (tiers - 1);
      const wide = w * (0.46 - 0.37 * k);
      const foot = y - h * (0.13 + 0.57 * k);
      const high = h * (0.3 - 0.08 * k);
      const count = Math.round(wide * 1.5);
      for (let pass = 0; pass < 3; pass += 1) {
        for (let n = 0; n < count; n += 1) {
          const at = rnd(-1, 1);
          const up = rnd(0, 1 - Math.abs(at) * 0.92);
          const px = x + at * wide * (1 - up * 0.55);
          const py = foot - up * high + (1 - Math.abs(at)) * h * 0.022 + Math.abs(at) ** 2 * h * 0.03;
          const light = 0.36 - at * 0.3 + up * 0.22 + pass * 0.09 - 0.2 * (up < 0.12 ? 1 : 0) + rnd(-0.08, 0.08);
          const turn = Math.PI / 2 - at * 0.95 + rnd(-0.15, 0.15);
          leaf(c, px, py, rnd(7, 12) * (1 - k * 0.3), 3.1, turn, shade(row, light));
        }
      }
    }
    leaf(c, x, y - h * 0.915, 12, 3.4, Math.PI / 2, shade(row, 0.8));
  };
}

/** The oldest tree: hollow, with a little door and a lit window. Who lives there? */
function hollow(c, x, y, w, h) {
  const door = (dx, dy, rx, ry, colour) => {
    c.beginPath();
    c.moveTo(x + dx - rx, y + dy);
    c.lineTo(x + dx - rx, y + dy - ry);
    c.quadraticCurveTo(x + dx, y + dy - ry * 2.1, x + dx + rx, y + dy - ry);
    c.lineTo(x + dx + rx, y + dy);
    c.fillStyle = colour;
    c.fill();
  };
  door(-3, -4, w * 0.062, h * 0.085, '#3a2519');
  door(-3, -4, w * 0.046, h * 0.076, '#c9563f');
  stroke(c, [[x - 3, y - 6], [x - 3, y - h * 0.115]], 0.9, 0.9, '#8f3527');
  oval(c, x + w * 0.02, y - h * 0.05, 2.4, 2.4, '#ffd873');
  oval(c, x + w * 0.012, y - h * 0.205, 12, 13, '#3a2519');
  oval(c, x + w * 0.012, y - h * 0.205, 8.5, 9.5, '#ffd76a');
  stroke(c, [[x + w * 0.012, y - h * 0.23], [x + w * 0.012, y - h * 0.18]], 1.1, 1.1, '#3a2519');
  stroke(c, [[x + w * 0.012 - 9, y - h * 0.205], [x + w * 0.012 + 9, y - h * 0.205]], 1.1, 1.1, '#3a2519');
}

function bush(row, { berries = null, blooms = null } = {}) {
  return (c, w, h) => {
    const [x, y] = [w / 2, h - 12];
    crown(c, wobble([[x - w * 0.22, y - h * 0.24, w * 0.19], [x + w * 0.24, y - h * 0.22, w * 0.17], [x + w * 0.05, y - h * 0.4, w * 0.24], [x - w * 0.07, y - h * 0.2, w * 0.2]], 2), row, { size: 6.5 });
    for (let i = 0; i < (berries || blooms ? 15 : 0); i += 1) {
      const a = rnd(0, Math.PI * 2);
      const d = Math.sqrt(rnd());
      const [bx, by] = [x + Math.cos(a) * d * w * 0.34, y - h * 0.3 + Math.sin(a) * d * h * 0.24];
      if (blooms) flowerlet(c, bx, by, rnd(5, 7), pick(blooms), '#ffd24d');
      else {
        oval(c, bx, by, 4.2, 4.2, mix(berries, '#3a1020', 0.45));
        oval(c, bx - 0.6, by - 0.6, 3.4, 3.4, berries);
        oval(c, bx - 1.5, by - 1.5, 1.1, 1.1, '#fff4ea');
      }
    }
  };
}

function fern(c, w, h) {
  const [x, y] = [w / 2, h - 14];
  for (const [a, k] of [[-1.35, 0.3], [1.35, 0.25], [-0.95, 0.45], [0.95, 0.4], [-0.5, 0.62], [0.52, 0.55], [0.02, 0.75]]) {
    const long = h * 0.8 * (1 - Math.abs(a) * 0.12);
    for (let i = 0; i < 17; i += 1) {
      const t = i / 16;
      const bend = a * (0.35 + 0.8 * t);
      const px = x + Math.sin(bend) * long * t * (w / h) * 0.6;
      const py = y - Math.cos(bend * 0.92) * long * t;
      const r = (1 - t) * 15 + 2.5;
      for (const side of [-1, 1]) leaf(c, px + side * r * 0.6 * Math.cos(bend), py + side * r * 0.6 * Math.sin(bend), r * 0.72, 2.5, bend + (side > 0 ? 0.35 : Math.PI - 0.35), shade(FERN, k + (side < 0 ? 0.14 : -0.06) + rnd(-0.06, 0.06)));
    }
  }
}
const FERN = ['#1f5a3c', '#377d43', '#5ba04a', '#8cc257', '#c4de78'];

function grass(row, heads = null) {
  return (c, w, h) => {
    const [x, y] = [w / 2, h - 6];
    for (let i = 0; i < 26; i += 1) {
      const at = rnd(-1, 1);
      const tall = h * rnd(0.45, 0.88) * (1 - Math.abs(at) * 0.35);
      const px = x + at * w * 0.22;
      stroke(c, [[px, y], [px + at * w * 0.06, y - tall * 0.55], [px + at * w * 0.22 + rnd(-3, 3), y - tall]], 2.3, 0.5, shade(row, 0.2 + (i / 26) * 0.7));
      if (heads && i > 14) heads(c, px + at * w * 0.22, y - tall);
    }
  };
}

/** Flowers on stems, in a clump. */
function flowers(colours, r) {
  return (c, w, h) => {
    grass(['#2c6a3c', '#4a8e44', '#7ab554', '#a9d468'])(c, w * 1, h * 1);
    const heads = [];
    for (let i = 0; i < 9; i += 1) heads.push([w / 2 + ((i % 5) - 2) * w * 0.15 + rnd(-5, 5), h * (0.2 + 0.24 * (i > 4 ? 1 : 0)) + rnd(-7, 7)]);
    for (const [px, py] of heads) stroke(c, [[w / 2 + (px - w / 2) * 0.4, h - 8], [px, py]], 1.5, 1.1, '#3f8544');
    for (const [px, py] of heads) flowerlet(c, px, py, r * rnd(0.85, 1.1), pick(colours), '#ffcf4a');
  };
}

/** Foxgloves: tall, with bells. */
function bells(colour, dark) {
  return (c, w, h) => {
    const y = h - 12;
    for (let i = 0; i < 12; i += 1) leaf(c, w / 2 + rnd(-w * 0.26, w * 0.26), y - rnd(2, h * 0.15), 14, 5.5, -Math.PI / 2 + rnd(-0.9, 0.9), shade(FERN, rnd(0.2, 0.75)));
    for (const [px, tall, lean] of [[w * 0.32, 0.68, -7], [w * 0.68, 0.76, 8], [w * 0.5, 0.92, 1]]) {
      stroke(c, [[px, y], [px + lean * 0.4, y - h * tall * 0.5], [px + lean, y - h * tall]], 2.4, 1, '#4b8b45');
      for (let i = 0; i < 9; i += 1) {
        const k = 0.36 + 0.62 * (i / 8);
        const s = 1.15 - k * 0.65;
        const side = i % 2 ? 1 : -1;
        const [bx, by] = [px + lean * k + side * 7 * s, y - h * tall * k];
        oval(c, bx, by + 3, 7.5 * s, 10 * s, dark, side * -0.5);
        oval(c, bx - 1, by + 1, 6.6 * s, 8.6 * s, colour, side * -0.5);
        oval(c, bx - 2.4 * s, by - 1, 2 * s, 4 * s, mix(colour, '#ffffff', 0.55), side * -0.5);
      }
    }
  };
}

function toadstool(c, x, y, s, red = '#d8382f') {
  c.beginPath();
  c.moveTo(x - 7 * s, y - 26 * s);
  c.quadraticCurveTo(x - 6 * s, y - 8 * s, x - 10 * s, y);
  c.quadraticCurveTo(x, y + 5 * s, x + 10 * s, y);
  c.quadraticCurveTo(x + 6 * s, y - 8 * s, x + 7 * s, y - 26 * s);
  const stem = c.createLinearGradient(x - 9 * s, 0, x + 9 * s, 0);
  stem.addColorStop(0, '#fffaf0');
  stem.addColorStop(1, '#d9c3a4');
  c.fillStyle = stem;
  c.fill();
  oval(c, x, y - 25 * s, 20 * s, 5.4 * s, '#c9ac8b');
  c.beginPath();
  c.moveTo(x - 24 * s, y - 25 * s);
  c.quadraticCurveTo(x - 22 * s, y - 54 * s, x, y - 55 * s);
  c.quadraticCurveTo(x + 22 * s, y - 54 * s, x + 24 * s, y - 25 * s);
  c.quadraticCurveTo(x, y - 17 * s, x - 24 * s, y - 25 * s);
  const cap = c.createRadialGradient(x - 9 * s, y - 44 * s, 2, x, y - 30 * s, 28 * s);
  cap.addColorStop(0, mix(red, '#ffb08a', 0.6));
  cap.addColorStop(0.45, red);
  cap.addColorStop(1, mix(red, '#4a0f22', 0.5));
  c.fillStyle = cap;
  c.fill();
  for (const [dx, dy, r] of [[-12, -34, 3.4], [-2, -45, 4], [10, -37, 3.6], [2, -30, 2.6], [17, -28, 2.2], [-18, -27, 2]]) oval(c, x + dx * s, y + dy * s, r * s, r * 0.8 * s, '#fff6e8');
}

function rock(c, x, y, rx, ry) {
  c.beginPath();
  c.moveTo(x - rx, y);
  c.quadraticCurveTo(x - rx * 1.02, y - ry * 0.8, x - rx * 0.4, y - ry);
  c.quadraticCurveTo(x + rx * 0.5, y - ry * 1.12, x + rx * 0.86, y - ry * 0.5);
  c.quadraticCurveTo(x + rx * 1.1, y - ry * 0.1, x + rx * 0.9, y + 2);
  c.quadraticCurveTo(x, y + ry * 0.22, x - rx, y);
  const g = c.createLinearGradient(x - rx, y - ry, x + rx * 0.7, y);
  g.addColorStop(0, '#d5d8cd');
  g.addColorStop(0.5, '#9ba9a4');
  g.addColorStop(1, '#5f7377');
  c.fillStyle = g;
  c.fill();
  c.save();
  c.clip();
  for (let i = 0; i < 34; i += 1) oval(c, x + rnd(-rx, rx * 0.6), y - ry * rnd(0.72, 1.1), rnd(3, 7), rnd(2, 4), shade(['#477a3e', '#79ab4c', '#b1d264'], rnd()));
  c.restore();
}

function log(c, w, h) {
  const y = h - 12;
  const g = c.createLinearGradient(0, y - h * 0.5, 0, y);
  g.addColorStop(0, '#b98a5c');
  g.addColorStop(0.45, '#855c3f');
  g.addColorStop(1, '#412c22');
  c.fillStyle = g;
  c.beginPath();
  c.roundRect(w * 0.14, y - h * 0.46, w * 0.7, h * 0.46, h * 0.2);
  c.fill();
  for (let i = 0; i < 30; i += 1) {
    const [px, py] = [rnd(w * 0.2, w * 0.7), y - h * rnd(0.06, 0.42)];
    stroke(c, [[px, py], [px + rnd(10, 34), py + rnd(-1, 1)]], 1, 0.4, rnd() < 0.6 ? 'rgba(50,32,24,0.5)' : 'rgba(226,185,136,0.45)');
  }
  oval(c, w * 0.8, y - h * 0.23, h * 0.13, h * 0.23, '#6a4631');
  oval(c, w * 0.8, y - h * 0.23, h * 0.105, h * 0.19, '#e3bd87');
  oval(c, w * 0.8, y - h * 0.23, h * 0.06, h * 0.11, '#c49360');
  for (let i = 0; i < 60; i += 1) oval(c, rnd(w * 0.16, w * 0.62), y - h * rnd(0.36, 0.5), rnd(3, 7), rnd(2, 4), shade(['#477a3e', '#79ab4c', '#b1d264'], rnd()));
  toadstool(c, w * 0.34, y - h * 0.4, 0.6);
  toadstool(c, w * 0.45, y - h * 0.41, 0.42);
}

function reeds(c, w, h) {
  grass(['#2c6a4c', '#4a8e54', '#7ab55c', '#b5d873'])(c, w, h);
  for (const [px, k] of [[0.36, 0.7], [0.52, 0.86], [0.64, 0.62]]) {
    stroke(c, [[w * px, h - 8], [w * px + 2, h * (1 - k)]], 1.6, 1.1, '#5d9a50');
    stroke(c, [[w * px + 1.6, h * (1 - k) + 26], [w * px + 2, h * (1 - k) + 6]], 4.6, 4.2, '#7a4b2c');
    stroke(c, [[w * px + 0.4, h * (1 - k) + 24], [w * px + 0.8, h * (1 - k) + 8]], 1.4, 1.2, '#b07a4a');
  }
}

/** Soft light that hangs between the trees. */
function mist(c, w, h) {
  for (const [x, y, rx, k] of [[0.5, 0.55, 0.46, 0.5], [0.3, 0.6, 0.27, 0.34], [0.68, 0.5, 0.29, 0.34]]) {
    c.save();
    c.translate(w * x, h * y);
    c.scale(1, (h * 0.42) / (w * rx));
    const g = c.createRadialGradient(0, 0, 0, 0, 0, w * rx);
    g.addColorStop(0, `rgba(255,252,226,${k})`);
    g.addColorStop(0.5, `rgba(250,252,226,${k * 0.5})`);
    g.addColorStop(1, 'rgba(250,252,226,0)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, w * rx, 0, 7);
    c.fill();
    c.restore();
  }
}

const O = [[0.3, 0.36, 0.2], [0.7, 0.35, 0.2], [0.5, 0.24, 0.23], [0.24, 0.52, 0.19], [0.77, 0.51, 0.18], [0.41, 0.42, 0.22], [0.61, 0.45, 0.21], [0.49, 0.57, 0.17]];
const T = [[0.38, 0.32, 0.2], [0.62, 0.3, 0.2], [0.5, 0.17, 0.2], [0.3, 0.48, 0.19], [0.7, 0.47, 0.19], [0.5, 0.4, 0.23], [0.42, 0.6, 0.17], [0.6, 0.6, 0.16]];
const R = [[0.33, 0.33, 0.21], [0.67, 0.33, 0.21], [0.5, 0.22, 0.24], [0.32, 0.5, 0.2], [0.68, 0.5, 0.2], [0.5, 0.44, 0.26]];

/** Name, size of the cell in pixels, height in the wood in units, and the brush. */
const THINGS = [
  ['oak', 420, 440, 3.5, leafy({ row: OAK, puffs: O, tall: 0.42, wide: 0.055 })],
  ['old', 440, 480, 3.9, leafy({ row: OAK, puffs: O.map(([x, y, r]) => [x, y - 0.015, r * 0.97]), tall: 0.44, wide: 0.072, more: hollow })],
  ['beech', 340, 460, 3.8, leafy({ row: BEECH, bark: GREY, puffs: T, tall: 0.4, wide: 0.048 })],
  ['lime', 380, 440, 3.4, leafy({ row: LIME, puffs: R, tall: 0.42, wide: 0.046, lean: 0.02 })],
  ['blue', 360, 440, 3.6, leafy({ row: BLUE, puffs: T, tall: 0.4, wide: 0.05, lean: -0.03 })],
  ['birch', 280, 460, 3.7, leafy({ row: LIME, bark: BIRCH, puffs: T.map(([x, y, r]) => [0.5 + (x - 0.5) * 0.85, y * 0.95, r * 0.86]), tall: 0.52, wide: 0.036, size: 6.5, more: (c, x, y, w, h) => {
    for (let i = 0; i < 13; i += 1) {
      const [px, py] = [x + rnd(-6, 5), y - rnd(0.02, 0.44) * h];
      stroke(c, [[px, py], [px + rnd(4, 9), py + rnd(-1, 1)]], 1.7, 0.7, '#3e4446');
    }
  } })],
  ['apple', 360, 380, 2.6, leafy({ row: BEECH, puffs: R.map(([x, y, r]) => [x, y + 0.05, r]), tall: 0.4, wide: 0.05, blossom: ['#c9718f', '#f3a9bd', '#ffd3dc', '#fff3f2'] })],
  ['fir', 270, 440, 3.6, fir(FIR, 7)],
  ['fir2', 230, 330, 2.6, fir(['#1a4636', '#2a6440', '#42834a', '#66a357', '#98c46a', '#cfe08a'], 6)],
  ['bush', 190, 150, 1.0, bush(OAK)],
  ['bush2', 190, 150, 1.0, bush(BEECH, { berries: '#e0383a' })],
  ['roses', 190, 150, 1.0, bush(OAK, { blooms: ['#ff8ea3', '#ffc1cb', '#fff1ee'] })],
  ['fern', 230, 150, 0.9, fern],
  ['grass', 110, 90, 0.5, grass(['#2f7040', '#4f9848', '#83be55', '#bbdf70'])],
  ['daisy', 130, 110, 0.6, flowers(['#ffffff', '#fff4d8'], 8.5)],
  ['pinks', 130, 110, 0.6, flowers(['#ff8ea3', '#ffb0c4', '#f36f8e'], 8.5)],
  ['blues', 130, 110, 0.6, flowers(['#8f9df0', '#b7a3f3', '#6f86e0'], 8)],
  ['bells', 130, 210, 1.15, bells('#d58ae0', '#8f4aa3')],
  ['toads', 130, 110, 0.62, (c, w, h) => {
    toadstool(c, w * 0.7, h - 12, 0.86);
    toadstool(c, w * 0.36, h - 9, 1.28);
  }],
  ['rocks', 180, 110, 0.6, (c, w, h) => {
    rock(c, w * 0.68, h - 16, w * 0.2, h * 0.42);
    rock(c, w * 0.36, h - 13, w * 0.24, h * 0.58);
  }],
  ['log', 260, 130, 0.72, log],
  ['reeds', 140, 160, 0.9, reeds],
  ['mist', 500, 170, 1.6, mist],
];

export const SIZE = 2048;

/** Paints the sheet. @returns {{ canvas: HTMLCanvasElement, cells: Record<string, number[]> }} per name `[x, y, w, h, high]` */
export function atlas() {
  const c = sheet(SIZE, SIZE);
  const cells = {};
  let [x, y, row] = [0, 0, 0];
  THINGS.slice().sort((a, b) => b[2] - a[2]).forEach(([name, w, h, high, brush], i) => {
    if (x + w > SIZE) {
      x = 0;
      y += row;
      row = 0;
    }
    reseed(1000 + i * 77);
    const own = sheet(w, h);
    brush(own, w, h);
    const done = sheet(w, h);
    if (name === 'mist') done.drawImage(own.canvas, 0, 0);
    else inked(done, own, high > 2 ? 2.6 : 2.1, mix(INK, '#2b5a3c', 0.35));
    c.drawImage(done.canvas, x, y);
    cells[name] = [x, y, w, h, high];
    x += w;
    row = Math.max(row, h);
  });
  if (y + row > SIZE) throw new Error(`the sheet is full: ${y + row}`);
  return { canvas: c.canvas, cells };
}
