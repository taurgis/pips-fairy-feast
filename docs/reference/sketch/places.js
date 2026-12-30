/** @file De drie plekken: het huisje aan de rand van het bos, het bos, en grootmoeders kamer. */
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry, PointLight, SphereGeometry, Sprite, SpriteMaterial, Vector3,
} from 'three';
import { butterflies } from 'pips-engine/world/life/butterflies.js';
import { paint } from 'pips-engine/look/geo.js';
import { at, ball, block, cyl, ease, flat, loop, rod, rope, shadow, solid } from './make.js';

let seed = 5;
const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed / 2147483647); };

/** Een verloop als lucht of achterwand, zonder licht. */
function backdrop(w, h, stops, z, y0) {
  const n = stops.length - 1; const g = new PlaneGeometry(w, h, 1, n); const c = new Color(); const out = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j < 2; j++) { c.set(stops[i]); out.push(c.r, c.g, c.b); }
  g.setAttribute('color', new BufferAttribute(new Float32Array(out), 3));
  const m = new Mesh(g, new MeshBasicMaterial({ vertexColors: true, toneMapped: false, depthWrite: false }));
  m.position.set(0, y0 + h / 2, z); m.renderOrder = -5; return m;
}
/** Een heuvelrand ver weg, vlak en zacht. */
function ridge(w, z, height, colour, top) {
  const p = []; const col = []; const a = new Color(colour); const b = new Color(top); const n = 48;
  for (let i = 0; i < n; i++) {
    const x = (k) => -w / 2 + (w * k) / n; const [x0, x1] = [x(i), x(i + 1)];
    p.push(x0, -1, z, x1, -1, z, x1, height(x1), z, x0, -1, z, x1, height(x1), z, x0, height(x0), z);
    for (const c of [a, a, b, a, b, b]) col.push(c.r, c.g, c.b);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3));
  const m = new Mesh(g, new MeshBasicMaterial({ vertexColors: true, toneMapped: false })); m.renderOrder = -4; return m;
}
const ground = (colour, y = -0.6) => ball([0, y, -2], [17, 0.6, 12], colour, null, null, [40, 16]);
/** Een pad als één lint met een lichte rand. */
function path(points, w, colour) {
  const curve = new CatmullRomCurve3(points.map(([x, z]) => new Vector3(x, 0, z))); const n = 60;
  const strip = (half, y, hex) => {
    const pos = []; const idx = []; const nor = [];
    for (let i = 0; i <= n; i++) { const q = curve.getPoint(i / n); const d = curve.getTangent(i / n); const wob = half * (1 + Math.sin(i * 0.9) * 0.06); const l = Math.hypot(d.x, d.z) || 1; pos.push(q.x - (d.z / l) * wob, y, q.z + (d.x / l) * wob, q.x + (d.z / l) * wob, y, q.z - (d.x / l) * wob); nor.push(0, 1, 0, 0, 1, 0); if (i < n) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3, a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3)); g.setIndex(idx); return paint(g, hex);
  };
  return [strip(w * 0.72, 0.008, '#d9bd7d'), strip(w * 0.62, 0.014, colour)];
}
function flower(colour, s = 1) {
  const g = solid([rod([0, 0.17 * s, 0], 0.018 * s, 0.34 * s, '#4f9a45'), flat([0.07 * s, 0.13 * s, 0], [0.08 * s, 0.02 * s, 0.035 * s], '#5cab4f', [0, 0, 0.5]),
    ...[0, 1, 2, 3, 4].map((i) => { const a = (i / 5) * Math.PI * 2; return ball([Math.cos(a) * 0.075 * s, 0.38 * s + Math.sin(a) * 0.075 * s, 0.01], [0.052 * s, 0.052 * s, 0.025 * s], colour); }),
    ball([0, 0.38 * s, 0.035 * s], 0.042 * s, '#ffd24d')]);
  return g;
}
const tuft = (x, z, colour = '#5fae4a') => [-0.05, 0, 0.05].map((d, i) => ball([x + d, 0.07, z], [0.02, 0.1 + (i === 1 ? 0.03 : 0), 0.02], colour, null, [0, 0, -d * 6]));

