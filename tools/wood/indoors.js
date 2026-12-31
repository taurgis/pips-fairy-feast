/** @file What hangs on the wall or lies on the floor of a room in a tale, painted on one sheet. */

import { flowerlet, INK, inked, leaf, mix, oval, pick, reseed, rnd, shade, sheet, stroke } from './brush.js';
import { box, WOOD } from './walls.js';

/** A frame of gilded wood, and inside it what `inside` paints. */
function frame(round, inside) {
  return (c, w, h) => {
    const shape = (k, colour) => {
      const [a, b] = [w / 2 - k, h / 2 - k];
      if (round) oval(c, w / 2, h / 2, a, b, colour);
      else box(c, k, k, a * 2, b * 2, 9, colour);
    };
    shape(8, '#a86a2c');
    shape(11, '#f0c469');
    shape(17, '#d69c42');
    shape(23, '#f7dc92');
    shape(27, '#a86a2c');
    c.save();
    c.beginPath();
    if (round) c.ellipse(w / 2, h / 2, w / 2 - 30, h / 2 - 30, 0, 0, 7);
    else c.rect(30, 30, w - 60, h - 60);
    c.clip();
    inside(c, w, h);
    c.restore();
    if (round) for (const [dx, k] of [[-13, 0.8], [13, 0.8], [0, 1]]) oval(c, w / 2 + dx, 13, 9 * k, 8 * k, '#f7dc92');
  };
}

/** A small girl with a red hood, as she was some years ago. */
function child(c, w, h) {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#cfe8e4');
  g.addColorStop(1, '#a9d1c4');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  const [x, y] = [w / 2, h * 0.5];
  oval(c, x, h * 0.98, w * 0.3, h * 0.24, '#c9242e');
  oval(c, x, y - 3, w * 0.265, h * 0.24, '#a91f2b');
  oval(c, x - 2, y - 6, w * 0.25, h * 0.225, '#dc3a3d');
  oval(c, x, y + 4, w * 0.19, h * 0.17, '#7a4a30');
  oval(c, x, y + 9, w * 0.17, h * 0.145, '#ffdcc0');
  oval(c, x, y - 12, w * 0.16, h * 0.06, '#7a4a30');
  for (const s of [-1, 1]) {
    oval(c, x + s * w * 0.065, y + 8, 3.6, 4.6, '#3b2a24');
    oval(c, x + s * w * 0.105, y + 19, 6, 4, 'rgba(240,120,110,0.55)');
  }
  c.strokeStyle = '#a5483c';
  c.lineWidth = 2.4;
  c.lineCap = 'round';
  c.beginPath();
  c.arc(x, y + 16, 7, 0.4, Math.PI - 0.4);
  c.stroke();
  for (const s of [-1, 1]) oval(c, x + s * 9, y + h * 0.17, 9, 6, '#ffe07a', s * 0.4);
}

/** The mill on the hill. */
function mill(c, w, h) {
  const g = c.createLinearGradient(0, 0, 0, h);
  for (const [k, colour] of [[0, '#8fcbe6'], [0.6, '#dff0dd'], [1, '#f5e9b4']]) g.addColorStop(k, colour);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  oval(c, w * 0.75, h * 0.3, 17, 7, '#ffffff');
  oval(c, w * 0.82, h * 0.27, 12, 7, '#ffffff');
  oval(c, w * 0.2, h * 1.04, w * 0.5, h * 0.42, '#8dbf6a');
  oval(c, w * 0.75, h * 1.12, w * 0.5, h * 0.44, '#6fae5c');
  c.beginPath();
  for (const [px, py] of [[0.33, 0.68], [0.36, 0.38], [0.46, 0.38], [0.5, 0.68]]) c.lineTo(px * w, py * h);
  c.fillStyle = '#fff3df';
  c.fill();
  oval(c, w * 0.41, h * 0.37, w * 0.065, h * 0.08, '#c4554a');
  for (let i = 0; i < 4; i += 1) {
    const a = 0.5 + (i * Math.PI) / 2;
    stroke(c, [[w * 0.41, h * 0.4], [w * 0.41 + Math.cos(a) * 34, h * 0.4 + Math.sin(a) * 34]], 1.6, 3.2, '#8a5a38');
  }
  for (let i = 0; i < 12; i += 1) flowerlet(c, rnd(0.15, 0.85) * w, rnd(0.76, 0.88) * h, 3.4, pick(['#fff', '#ffd3dd', '#ffe58a']), null);
}

