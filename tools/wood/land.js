/**
 * @file What stands round a tale, painted: the hills and the wood far off, clouds, big trunks, a bough that
 * hangs into the picture, the shade under a tree; and two pictures that go on for ever, of grass and of a path.
 */

import { clear, crown, flowerlet, INK, inked, leaf, mix, oval, pick, reseed, rnd, shade, sheet, stroke, trunk } from './brush.js';

const OAK = ['#1c4a3c', '#2b6b43', '#428b48', '#68ab4c', '#9ccb55', '#d6e677'];
const BARK = ['#38271f', '#5c4030', '#80593d', '#a87c52', '#cfa574'];
const GREY = ['#3a3433', '#5d5450', '#857a70', '#aba08f', '#d0c6b0'];
const HAZE = '#d3ead8';
const hazed = (row, k, haze = HAZE) => row.map((one) => mix(one, haze, k));

/** A smooth edge of hills, the same at both ends. */
const waves = (w, list) => (x) => list.reduce((sum, [times, high, from]) => sum + Math.sin((x / w) * Math.PI * 2 * times + from) * high, 0);

/** Hills far off with fields, hedges and little woods, the nearest a row of trees. */
function hills(c, w, h) {
  const ridge = (edge, from, to) => {
    const g = c.createLinearGradient(0, h * 0.1, 0, h);
    g.addColorStop(0, from);
    g.addColorStop(1, to);
    c.beginPath();
    c.moveTo(0, h);
    for (let x = 0; x <= w; x += 6) c.lineTo(x, edge(x));
    c.lineTo(w, h);
    c.fillStyle = g;
    c.fill();
  };
  /** A clump of trees far off: small round crowns in one light. */
  const clump = (x, y, r, row, count) => {
    for (let i = 0; i < count; i += 1) {
      const px = x + (i - (count - 1) / 2) * r * 1.15 + rnd(-r, r) * 0.2;
      const s = r * rnd(0.75, 1.15);
      for (const side of [-w, 0, w]) if (px + side > -40 && px + side < w + 40) crown(c, [[px + side, y - s * 0.75, s]], row, { size: Math.max(2.2, r * 0.2), dense: 0.8 });
    }
  };
  const back = waves(w, [[2, 22, 0.4], [5, 8, 1.7], [9, 3, 0.2]]);
  ridge((x) => h * 0.34 - back(x), '#b9dcd6', '#cfe8d2');
  reseed(501);
  for (let i = 0; i < 26; i += 1) {
    const x = rnd(0, w);
    clump(x, h * 0.36 - back(x), rnd(6, 10), hazed(OAK, 0.72, '#c4e2da'), 3 + Math.floor(rnd(0, 4)));
  }
  const mid = waves(w, [[3, 17, 2.2], [4, 9, 0.5], [11, 3, 1]]);
  const edge = (x) => h * 0.5 - mid(x);
  ridge(edge, '#a9d6a2', '#bfe0a4');
  // Fields, each its own green, with a hedge round them.
  for (let i = 0; i < 30; i += 1) {
    const x = rnd(0, w);
    const y = edge(x) + rnd(16, 62);
    const [a, b] = [rnd(50, 110), rnd(7, 15)];
    c.save();
    c.translate(x, y);
    c.transform(1, rnd(-0.08, 0.08), rnd(-0.6, 0.6), 1, 0, 0);
    c.fillStyle = clear(pick(['#cfe39a', '#e8e3a0', '#9fcf90', '#b7dc8c']), 0.75);
    c.fillRect(-a / 2, -b, a, b * 2);
    c.fillStyle = clear('#6fa877', 0.55);
    c.fillRect(-a / 2, -b - 1.5, a, 3);
    c.restore();
  }
  for (let i = 0; i < 40; i += 1) {
    const x = rnd(0, w);
    clump(x, edge(x) + rnd(2, 60), rnd(8, 14), hazed(OAK, 0.5), 2 + Math.floor(rnd(0, 4)));
  }
  const near = waves(w, [[2, 9, 4], [7, 5, 0.3]]);
  ridge((x) => h * 0.83 - near(x), '#8cc77c', '#97cd74');
  for (let x = 0; x < w; x += 34) clump(x + rnd(-8, 8), h * 0.86 - near(x) + rnd(-3, 6), rnd(20, 34), hazed(OAK, rnd(0.2, 0.32), '#bfe0b4'), 1);
}