export const mand = () => {
  const g = new Group();
  const koek = solid([ball([0, 0.03, 0], [0.15, 0.09, 0.12], '#d9984f'), ball([0, 0.08, 0], [0.12, 0.05, 0.095], '#fff3e2'), ball([0.02, 0.135, 0], 0.03, '#d8262f')]);
  g.add(solid([ball([0, -0.03, 0], [0.21, 0.13, 0.16], '#b9813f', (v, u) => { if (u.y > 0.2) v.y = 0.026; }), loop([0, 0, 0], 0.19, 0.022, '#9a6530', { rot: [Math.PI / 2, 0, 0] }), loop([0, 0, 0], 0.18, 0.017, '#9a6530', { arc: Math.PI })]), koek);
  return Object.assign(g, { koek });
};

export function huis() {
  const g = new Group();
  g.add(backdrop(60, 26, ['#79c4ea', '#a9dcf0', '#dff3ea', '#f6f3d6'], -16, -3));
  g.add(ridge(60, -14, (x) => 2.1 + Math.sin(x * 0.35) * 0.7 + Math.sin(x * 0.9) * 0.2, '#b9dfc4', '#a3d2b4'));
  g.add(ridge(60, -12, (x) => 1.2 + Math.sin(x * 0.45 + 2) * 0.55 + Math.abs(Math.sin(x * 1.9)) * 0.35, '#8fca92', '#7cbb80'));
  const things = [ground('#86c65a')];
  const plain = path([[-1.75, -2.1], [-1.55, -1.5], [-1.2, -0.9], [-0.7, -0.3], [0, 0.2], [0.9, 0.5], [1.9, 0.45], [2.9, 0.1], [3.8, -0.5], [4.6, -1.3], [5.3, -2.2], [5.9, -3.2], [6.4, -4.3]], 0.62, '#ecd4a0');
  // Huisje
  const h = [block([-2.6, 1.05, -3.6], [3.3, 2.2, 2.4], '#fff0d6', 0.12)];
  for (const x of [-4.2, -1.0]) h.push(block([x, 1.05, -2.42], [0.16, 2.2, 0.12], '#8f5f3c', 0.03));
  h.push(block([-2.6, 2.1, -2.42], [3.4, 0.16, 0.12], '#8f5f3c', 0.03));
  // Rieten dak: twee schuine dikke platen en een nok.
  h.push(block([-2.6, 2.75, -2.75], [4.1, 0.34, 1.75], '#d9a550', 0.15, [0.82, 0, 0]), block([-2.6, 2.75, -4.35], [4.1, 0.34, 1.75], '#c08c40', 0.15, [-0.82, 0, 0]), rod([-2.6, 3.36, -3.55], 0.17, 4.2, '#b67f38', { axis: 'x' }));
  h.push(block([-3.7, 3.5, -3.7], [0.42, 1.2, 0.42], '#c96f56', 0.05), block([-3.7, 4.1, -3.7], [0.54, 0.14, 0.54], '#a9543f', 0.04));
  // Deur en raam
  h.push(block([-1.75, 0.8, -2.38], [0.86, 1.6, 0.1], '#7a4e30', 0.08), block([-1.75, 0.79, -2.34], [0.7, 1.46, 0.1], '#2f8f8a', 0.08), ball([-1.52, 0.8, -2.26], 0.045, '#ffd24d'));
  h.push(block([-3.3, 1.2, -2.38], [0.95, 0.85, 0.1], '#8f5f3c', 0.05), block([-3.3, 1.2, -2.34], [0.78, 0.68, 0.08], '#bfe8f2', 0.03), block([-3.3, 1.2, -2.29], [0.06, 0.7, 0.05], '#8f5f3c', 0.01), block([-3.3, 1.2, -2.29], [0.8, 0.06, 0.05], '#8f5f3c', 0.01), block([-3.3, 0.7, -2.22], [1.05, 0.2, 0.26], '#a96f42', 0.05));
  for (let i = 0; i < 6; i++) h.push(ball([-3.72 + i * 0.17, 0.87 + (i % 2) * 0.05, -2.2], 0.085, ['#e5506b', '#ffd24d', '#ffffff'][i % 3]));
  // Hek
  for (let i = 0; i < 6; i++) h.push(block([-5.6 + i * 0.36, 0.34, -1.7 + i * 0.02], [0.13, 0.72, 0.07], '#fff6e6', 0.05));
  h.push(block([-4.7, 0.42, -1.72], [2.2, 0.09, 0.05], '#fff6e6', 0.02));
  // Bos aan de rand rechts
  for (const [x, z, s] of [[3.4, -5.4, 1.15], [5, -4.9, 1.3], [6.8, -5.6, 1.6], [2.1, -6.8, 1.1], [8.2, -4.2, 1.5], [-7.2, -4.6, 1.3], [-8.6, -3.4, 1.4], [0.4, -7.6, 1.2]]) {
    h.push(rod([x, 0.6 * s, z], 0.17 * s, 1.4 * s, '#8a5c3b', { top: 0.12 * s }), ball([x - 0.5 * s, 1.75 * s, z], [0.75 * s, 0.7 * s, 0.7 * s], '#4c9c55'), ball([x + 0.5 * s, 1.85 * s, z - 0.05], [0.78 * s, 0.72 * s, 0.7 * s], '#57a858'), ball([x, 2.4 * s, z + 0.1], [0.85 * s, 0.8 * s, 0.75 * s], '#66b660'));
  }
  for (const [x, z, s] of [[-4.5, -2.3, 0.45], [-0.5, -2.9, 0.42], [3, -2.6, 0.5]]) h.push(ball([x, s * 0.6, z], [s * 1.2, s, s], '#58a855'), ball([x + s, s * 0.45, z + 0.1], [s * 0.9, s * 0.75, s * 0.8], '#6abb5c'));
  for (let i = 0; i < 34; i++) { const x = rnd(-6, 7); const z = rnd(-1.6, 3.2); if (Math.abs(z - 0.2) > 0.9 || x < -2.2) h.push(...tuft(x, z)); }
  g.add(solid(things), solid(h, plain));
  const flowers = [['#ff7d92', -2.9, 0.9], ['#ffffff', -2.4, 1.35], ['#b58be8', 2.6, 1.6], ['#ff7d92', 3.1, 1.3], ['#ffffff', 0.4, 2.1], ['#ffb347', -3.5, 1.3], ['#b58be8', -0.9, 1.9]].map(([c, x, z]) => { const f = at(flower(c, 1.05), x, 0, z); g.add(f); return f; });
  const smoke = [0, 1, 2].map((i) => { const m = new Mesh(new SphereGeometry(0.22, 12, 9), new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6, depthWrite: false })); m.userData.o = i / 3; g.add(m); return m; });
  const fly = butterflies({ spots: [[-3.2, 0.5], [-2.6, -0.5], [2.9, -0.4], [3.4, 0.9], [2.3, -0.9], [3.8, -0.2]], kinds: [0, 1, 2], size: 0.62, seed: 4 });
  fly.object.position.z = 0.6; g.add(fly.object);
  return { group: g, flowers, update(t, calm) {
    smoke.forEach((m) => { const k = calm ? m.userData.o : (t * 0.12 + m.userData.o) % 1; m.position.set(-3.7 + k * 0.7 + Math.sin(k * 6) * 0.1, 4.2 + k * 1.7, -3.7); m.scale.setScalar(0.5 + k * 1.5); m.material.opacity = 0.62 * (1 - k); });
    fly.update(t, calm);
    flowers.forEach((f, i) => { f.rotation.z = calm ? 0 : Math.sin(t * 1.1 + i) * 0.05; });
  } };
}

