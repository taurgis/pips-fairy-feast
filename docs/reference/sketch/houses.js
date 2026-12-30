/** @file Kleine huizen: van hout of steen, van stro dat wegwaait, van koek, en een kasteel. Elk heeft ramen die aangaan. */
import { Color, Group, Mesh, MeshBasicMaterial } from 'three';
import { at, ball, block, clamp, ease, flat, merge, rod, solid } from './make.js';

const dark = new Color('#6f8fa0'); const warm = new Color('#ffdf7e');
/** Ramen die gaan branden als er iemand komt. */
export function panes(list) {
  const mat = new MeshBasicMaterial({ color: dark, toneMapped: false }); const m = new Mesh(merge(list.map(([c, s]) => flat(c, [s[0] / 2, s[1] / 2, 0.03], '#ffffff'))), mat); let k = 0; let to = 0;
  return { mesh: m, set(on) { to = on ? 1 : 0; }, update(dt) { k += (to - k) * (1 - Math.exp(-dt * 3)); mat.color.copy(dark).lerp(warm, k); } };
}
const roof = (w, y, d, colour, under) => [block([0, y + 0.42, d * 0.27], [w, 0.2, d * 0.78], colour, 0.09, [0.78, 0, 0]), block([0, y + 0.42, -d * 0.27], [w, 0.2, d * 0.78], under, 0.09, [-0.78, 0, 0]), rod([0, y + 0.8, 0], 0.11, w + 0.06, under, { axis: 'x' })];

export function cottage({ wall = '#fff0d6', top = '#d9a550', under = '#b67f38', door = '#2f8f8a', beam = '#8f5f3c', w = 2, brick = false } = {}) {
  const g = new Group(); const d = 1.5; const h = [block([0, 0.7, 0], [w, 1.4, d], wall, 0.08), ...roof(w + 0.4, 1.35, d, top, under)];
  // De gevels links en rechts onder het dak.
  for (const s of [1, -1]) h.push(block([s * (w / 2 - 0.12), 1.5, 0], [0.2, 0.7, 0.75], wall, 0.05));
  h.push(block([w * 0.26, 2.25, -0.3], [0.26, 0.7, 0.26], '#c96f56', 0.04));
  h.push(block([-w * 0.2, 0.5, d / 2], [0.56, 1.0, 0.1], beam, 0.06), block([-w * 0.2, 0.49, d / 2 + 0.04], [0.44, 0.9, 0.08], door, 0.06), ball([-w * 0.2 + 0.14, 0.5, d / 2 + 0.1], 0.035, '#ffd24d'), block([w * 0.24, 0.78, d / 2], [0.6, 0.56, 0.08], beam, 0.04));
  if (brick) for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) { const x = -w / 2 + 0.2 + i * 0.34 + (r % 2) * 0.14; if (x < w / 2 - 0.12 && (r + i) % 3 === 0) h.push(block([x, 0.2 + r * 0.26, d / 2 + 0.005], [0.26, 0.13, 0.03], '#a94f3d', 0.02)); }
  const p = panes([[[w * 0.24, 0.78, d / 2 + 0.04], [0.5, 0.46]]]);
  g.add(solid(h), p.mesh); return Object.assign(g, { panes: p });
}