/** Deep in the wood: rows of trunks that fade into light, with leaves over them and ferns at their feet. */
function deep(c, w, h) {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#7dbb8a');
  g.addColorStop(0.45, '#d9f0c0');
  g.addColorStop(0.72, '#f1f8cf');
  g.addColorStop(1, '#a9d58c');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  const around = (x, draw) => {
    for (const side of [-w, 0, w]) if (x + side > -260 && x + side < w + 260) draw(x + side);
  };
  for (const [fade, count, wide, foot, size] of [[0.8, 34, 8, 0.8, 7], [0.58, 24, 14, 0.86, 9], [0.32, 15, 23, 0.93, 11]]) {
    const haze = '#d6edc0';
    for (let i = 0; i < count; i += 1) {
      const x = ((i + rnd(-0.3, 0.3)) / count) * w;
      const own = wide * rnd(0.75, 1.3);
      const bark = hazed(i % 3 ? BARK : GREY, fade, haze);
      const lean = rnd(-18, 18);
      const from = rnd(1, 2e6);
      around(x, (px) => {
        reseed(Math.floor(from));
        trunk(c, px, h * foot + rnd(-6, 6), h * 0.95, own, bark, { lean, moss: fade < 0.5 });
      });
    }
    // The bushes at their feet, and the leaves over them.
    for (let i = 0; i < count * 1.5; i += 1) {
      const x = rnd(0, w);
      const r = size * rnd(2.6, 4.4);
      const from = Math.floor(rnd(1, 2e6));
      around(x, (px) => {
        reseed(from);
        crown(c, [[px, h * foot + r * 0.15, r]], hazed(OAK, fade * 0.9, haze), { size: size * 0.62, squash: 0.7 });
      });
    }
    for (let i = 0; i < count * 1.3; i += 1) {
      const x = rnd(0, w);
      const r = size * rnd(5, 9);
      const from = Math.floor(rnd(1, 2e6));
      around(x, (px) => {
        reseed(from);
        crown(c, [[px - r * 0.9, h * 0.01, r * 0.8], [px + r * 0.95, 0, r * 0.75], [px, h * (0.02 + (1 - fade) * 0.05) + rnd(-10, 8), r]], hazed(OAK, fade * 0.92, haze), { size: size * 0.8 });
      });
    }
  }
}

/** A cloud: round heaps, flat below, white above and a little blue in the shade. */
function cloud(list) {
  return (c, w, h) => {
    for (const [k, dy, colour] of [[1, 0, '#cfe6f3'], [0.94, -4, '#e8f4fa'], [0.84, -9, '#ffffff']]) {
      for (const [x, y, r] of list) {
        const g = c.createRadialGradient(x * w, y * h + dy, r * w * k * 0.55, x * w, y * h + dy, r * w * k);
        g.addColorStop(0, colour);
        g.addColorStop(0.86, colour);
        g.addColorStop(1, clear(colour, 0));
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
      }
    }
    // Flat below, and it fades there.
    c.globalCompositeOperation = 'destination-out';
    const foot = c.createLinearGradient(0, h * 0.62, 0, h * 0.92);
    foot.addColorStop(0, 'rgba(0,0,0,0)');
    foot.addColorStop(1, 'rgba(0,0,0,1)');
    c.fillStyle = foot;
    c.fillRect(0, h * 0.6, w, h * 0.4);
  };
}