/** A small house on the wall that tells the time, with cones that hang on their chains. */
function clock(c, w, h) {
  const x = w / 2;
  for (const [dx, long] of [[-15, 0.84], [15, 0.93]]) {
    stroke(c, [[x + dx, h * 0.55], [x + dx, h * long]], 1.6, 1.6, '#b98a3c');
    for (let i = 0; i < 4; i += 1) oval(c, x + dx, h * long + i * 6, 6.5 - Math.abs(i - 1), 6, i % 2 ? '#6b4428' : '#8d5a35');
  }
  box(c, x - 37, h * 0.22, 74, h * 0.37, 6, WOOD[1]);
  box(c, x - 32, h * 0.24, 64, h * 0.33, 5, WOOD[2]);
  c.beginPath();
  for (const [px, py] of [[-56, 0.29], [0, 0.03], [56, 0.29], [44, 0.33], [0, 0.13], [-44, 0.33]]) c.lineTo(x + px, h * py);
  c.closePath();
  c.fillStyle = WOOD[0];
  c.fill();
  c.beginPath();
  for (const [px, py] of [[-52, 0.285], [0, 0.045], [52, 0.285], [44, 0.305], [0, 0.1], [-44, 0.305]]) c.lineTo(x + px, h * py);
  c.fillStyle = WOOD[2];
  c.fill();
  box(c, x - 9, h * 0.175, 18, h * 0.075, 8, '#3d2417');
  oval(c, x + 1, h * 0.215, 6, 7, '#ffd24d');
  oval(c, x, h * 0.415, 25, 25, '#f7e8c9');
  c.strokeStyle = '#b98a3c';
  c.lineWidth = 4;
  c.stroke();
  for (let i = 0; i < 12; i += 1) oval(c, x + Math.sin(i * 0.5236) * 19, h * 0.415 - Math.cos(i * 0.5236) * 19, i % 3 ? 1.3 : 2.4, i % 3 ? 1.3 : 2.4, '#5d3823');
  stroke(c, [[x, h * 0.415], [x + 10, h * 0.415 - 7]], 2.4, 1.6, '#3d2417');
  stroke(c, [[x, h * 0.415], [x - 3, h * 0.415 - 16]], 1.8, 1.2, '#3d2417');
  for (const s of [-1, 1]) {
    leaf(c, x + s * 33, h * 0.57, 20, 12, s * 0.5, '#4f8a4c');
    leaf(c, x + s * 24, h * 0.6, 16, 10, s * 0.9, '#79ab4c');
  }
  flowerlet(c, x, h * 0.585, 9, '#e8687c', '#ffe08a');
}

/** Lavender, camomile and sage that dry on a string. */
function herbs(c, w, h) {
  const string = (k) => h * (0.1 + 0.12 * Math.sin(k * Math.PI));
  stroke(c, Array.from({ length: 12 }, (_, i) => [w * (0.02 + (i / 11) * 0.96), string(i / 11)]), 2.4, 2.4, '#c9a46a');
  [[0.13, 'lavender'], [0.32, 'sage'], [0.5, 'camomile'], [0.69, 'lavender'], [0.87, 'sage']].forEach(([k, kind]) => {
    const [x, y] = [w * +k, string(+k)];
    for (let i = 0; i < 15; i += 1) {
      const a = (i / 14 - 0.5) * 1.25 + rnd(-0.07, 0.07);
      const long = h * rnd(0.46, 0.68) * (1 - Math.abs(a) * 0.3);
      const at = (d) => [x + Math.sin(a) * d, y + 14 + Math.cos(a) * d];
      stroke(c, [[x + a * 5, y], at(long)], 1.7, 1.2, shade(['#5f8a57', '#84aa68', '#a5c47c'], rnd()));
      if (kind === 'lavender') for (let n = 0; n < 7; n += 1) oval(c, ...at(long - n * 7 + 8), 5 - n * 0.35, 4.4, shade(['#7a63b8', '#9b86d6', '#bfaeea'], rnd()));
      else if (kind === 'camomile') flowerlet(c, ...at(long), rnd(8, 11), '#ffffff', '#ffc93c');
      else for (let n = 1; n < 5; n += 1) leaf(c, ...at((long * n) / 4.2), 13, 9, Math.PI / 2 - a + (n % 2 ? 0.7 : -0.7), shade(['#6f9a77', '#93b98c', '#b9d4a6'], rnd()));
    }
    oval(c, x, y + 18, 8, 6, '#d8504f');
    for (const s of [-1, 1]) leaf(c, x + s * 9, y + 19, 9, 7, s * 0.5, '#e8687c');
  });
}