/** Een huis van strobundels. `blow` laat ze vliegen, `build` zet het weer op. */
export function strawHouse() {
  const g = new Group(); const bits = []; const gold = ['#f0c14e', '#e3ae3c', '#f7d06a'];
  const add = (shape, x, y, z, rx = 0, rz = 0) => { const m = at(solid(shape), x, y, z); m.rotation.set(rx, 0, rz); g.add(m); bits.push({ m, home: [x, y, z], turn: [rx, rz], v: null }); };
  const bale = (i, len, r = 0.13) => [rod([0, 0, 0], r, len, gold[i % 3], { sides: 9 }), rod([0, len * 0.22, 0], r * 1.12, 0.05, '#b9812b', { sides: 9 })];
  for (let i = 0; i < 9; i++) { const x = -0.88 + i * 0.22; if (i !== 3 && i !== 4) add(bale(i, 1.25), x, 0.62, 0.55); add(bale(i + 1, 1.25), x, 0.62, -0.55); }
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) add(bale(i, 1.25), s * 0.98, 0.62, -0.33 + i * 0.22);
  for (let i = 0; i < 8; i++) { const x = -0.98 + i * 0.28; add(bale(i, 1.25, 0.16), x, 1.52, 0.42, 0.85); add(bale(i + 2, 1.25, 0.16), x, 1.52, -0.42, -0.85); }
  let away = false; let back = 1;
  return Object.assign(g, {
    get away() { return away; }, shake: 0,
    blow(from = 1) { away = true; back = 0; bits.forEach((b, i) => { const r = (n) => ((Math.sin(i * 12.9 + n * 78.2) * 43758.5) % 1 + 1) % 1; b.v = [-from * (r(1) * 1.7 - 0.35), 2.2 + r(2) * 3.2, -1.9 + r(3) * 2.7]; b.w = [r(4) * 10 - 5, r(5) * 10 - 5]; }); },
    build() { if (away) { away = false; back = 0; } },
    update(dt, t) {
      if (!away) back = Math.min(1, back + dt / 0.9);
      bits.forEach((b, i) => {
        const { m, home, turn } = b;
        if (away) { if (!b.v) return; m.position.x += b.v[0] * dt; m.position.y += b.v[1] * dt; m.position.z += b.v[2] * dt; b.v[1] -= 6.5 * dt; m.rotation.x += b.w[0] * dt; m.rotation.z += b.w[1] * dt; if (m.position.y < 0.12 && b.v[1] < 0) { m.position.y = 0.12; b.v = Math.abs(b.v[1]) > 1.6 ? [b.v[0] * 0.5, -b.v[1] * 0.3, b.v[2] * 0.5] : null; if (b.v) b.w = b.w.map((q) => q * 0.5); } }
        else { const k = back >= 1 ? 1 : ease(clamp(back * 1.6 - (i / bits.length) * 0.6)) * 0.3 + (back > 0.98 ? 0.7 : 0); m.position.x += (home[0] - m.position.x) * k; m.position.y += (home[1] - m.position.y) * k; m.position.z += (home[2] - m.position.z) * k; m.rotation.x += (turn[0] - m.rotation.x) * k; m.rotation.z += (turn[1] + Math.sin(t * 38 + i) * 0.05 * g.shake - m.rotation.z) * k; }
      });
    },
  });
}

export function cakeHouse() {
  const g = new Group(); const h = [block([0, 0.72, 0], [2, 1.44, 1.5], '#b9713d', 0.12), ...roof(2.4, 1.35, 1.5, '#8a4b2a', '#7a4024')]; const plain = [];
  // Glazuur op het dak en snoep langs de randen.
  for (let i = 0; i < 7; i++) h.push(ball([-1.05 + i * 0.35, 1.3 + (i % 2) * 0.06, 0.92], [0.2, 0.16 + (i % 3) * 0.05, 0.09], '#fff6f2'));
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) h.push(ball([-0.9 + i * 0.36 + r * 0.12, 1.62 + r * 0.3, 0.72 - r * 0.3], [0.09, 0.08, 0.09], ['#ff7d92', '#ffd24d', '#7fd0c4', '#b58be8'][(i + r) % 4]));
  for (const x of [-0.95, 0.95]) for (let i = 0; i < 5; i++) h.push(ball([x, 0.16 + i * 0.27, 0.76], [0.1, 0.12, 0.07], i % 2 ? '#ffffff' : '#e2455a'));
  h.push(block([-0.35, 0.5, 0.76], [0.56, 1, 0.1], '#7a4024', 0.2), ball([-0.35, 0.6, 0.83], [0.12, 0.12, 0.03], '#ff7d92'), block([0.45, 0.78, 0.75], [0.62, 0.58, 0.08], '#fff6f2', 0.06));
  h.push(rod([0.6, 2.2, -0.25], 0.13, 0.7, '#ffffff'), ...[0, 1, 2].map((i) => rod([0.6, 2.0 + i * 0.2, -0.25], 0.137, 0.07, '#e2455a')));
  const p = panes([[[0.45, 0.78, 0.8], [0.5, 0.46]]]); g.add(solid(h, plain), p.mesh); return Object.assign(g, { panes: p });
}