/** Shade on the grass under a tree, with spots of sun in it. */
function dapple(c, w, h) {
  c.save();
  c.scale(1, h / w);
  const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w * 0.48);
  g.addColorStop(0, 'rgba(24,74,58,0.62)');
  g.addColorStop(0.55, 'rgba(26,82,58,0.46)');
  g.addColorStop(1, 'rgba(30,92,58,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, w, w);
  c.restore();
  for (let i = 0; i < 90; i += 1) {
    const a = rnd(0, 7);
    const d = Math.sqrt(rnd()) * 0.46;
    oval(c, w / 2 + Math.cos(a) * d * w, h / 2 + Math.sin(a) * d * h, rnd(6, 20), rnd(2.5, 6), rnd() < 0.55 ? 'rgba(22,70,54,0.24)' : 'rgba(226,240,130,0.2)');
  }
}

/** A trunk that goes on out of the picture. */
function big(row, wide, lean) {
  return (c, w, h) => {
    trunk(c, w / 2, h - 34, h, w * wide, row, { lean: lean * w });
    // Where a branch once was: one knot, with rings.
    const [x, y] = [w * (0.5 + lean * 0.4) + wide * w * 0.25, h * (0.42 + lean)];
    for (const [k, i] of [[1, 0], [0.74, 2], [0.5, 1], [0.24, 0]]) oval(c, x, y, w * 0.034 * k, w * 0.052 * k, clear(row[i], 0.8), 0.1);
    // Moss that climbs up the shady side.
    c.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 260; i += 1) {
      const k = rnd() ** 2.2;
      leaf(c, w * 0.5 - w * wide * (1.9 * (1 - k) ** 6 + 0.75) + rnd(0, 1) ** 2 * w * 0.12, h - 40 - k * h * 0.6, rnd(4, 9), 3, rnd(0, 3), clear(shade(['#3f6f38', '#79ab4c', '#b9d868'], rnd()), 0.8));
    }
    c.globalCompositeOperation = 'source-over';
  };
}

/** Leaves that hang into the picture from above. */
function bough(c, w, h) {
  stroke(c, [[0, h * 0.1], [w * 0.4, h * 0.2], [w * 0.86, h * 0.36]], 11, 3, BARK[1]);
  const puffs = [];
  for (let i = 0; i < 15; i += 1) {
    const k = i / 14;
    puffs.push([w * (0.06 + k * 0.82), h * (0.14 + k * 0.2) + rnd(-0.06, 0.12) * h, w * (0.13 - k * 0.055)]);
  }
  crown(c, puffs, OAK, { size: 11 });
}

/** The crown of an old apple tree, wide and low, without its trunk: that is modelled, for who sits in it. */
function canopy(c, w, h) {
  const puffs = [[0.5, 0.36, 0.2], [0.31, 0.44, 0.17], [0.69, 0.43, 0.175], [0.16, 0.6, 0.12], [0.85, 0.6, 0.12], [0.4, 0.62, 0.15], [0.61, 0.62, 0.15]];
  crown(c, puffs.map(([x, y, r]) => [x * w, y * h, r * w]), OAK, { size: 13 });
  // Sun that comes through between the leaves.
  c.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 70; i += 1) oval(c, w * rnd(0.12, 0.88), h * rnd(0.12, 0.85), rnd(3, 9), rnd(2, 5), 'rgba(238,246,150,0.28)', rnd(-0.5, 0.5));
  c.globalCompositeOperation = 'source-over';
}