/** A shelf with plates, a jug of flowers and pots of jam. */
function shelf(c, w, h) {
  const top = h * 0.72;
  for (const x of [w * 0.14, w * 0.86]) {
    c.beginPath();
    c.moveTo(x - 9, top);
    c.lineTo(x + 9, top);
    c.quadraticCurveTo(x + 7, h * 0.88, x - 9, h * 0.97);
    c.fillStyle = WOOD[1];
    c.fill();
  }
  for (const [x, r, rim, heart] of [[0.18, 44, '#6fa8c9', '#e8687c'], [0.43, 48, '#e08a7c', '#6fa8c9']]) {
    oval(c, w * x, top - r, r, r, '#fffaf0');
    c.strokeStyle = rim;
    c.lineWidth = 6;
    c.beginPath();
    c.arc(w * x, top - r, r - 7, 0, 7);
    c.stroke();
    oval(c, w * x + 3, top - r + 4, r * 0.6, r * 0.6, '#f0e3cf');
    oval(c, w * x, top - r, r * 0.58, r * 0.58, '#fffdf6');
    flowerlet(c, w * x, top - r, 14, heart, '#ffe08a');
  }
  const jug = w * 0.65;
  for (let i = 0; i < 9; i += 1) {
    const [x, y] = [jug + (i - 4) * 9 + rnd(-3, 3), top - 74 - rnd(0, 36) - (4 - Math.abs(i - 4)) * 5];
    stroke(c, [[jug + (i - 4) * 2, top - 50], [x, y]], 1.8, 1.4, '#6d9a55');
    leaf(c, (jug + x) / 2, y + 26, 11, 7, i, '#8dbb68');
    flowerlet(c, x, y, rnd(9, 12), pick(['#ffffff', '#ffc4cf', '#fff0a8', '#bfaeea']), '#ffb52e');
  }
  box(c, jug - 21, top - 60, 42, 60, 15, '#4f8fb5');
  box(c, jug - 17, top - 57, 24, 54, 12, '#6fb0d2');
  c.strokeStyle = '#4f8fb5';
  c.lineWidth = 6;
  c.beginPath();
  c.arc(jug + 22, top - 32, 13, -1.4, 1.5);
  c.stroke();
  [['#c92f3c', 0.79], ['#e39a2f', 0.9]].forEach(([jam, x]) => {
    box(c, w * +x - 19, top - 46, 38, 46, 8, String(jam));
    box(c, w * +x - 15, top - 40, 9, 32, 4, 'rgba(255,255,255,0.4)');
    box(c, w * +x - 22, top - 56, 44, 14, 5, '#fff3df');
    c.fillStyle = '#e8687c';
    for (let i = 0; i < 4; i += 1) c.fillRect(w * +x - 18 + i * 10, top - 56, 5, 14);
  });
  box(c, w * 0.02, top, w * 0.96, 16, 5, WOOD[3]);
  box(c, w * 0.02, top + 9, w * 0.96, 9, 4, WOOD[1]);
}

/** A round rug of plaited rags, seen from above. */
function rug(c, w, h) {
  const rows = ['#c9455a', '#e8687c', '#fff0cf', '#f3cf8a', '#e8687c', '#c9455a', '#7fc4bd', '#5fa8a2', '#fff0cf', '#e8687c', '#7fc4bd', '#5fa8a2'];
  c.save();
  c.scale(1, h / w);
  const full = w / 2 - 6;
  const thick = full / rows.length;
  rows.forEach((colour, n) => {
    const r = full - n * thick;
    oval(c, w / 2, w / 2, r, r, mix(colour, '#4a2a33', 0.35));
    const count = Math.max(8, Math.round((r * Math.PI * 2) / (thick * 1.05)));
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2 + n;
      const [x, y] = [w / 2 + Math.cos(a) * (r - thick / 2), w / 2 + Math.sin(a) * (r - thick / 2)];
      oval(c, x, y, thick * 0.64, thick * 0.36, shade([mix(colour, '#5a2f3a', 0.16), colour, mix(colour, '#ffffff', 0.3)], rnd(0.1, 0.9)), a + 1.05);
    }
  });
  c.restore();
}