export function bos() {
  const g = new Group();
  g.add(backdrop(60, 26, ['#7fc6a0', '#a8dcae', '#dff2bf', '#f3f7cd'], -16, -3));
  const far = [];
  for (let i = 0; i < 26; i++) { const x = -15 + i * 1.2 + rnd(-0.4, 0.4); far.push([x, rnd(0.18, 0.4)]); }
  const p = []; const col = [];
  const trunk = (x, w, z, colour) => { const c = new Color(colour); p.push(x - w, -1, z, x + w, -1, z, x + w * 0.8, 12, z, x - w, -1, z, x + w * 0.8, 12, z, x - w * 0.8, 12, z); for (let i = 0; i < 6; i++) col.push(c.r, c.g, c.b); };
  far.forEach(([x, w], i) => trunk(x, w, i % 2 ? -14 : -11, i % 2 ? '#a9d3a4' : '#86bd8d'));
  const fg = new BufferGeometry(); fg.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); fg.setAttribute('color', new BufferAttribute(new Float32Array(col), 3));
  const fm = new Mesh(fg, new MeshBasicMaterial({ vertexColors: true, toneMapped: false })); fm.renderOrder = -4; g.add(fm);
  g.add(ridge(60, -10, (x) => 0.7 + Math.abs(Math.sin(x * 1.3)) * 0.45 + Math.sin(x * 0.4) * 0.3, '#6fae74', '#7cbc7c'));
  const things = [ground('#66ab50')];
  const plain = path([[-7, 0.9], [-6.1, 0.9], [-5.2, 0.85], [-4.3, 0.75], [-3.4, 0.65], [-2.5, 0.6], [-1.6, 0.6], [-0.7, 0.65], [0.2, 0.7], [1.1, 0.65], [2, 0.5], [2.9, 0.2], [3.7, -0.3], [4.4, -1], [4.9, -1.8], [5.3, -2.7], [5.6, -3.7]], 0.62, '#e3cb95');
  const h = [];
  const oak = (x, z, s, leaf = true) => {
    h.push(rod([x, 3 * s, z], 0.5 * s, 6 * s, '#8b5e3e', { top: 0.36 * s }));
    for (const a of [0.3, 1.5, 2.7, 4.2, 5.4]) h.push(ball([x + Math.cos(a) * 0.48 * s, 0.1, z + Math.sin(a) * 0.45 * s], [0.34 * s, 0.2 * s, 0.24 * s], '#7d5336', null, [0, -a, 0]));
    if (leaf) for (const [dx, dy, r] of [[-1.3, 5.2, 1.35], [1.2, 5.4, 1.4], [0, 6.3, 1.7], [-0.4, 4.7, 0.9]]) h.push(ball([x + dx * s, dy * s, z + 0.2], [r * s, r * 0.85 * s, r * 0.8 * s], dx < 0 ? '#4d9c50' : '#5aad55'));
  };
  oak(2.35, -1.7, 0.92); oak(-3.9, -2.6, 0.95); oak(-6.6, -1.2, 1.05); oak(6.6, -1.6, 1.05); oak(-0.9, -4.8, 0.85); oak(4.6, -4.6, 0.9);
  for (const [x, z, s] of [[-2.6, -3.3, 0.55], [0.7, -3.7, 0.6], [-5.3, -1.9, 0.5], [4.4, -2.7, 0.45], [7.4, 0, 0.6]]) h.push(ball([x, s * 0.6, z], [s * 1.3, s, s], '#418d49'), ball([x + s, s * 0.45, z + 0.1], [s * 0.95, s * 0.75, s * 0.8], '#55a452'));
  for (const [x, z, s] of [[-3.15, -1.75, 1], [-2.9, -1.6, 0.65], [5.35, 0.9, 0.9]]) h.push(rod([x, 0.14 * s, z], 0.07 * s, 0.3 * s, '#fff3df'), ball([x, 0.3 * s, z], [0.2 * s, 0.14 * s, 0.2 * s], '#d8403a', (v, u) => { if (u.y < 0) v.y *= 0.25; }));
  for (const [x, y, z] of [[-3.2, 0.39, -1.6], [-3.05, 0.41, -1.66], [-3.12, 0.44, -1.74]]) plain.push(ball([x, y, z], 0.026, '#ffffff'));
  for (let i = 0; i < 46; i++) { const x = rnd(-6.5, 7); const z = rnd(-2, 3.4); if (Math.abs(z - 0.6) > 0.8) h.push(...tuft(x, z, '#4c9a45')); }
  g.add(solid(things), solid(h, plain));
  const colours = ['#ff7d92', '#ffffff', '#b58be8', '#ffb347', '#ff7d92', '#ffffff', '#b58be8'];
  const flowers = [[-3.1, 1.75], [-2.35, 2.05], [-1.55, 1.8], [-0.75, 2.1], [0.55, 2.05], [1.4, 1.85], [2.2, 1.6]].map(([x, z], i) => { const f = at(flower(colours[i], 1.25), x, 0, z); g.add(f); return f; });
  // Zonnestralen
  const beams = [-4.6, -1.7, 1, 4.2].map((x, i) => { const m = new Mesh(new PlaneGeometry(0.9 + i * 0.12, 9), new MeshBasicMaterial({ color: '#fff3b0', transparent: true, opacity: 0.1, blending: AdditiveBlending, depthWrite: false, side: DoubleSide })); m.position.set(x, 3.6, -1.2 - i * 0.4); m.rotation.z = -0.42; g.add(m); return m; });
  const fly = butterflies({ spots: [[-3.3, -0.5], [-0.2, -1], [0.5, -0.8], [3.8, -0.4]], kinds: [0, 2], size: 0.62, seed: 9 });
  fly.object.position.z = 1.4; g.add(fly.object);
  return { group: g, flowers, update(t, calm) {
    beams.forEach((b, i) => { b.material.opacity = 0.1 + (calm ? 0 : Math.sin(t * 0.5 + i * 2) * 0.035); });
    fly.update(t, calm);
    flowers.forEach((f, i) => { if (!f.userData.gone) f.rotation.z = calm ? 0 : Math.sin(t * 1.1 + i) * 0.05; });
  } };
}