/** Long grass with a few flowers, for right in front. */
function verge(c, w, h) {
  const row = ['#23603a', '#3b8443', '#66ab4c', '#a5d45e', '#d3ea7e'];
  for (let i = 0; i < 230; i += 1) {
    const x = rnd(w * 0.03, w * 0.97);
    const edge = Math.min(1, Math.min(x, w - x) / (w * 0.16));
    const tall = h * rnd(0.35, 0.72) * (0.4 + 0.6 * edge);
    const lean = rnd(-20, 20);
    // No two blades start at one height, and they taper below too: a straight foot reads as cut out of card.
    const foot = h - 16 - rnd(0, h * 0.14) - h * 0.1 * (1 - edge);
    const colour = shade(row, 0.12 + (i / 230) * 0.72 + rnd(-0.08, 0.08));
    stroke(c, [[x, foot], [x + lean * 0.3, foot - tall * 0.55], [x + lean, foot - tall]], 3, 0.5, colour);
    stroke(c, [[x, foot], [x - lean * 0.15, foot + rnd(4, 13)]], 3, 0.3, colour);
  }
  for (let i = 0; i < 17; i += 1) {
    const x = rnd(w * 0.08, w * 0.92);
    const y = h * rnd(0.2, 0.52);
    stroke(c, [[x + rnd(-6, 6), h - 30], [x, y]], 1.7, 1.2, '#3f8544');
    flowerlet(c, x, y, rnd(8, 11), pick(['#ffffff', '#ffd3dd', '#fff0b8', '#c9bdf6']), '#ffc93c');
  }
}

/** Name, size of the cell, whether an ink line goes round it, and the brush. */
const THINGS = [
  ['deep', 2048, 620, false, deep],
  ['hills', 2048, 330, false, hills],
  ['trunk', 330, 700, true, big(BARK, 0.17, 0.03)],
  ['trunk2', 260, 700, true, big(GREY, 0.15, -0.05)],
  ['bough', 720, 330, true, bough],
  ['verge', 640, 170, true, verge],
  ['cloud', 440, 190, false, cloud([[0.3, 0.55, 0.16], [0.5, 0.42, 0.2], [0.69, 0.52, 0.17], [0.17, 0.62, 0.1], [0.83, 0.62, 0.11]])],
  ['cloud2', 330, 140, false, cloud([[0.32, 0.56, 0.17], [0.55, 0.46, 0.2], [0.76, 0.6, 0.14]])],
  ['dapple', 420, 200, false, dapple],
  ['canopy', 710, 480, true, canopy],
];

export const SIZE = 2048;

/** Paints the sheet: where each thing stands is worked out here. */
export function land() {
  const c = sheet(SIZE, SIZE);
  const cells = {};
  const at = { deep: [0, 0], hills: [0, 620], trunk: [0, 950], trunk2: [330, 950], bough: [600, 950], verge: [600, 1290], cloud: [600, 1470], cloud2: [600, 1670], dapple: [1330, 950], canopy: [1330, 1160] };
  THINGS.forEach(([name, w, h, line, brush], i) => {
    reseed(3000 + i * 91);
    const own = sheet(w, h);
    brush(own, w, h);
    const done = sheet(w, h);
    if (line) inked(done, own, 2.6, mix(INK, '#2b5a3c', 0.35));
    else done.drawImage(own.canvas, 0, 0);
    const [x, y] = at[name];
    c.drawImage(done.canvas, x, y);
    cells[name] = [x, y, w, h];
  });
  return { canvas: c.canvas, cells };
}