/** Folk painting for a door or the end of a bed: a heart with tulips and leaves that curl out of it. */
function posy(c, w, h) {
  const [x, y] = [w / 2, h * 0.62];
  for (const s of [-1, 1]) {
    for (const [reach, rise] of [[0.2, 0.44], [0.4, 0.2]]) {
      const tip = [x + s * w * reach, y - h * rise];
      stroke(c, [[x, y], [x + s * w * reach * 0.75, y - h * rise * 0.35], tip], 3, 2, '#3f7d55');
      for (const [k, colour] of [[-0.42, '#d8504f'], [0.42, '#d8504f'], [0, '#ef8379']]) leaf(c, tip[0] + k * 15, tip[1] - 6, 17, 9, -Math.PI / 2 + k * 0.7, String(colour));
      leaf(c, x + s * w * reach * 0.62, y - h * rise * 0.2, 18, 9, s * -0.5, '#5b9a62');
    }
    stroke(c, [[x, y + 6], [x + s * w * 0.24, y + h * 0.17], [x + s * w * 0.4, y + h * 0.06]], 3, 2, '#3f7d55');
    leaf(c, x + s * w * 0.27, y + h * 0.18, 17, 9, s * 0.3, '#5b9a62');
    oval(c, x + s * w * 0.41, y + h * 0.03, 7, 7, '#ffd766');
  }
  stroke(c, [[x, y], [x, h * 0.16]], 3, 2, '#3f7d55');
  flowerlet(c, x, h * 0.16, 19, '#fff3df', '#ffc93c');
  for (const [r, colour] of [[1, '#c93a45'], [0.72, '#ee6f74']]) {
    for (const s of [-1, 1]) oval(c, x + s * 14 * r, y - 4, 18 * r, 20 * r, String(colour), s * 0.62);
    oval(c, x, y + 11 * r, 11 * r, 13 * r, String(colour));
  }
}

/** Sun that falls through the window on the floor, with the shade of its bars. */
function sun(c, w, h) {
  const at = (u, v) => [w * (0.3 + u * 0.44 - v * 0.24), h * (0.06 + v * 0.88)];
  c.filter = 'blur(5px)';
  for (const [u, v] of [[0, 0], [0.53, 0], [0, 0.53], [0.53, 0.53]]) {
    c.beginPath();
    for (const [a, b] of [[0, 0], [0.47, 0], [0.47, 0.47], [0, 0.47]]) c.lineTo(...at(u + a, v + b));
    c.closePath();
    c.fillStyle = 'rgba(255,240,178,0.6)';
    c.fill();
  }
  c.filter = 'none';
}

/** Soft shade under what stands on the floor. */
function under(c, w, h) {
  c.scale(1, h / w);
  const g = c.createRadialGradient(w / 2, w / 2, w * 0.1, w / 2, w / 2, w / 2);
  g.addColorStop(0, 'rgba(66,34,24,0.62)');
  g.addColorStop(0.6, 'rgba(66,34,24,0.36)');
  g.addColorStop(1, 'rgba(66,34,24,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, w, w);
}

/** Name, where it stands on the sheet, its size, whether an ink line goes round it, and the brush. */
const THINGS = [
  ['child', 0, 0, 220, 270, true, frame(true, child)],
  ['mill', 230, 0, 270, 210, true, frame(false, mill)],
  ['clock', 510, 0, 150, 300, true, clock],
  ['posy', 670, 0, 220, 200, false, posy],
  ['shelf', 0, 310, 470, 250, true, shelf],
  ['herbs', 480, 310, 540, 250, true, herbs],
  ['rug', 0, 570, 1020, 640, true, rug],
  ['sun', 0, 1220, 560, 400, false, sun],
  ['under', 570, 1220, 256, 128, false, under],
];
export const SIZE = [1024, 1628];

/** The sheet with what hangs and lies in a room. */
export function indoors() {
  const c = sheet(SIZE[0], SIZE[1]);
  const cells = {};
  THINGS.forEach(([name, x, y, w, h, line, brush], i) => {
    reseed(7000 + i * 53);
    const own = sheet(w, h);
    brush(own, w, h);
    if (line) {
      const done = sheet(w, h);
      inked(done, own, 2.4, mix(INK, '#5d3823', 0.45));
      c.drawImage(done.canvas, x, y);
    } else c.drawImage(own.canvas, x, y);
    cells[name] = [x, y, w, h];
  });
  return { canvas: c.canvas, cells };
}