export function castle() {
  const g = new Group(); const wall = '#efe6f6'; const shade = '#d9cbe8'; const tip = '#7d6bc4';
  const h = [block([0, 1.0, 0], [2.9, 2, 1.5], wall, 0.06), block([0, 2.35, -0.2], [1.5, 1.3, 1.1], wall, 0.05)];
  for (const [x, z, r, y] of [[-1.55, 0.45, 0.42, 2.7], [1.55, 0.45, 0.42, 2.7], [-0.75, -0.3, 0.34, 4.0], [0.75, -0.3, 0.34, 4.0], [0, -0.55, 0.44, 5.0]]) h.push(rod([x, y / 2, z], r, y, x === 0 ? shade : wall), rod([x, y + 0.5, z], r * 1.3, 1.05, tip, { top: 0.03 }), rod([x, y + 0.02, z], r * 1.16, 0.12, shade), ball([x, y + 1.08, z], 0.07, '#ffd24d'));
  for (let i = 0; i < 5; i++) h.push(block([-1.0 + i * 0.5, 2.08, 0.72], [0.26, 0.26, 0.18], wall, 0.03));
  h.push(block([0, 0.62, 0.76], [0.86, 1.24, 0.12], '#8f5f3c', 0.3), block([0, 0.58, 0.8], [0.7, 1.1, 0.1], '#6d4128', 0.28), block([0, 0.03, 1.25], [1, 0.08, 0.95], '#e2c98f', 0.03));
  const p = panes([[[-0.95, 1.2, 0.77], [0.3, 0.5]], [[0.95, 1.2, 0.77], [0.3, 0.5]], [[0, 2.45, 0.37], [0.36, 0.56]], [[-1.55, 1.9, 0.88], [0.2, 0.34]], [[1.55, 1.9, 0.88], [0.2, 0.34]], [[-0.75, 3.3, 0.05], [0.17, 0.32]], [[0.75, 3.3, 0.05], [0.17, 0.32]]]);
  g.add(solid(h), p.mesh); return Object.assign(g, { panes: p });
}

export function tree(s = 1, tone = 0) {
  const leaf = [['#4c9c55', '#57a858', '#66b660'], ['#3f8f5b', '#4d9f66', '#5cae70'], ['#6aa84c', '#79b455', '#8bc263']][tone];
  return [rod([0, 0.6 * s, 0], 0.17 * s, 1.4 * s, '#8a5c3b', { top: 0.12 * s }), ball([-0.5 * s, 1.75 * s, 0], [0.75 * s, 0.7 * s, 0.7 * s], leaf[0]), ball([0.5 * s, 1.85 * s, -0.05], [0.78 * s, 0.72 * s, 0.7 * s], leaf[1]), ball([0, 2.4 * s, 0.1], [0.85 * s, 0.8 * s, 0.75 * s], leaf[2])];
}
export function pine(s = 1) { return [rod([0, 0.4 * s, 0], 0.14 * s, 0.9 * s, '#7a5136'), ...[0, 1, 2].map((i) => rod([0, (1.15 + i * 0.62) * s, 0], (0.85 - i * 0.2) * s, 1.0 * s, ['#3c7f5c', '#458c66', '#519a70'][i], { top: 0.05 * s }))]; }