export function kamer() {
  const g = new Group();
  const h = []; const plain = [];
  // Vloer en wanden
  const floor = []; for (let i = 0; i < 13; i++) floor.push(block([-7.2 + i * 1.2, -0.06, 0], [1.17, 0.12, 16], i % 2 ? '#c68f5c' : '#bd8551', 0.02));
  const wall = new Mesh(new PlaneGeometry(22, 9), new MeshBasicMaterial({ color: '#f3d9ad', toneMapped: false })); wall.position.set(0, 4.4, -3.2); wall.renderOrder = -3;
  const strip = []; for (let i = 0; i < 19; i++) strip.push(block([-9 + i, 0.6, -3.14], [0.96, 1.2, 0.08], i % 2 ? '#8fb8ad' : '#86b0a5', 0.03));
  strip.push(block([0, 1.24, -3.08], [20, 0.12, 0.14], '#a8703f', 0.03));
  for (const x of [-5.4, 0.05, 5.5]) strip.push(block([x, 4, -3.1], [0.3, 8, 0.16], '#a8703f', 0.04));
  g.add(wall, solid(floor), solid(strip));
  // Raam
  const sky = { day: backdrop(1.9, 1.75, ['#8fd0ee', '#c5e9f2', '#eaf5dc'], -3.12, 1.75), night: backdrop(1.9, 1.75, ['#16264f', '#27407a', '#4d5f9c'], -3.115, 1.75) };
  const pane = new Group(); pane.position.x = 1.2; g.add(pane);
  for (const s of Object.values(sky)) { s.renderOrder = -2; pane.add(s); }
  const stars = new Group(); pane.add(stars);
  const starMat = new MeshBasicMaterial({ color: '#fff6cf', toneMapped: false });
  for (const [x, y, r] of [[-0.6, 3.15, 0.045], [-0.25, 2.6, 0.03], [-0.72, 2.35, 0.03], [0.1, 3.2, 0.032], [0.3, 2.25, 0.03], [0.75, 2.6, 0.04], [0.72, 3.25, 0.028]]) { const m = new Mesh(new SphereGeometry(r, 8, 6), starMat); m.position.set(x, y, -3.08); stars.add(m); }
  const moon = new Mesh(new SphereGeometry(0.21, 20, 14), new MeshBasicMaterial({ color: '#fff1b8', toneMapped: false })); moon.position.set(0.35, 2.9, -3.08); moon.scale.z = 0.1; stars.add(moon);
  const win = [block([0, 3.55, -3.02], [2.15, 0.16, 0.16], '#fff6e4', 0.04), block([0, 1.7, -2.98], [2.3, 0.16, 0.3], '#fff6e4', 0.04)];
  for (const x of [-1, 0, 1]) win.push(block([x, 2.62, -3.02], [x ? 0.16 : 0.08, 1.9, 0.12], '#fff6e4', 0.03));
  win.push(block([0, 2.62, -3.02], [2, 0.08, 0.1], '#fff6e4', 0.02));
  for (const s of [1, -1]) { for (const k of [0, 1, 2]) win.push(block([s * (0.95 + k * 0.19), 2.72, -2.88 + (k % 2) * 0.04], [0.23, 2.15, 0.15], k % 2 ? '#d95a70' : '#ee7488', 0.1)); win.push(block([s * 1.14, 2.5, -2.8], [0.64, 0.11, 0.16], '#ffd98a', 0.05)); }
  win.push(rod([0, 3.82, -2.9], 0.035, 2.9, '#a8703f', { axis: 'x' }));
  pane.add(solid(win));
  // Bed, met het hoofdeinde tegen de muur
  h.push(block([-2.7, 1.15, -2.85], [2.6, 2.1, 0.2], '#a5683a', 0.3), block([-2.7, 1.2, -2.73], [2.15, 1.55, 0.1], '#bd7d48', 0.2), ball([-2.7, 2.28, -2.8], [0.2, 0.2, 0.12], '#e8687c'));
  h.push(block([-2.7, 0.42, -1.3], [2.5, 0.5, 2.9], '#a5683a', 0.08), block([-2.7, 0.76, -1.35], [2.36, 0.36, 2.8], '#fff8ea', 0.15), block([-2.7, 0.62, 0.17], [2.6, 0.95, 0.18], '#a5683a', 0.2));
  for (const x of [-3.92, -1.48]) h.push(rod([x, 0.62, 0.17], 0.09, 1.24, '#8d5630'), ball([x, 1.28, 0.17], 0.125, '#8d5630'));
  h.push(ball([-2.7, 1.25, -2.45], [0.95, 0.5, 0.26], '#ffffff', null, [-0.25, 0, 0]));
  // Deken met lapjes
  const patch = ['#e8687c', '#ffd98a', '#7fc4bd', '#fff3df', '#b58be8'];
  const quilt = [];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) {
    const [u, v] = [(i + 0.5) / 6, (j + 0.5) / 5]; const x = -2.7 + (u - 0.5) * 2.56; const bulge = Math.sin(u * Math.PI) ** 0.7;
    quilt.push(block([x, 0.93 + bulge * 0.24, -1.62 + v * 1.68], [0.44, 0.17, 0.35], patch[(i * 2 + j * 3) % 5], 0.07, [0, 0, -Math.cos(u * Math.PI) * 0.34]));
  }
  const deken = solid(quilt); g.add(deken);
  // Tafeltje met lamp
  h.push(rod([-0.75, 0.86, -2.45], 0.42, 0.09, '#a5683a'), rod([-0.75, 0.42, -2.45], 0.07, 0.84, '#8d5630'), rod([-0.75, 0.05, -2.45], 0.26, 0.08, '#8d5630'));
  h.push(rod([-0.75, 1.02, -2.45], 0.05, 0.28, '#d9a550'), rod([-0.75, 0.93, -2.45], 0.13, 0.05, '#d9a550'));
  const lamp = solid([rod([-0.75, 1.33, -2.45], 0.27, 0.4, '#ffe3a3', { top: 0.15 })]); g.add(lamp);
  const dot = document.createElement('canvas'); dot.width = 128; dot.height = 128; const ink = dot.getContext('2d'); const fade = ink.createRadialGradient(64, 64, 4, 64, 64, 64); fade.addColorStop(0, 'rgba(255,214,130,1)'); fade.addColorStop(0.35, 'rgba(255,196,100,0.4)'); fade.addColorStop(1, 'rgba(255,180,80,0)'); ink.fillStyle = fade; ink.fillRect(0, 0, 128, 128);
  const glow = new Sprite(new SpriteMaterial({ map: new CanvasTexture(dot), transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false })); glow.position.set(-0.75, 1.35, -2.1); glow.scale.setScalar(3.6); g.add(glow);
  const light = new PointLight('#ffb65c', 0, 9, 1.4); light.position.set(-0.75, 1.9, -1.2); g.add(light);
  // Kast: romp, en twee deuren die open kunnen
  h.push(block([3.75, 1.65, -2.95], [2.1, 3.3, 0.16], '#6d4128', 0.05), block([2.74, 1.65, -2.4], [0.12, 3.3, 1.2], '#a5683a', 0.04), block([4.76, 1.65, -2.4], [0.12, 3.3, 1.2], '#a5683a', 0.04), block([3.75, 3.36, -2.4], [2.36, 0.2, 1.36], '#8d5630', 0.08), block([3.75, 0.08, -2.4], [2.2, 0.16, 1.26], '#8d5630', 0.05), ball([3.75, 3.6, -1.85], [0.34, 0.2, 0.08], '#e8687c'));
  h.push(rod([3.75, 2.95, -2.5], 0.035, 1.95, '#d9a550', { axis: 'x' }));
  for (const [x, c] of [[3.05, '#9a6fb0'], [4.5, '#3f8f8a']]) h.push(ball([x, 2.2, -2.55], [0.2, 0.72, 0.22], c));
  const doors = [1, -1].map((s) => {
    const d = at(solid([block([s * 0.5, 0, 0], [0.98, 3.1, 0.12], '#b87642', 0.05), block([s * 0.5, 0.72, 0.05], [0.66, 1.15, 0.08], '#cf8d56', 0.05), block([s * 0.5, -0.72, 0.05], [0.66, 1.15, 0.08], '#cf8d56', 0.05), ball([s * 0.88, 0, 0.12], 0.06, '#ffd24d')]), 3.75 - s * 1, 1.7, -1.78);
    d.userData.s = s; g.add(d); return d;
  });
  // Kleed, schilderijtje
  const rug = []; [[1.75, '#e8687c'], [1.45, '#ffe3b0'], [1.12, '#e8687c'], [0.75, '#7fc4bd']].forEach(([r, c], i) => { const m = cyl({ c: [0, 0, 0], r, len: 0.012, sides: 44 }, c); m.scale(1, 1, 0.62); m.translate(1.15, 0.012 + i * 0.008, 0.75); rug.push(m); });
  h.push(block([-5.0 + 0.55, 2.7, -3.05], [0.9, 1.05, 0.1], '#d9a550', 0.05)); plain.push(flat([-4.45, 2.7, -2.98], [0.34, 0.42, 0.02], '#cfeaf0'), ball([-4.45, 2.62, -2.96], [0.17, 0.2, 0.03], '#e07b2c'), ball([-4.55, 2.82, -2.955], [0.05, 0.09, 0.02], '#e07b2c'), ball([-4.35, 2.82, -2.955], [0.05, 0.09, 0.02], '#e07b2c'));
  g.add(solid(h, [...plain, ...rug]));
  const stoel = solid([block([0, 0.3, 0], [1.25, 0.5, 1], '#3f8f8a', 0.14), block([0, 1.1, -0.48], [1.25, 1.7, 0.26], '#3f8f8a', 0.2), block([0.62, 0.62, 0.02], [0.24, 0.42, 1.02], '#4aa39d', 0.11), block([-0.62, 0.62, 0.02], [0.24, 0.42, 1.02], '#4aa39d', 0.11), ...[[0.5, 0.38], [-0.5, 0.38]].map(([x, z]) => rod([x, 0.03, z], 0.06, 0.1, '#6d4128'))]);
  stoel.position.set(2.93, 0, -0.75); stoel.rotation.y = -0.4; stoel.visible = false; g.add(stoel);
  let open = 0; let want = 0; let night = 0; let dark = 0; let rattle = 0; let glowTo = 1; let glowNow = 1;
  return { group: g, doors, lamp, deken, stoel, moon, light,
    door(v, now) { want = v; if (now) open = v; }, get open() { return open; }, rattle() { rattle = 1; }, dim(v) { glowTo = v; if (v === 1) glowNow = 1; },
    night(v, now) { dark = v; if (now) night = v; }, get dark() { return night; },
    update(t, calm, dt = 0.016) {
      open += (want - open) * (1 - Math.exp(-dt * 2.6)); night += (dark - night) * (1 - Math.exp(-dt * 1.1)); rattle = Math.max(0, rattle - dt / 0.9);
      const shake = calm ? 0 : Math.sin(t * 34) * 0.035 * rattle;
      doors.forEach((d) => { d.rotation.y = -d.userData.s * (ease(open) * 1.95 + Math.abs(shake)); });
      sky.night.visible = night > 0.02; sky.night.material.transparent = true; sky.night.material.opacity = night; stars.visible = night > 0.4;
      stars.children.forEach((s, i) => { if (s !== moon) s.scale.setScalar(calm ? 1 : 1 + Math.sin(t * 1.7 + i * 2.1) * 0.3); });
      wall.material.color.set('#f3d9ad').lerp(new Color('#5f5475'), night * 0.86);
      glowNow += (glowTo - glowNow) * (1 - Math.exp(-dt * 0.7)); deken.position.y = calm ? 0 : Math.sin(t * 1.5) * 0.012; light.intensity = glowNow * night * 16 * (calm ? 1 : 1 + Math.sin(t * 5) * 0.02); glow.material.opacity = glowNow * night * 0.75;
    } };
}
export { shadow, rope };

/** Voor de schetsen: het pad en de lucht los te gebruiken. */
export const ribbon = path;
export const sky = (stops, z, y0 = -6) => backdrop(90, 40, stops.slice().reverse(), z, y0);