/** Noise that goes on where it ends, 0 to 1. */
function endless(x, y, n) {
  const at = (i, j) => {
    const v = Math.sin((((i % n) + n) % n) * 127.1 + (((j % n) + n) % n) * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [x - i, y - j].map((k) => k * k * (3 - 2 * k));
  return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
}

/** Grass from above, that fits to itself on every side. */
export function meadow(size = 1024) {
  const row = ['#4c9a4c', '#66b04f', '#83c354', '#9dd15e', '#bfe072'];
  const c = sheet(size, size);
  const light = (x, y) => 0.44 + (endless((x / size) * 5, (y / size) * 5, 5) - 0.5) * 0.5 + (endless((x / size) * 10, (y / size) * 10, 10) - 0.5) * 0.28;
  const low = sheet(128, 128);
  const picture = low.createImageData(128, 128);
  for (let j = 0; j < 128; j += 1) {
    for (let i = 0; i < 128; i += 1) {
      const hex = shade(row, light(i * 8, j * 8));
      picture.data.set([parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16), 255], (j * 128 + i) * 4);
    }
  }
  low.putImageData(picture, 0, 0);
  c.imageSmoothingQuality = 'high';
  for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) c.drawImage(low.canvas, dx, dy, size, size);
  reseed(77);
  const all = (x, y, r, draw) => {
    for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) if (x + dx > -r && x + dx < size + r && y + dy > -r && y + dy < size + r) draw(x + dx, y + dy);
  };
  for (let i = 0; i < 9000; i += 1) {
    const [x, y] = [rnd(0, size), rnd(0, size)];
    const colour = clear(shade(row, light(x, y) + rnd(-0.28, 0.3)), 0.6);
    const [turn, long] = [-Math.PI / 2 + rnd(-0.5, 0.5), rnd(8, 17)];
    all(x, y, 20, (px, py) => leaf(c, px, py, long, 2.2, turn, colour));
  }
  for (let i = 0; i < 26; i += 1) {
    const [x, y] = [rnd(0, size), rnd(0, size)];
    const colour = pick(['#ffffff', '#fff4bd', '#ffd9e5']);
    for (let n = 0; n < 5; n += 1) {
      const [px, py, r] = [x + rnd(-44, 44), y + rnd(-34, 34), rnd(4.5, 7)];
      all(px, py, 10, (qx, qy) => flowerlet(c, qx, qy, r, colour, '#ffc93c'));
    }
  }
  return c.canvas;
}

/** A path of sand with worn edges, that goes on for ever along its length. */
export function track(w = 256, h = 1024) {
  const sand = ['#a67a4f', '#c99c69', '#e3bd86', '#f0d6a5', '#fae9c6'];
  const c = sheet(w, h);
  const edge = (y, side) => w * (0.35 + (endless((y / h) * 14, side, 14) - 0.5) * 0.09 + (endless((y / h) * 40, side + 4, 40) - 0.5) * 0.05);
  for (const [grow, colour] of [[12, clear('#3f7d3f', 0.35)], [5, sand[0]], [0, sand[1]], [-7, sand[2]]]) {
    c.fillStyle = colour;
    c.beginPath();
    for (let y = 0; y <= h; y += 4) c.lineTo(w / 2 - edge(y, 1) - grow, y);
    for (let y = h; y >= 0; y -= 4) c.lineTo(w / 2 + edge(y, 2) + grow, y);
    c.fill();
  }
  c.globalCompositeOperation = 'source-atop';
  const middle = c.createLinearGradient(0, 0, w, 0);
  for (const [k, alpha] of [[0.16, 0], [0.34, 0.5], [0.5, 0.15], [0.66, 0.5], [0.84, 0]]) middle.addColorStop(k, clear(sand[3], alpha));
  c.fillStyle = middle;
  c.fillRect(0, 0, w, h);
  reseed(91);
  for (let i = 0; i < 420; i += 1) {
    const [x, y, r] = [rnd(w * 0.14, w * 0.86), rnd(6, h - 6), rnd(1, 3.6)];
    oval(c, x + 0.8, y + 1, r * 1.3, r, clear(sand[0], 0.5));
    oval(c, x, y, r * 1.2, r * 0.9, clear(shade(sand, rnd(0.3, 1)), 0.8));
  }
  c.globalCompositeOperation = 'source-over';
  // Grass that leans over its edges.
  for (let i = 0; i < 420; i += 1) {
    const y = rnd(8, h - 8);
    const side = i % 2 ? 1 : -1;
    const x = w / 2 + side * (edge(y, side < 0 ? 1 : 2) + rnd(-2, 14));
    leaf(c, x, y, rnd(6, 12), 2.2, rnd(-0.8, 0.8) + (side > 0 ? Math.PI : 0), shade(['#4c9a4c', '#6fb652', '#a5d45e'], rnd()));
  }
  return c.canvas;
}
