/** @file Grandmother's room: the bed, the lamp, the window with the night, and the wardrobe. */

import {
  AdditiveBlending, CanvasTexture, Color, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SphereGeometry, Sprite,
  SpriteMaterial,
} from 'three';
import { bake } from '../../../render/figures/bake.js';
import { ball, block, cyl, ease, flat, placed, rod, solid } from '../../../render/figures/shapes.js';
import { backdrop, still } from './parts.js';

/** @param {import('three').PointLight} light the lamp's light, which is in the scene all the time */
export function room(light) {
  const g = new Group();
  const h = [];
  const plain = [];
  // Floor and walls
  const floor = [];
  // Wider than the wall's strip: a wide picture of the bed sees far to the left.
  for (let i = -2; i < 15; i++)
    floor.push(block([-7.2 + i * 1.2, -0.06, 0], [1.17, 0.12, 16], i % 2 ? '#c68f5c' : '#bd8551', 0.02));
  const wall = new Mesh(new PlaneGeometry(22, 9), new MeshBasicMaterial({ color: '#f3d9ad', toneMapped: false }));
  wall.position.set(0, 4.4, -3.2);
  wall.renderOrder = -3;
  const strip = [];
  for (let i = 0; i < 19; i++)
    strip.push(block([-9 + i, 0.6, -3.14], [0.96, 1.2, 0.08], i % 2 ? '#8fb8ad' : '#86b0a5', 0.03));
  strip.push(block([0, 1.24, -3.08], [20, 0.12, 0.14], '#a8703f', 0.03));
  for (const x of [-5.4, 0.05, 5.5]) strip.push(block([x, 4, -3.1], [0.3, 8, 0.16], '#a8703f', 0.04));
  g.add(wall);
  // Window
  const sky = {
    day: backdrop(1.9, 1.75, ['#8fd0ee', '#c5e9f2', '#eaf5dc'], -3.12, 1.75),
    night: backdrop(1.9, 1.75, ['#16264f', '#27407a', '#4d5f9c'], -3.115, 1.75),
  };
  const pane = new Group();
  pane.position.x = 1.2;
  g.add(pane);
  for (const s of Object.values(sky)) {
    s.renderOrder = -2;
    pane.add(s);
  }
  const stars = new Group();
  pane.add(stars);
  const starMat = new MeshBasicMaterial({ color: '#fff6cf', toneMapped: false });
  for (const [x, y, r] of [
    [-0.6, 3.15, 0.045],
    [-0.25, 2.6, 0.03],
    [-0.72, 2.35, 0.03],
    [0.1, 3.2, 0.032],
    [0.3, 2.25, 0.03],
    [0.75, 2.6, 0.04],
    [0.72, 3.25, 0.028],
  ]) {
    const m = new Mesh(new SphereGeometry(r, 8, 6), starMat);
    m.position.set(x, y, -3.08);
    stars.add(m);
  }
  const moon = new Mesh(
    new SphereGeometry(0.21, 20, 14),
    new MeshBasicMaterial({ color: '#fff1b8', toneMapped: false }),
  );
  moon.position.set(0.35, 2.9, -3.08);
  moon.scale.z = 0.1;
  stars.add(moon);
  const win = [
    block([0, 3.55, -3.02], [2.15, 0.16, 0.16], '#fff6e4', 0.04),
    block([0, 1.7, -2.98], [2.3, 0.16, 0.3], '#fff6e4', 0.04),
  ];
  for (const x of [-1, 0, 1]) win.push(block([x, 2.62, -3.02], [x ? 0.16 : 0.08, 1.9, 0.12], '#fff6e4', 0.03));
  win.push(block([0, 2.62, -3.02], [2, 0.08, 0.1], '#fff6e4', 0.02));
  for (const s of [1, -1]) {
    for (const k of [0, 1, 2])
      win.push(
        block(
          [s * (0.95 + k * 0.19), 2.72, -2.88 + (k % 2) * 0.04],
          [0.23, 2.15, 0.15],
          k % 2 ? '#d95a70' : '#ee7488',
          0.1,
        ),
      );
    win.push(block([s * 1.14, 2.5, -2.8], [0.64, 0.11, 0.16], '#ffd98a', 0.05));
  }
  win.push(rod([0, 3.82, -2.9], 0.035, 2.9, '#a8703f', { axis: 'x' }));
  for (const shape of win) h.push(shape.translate(pane.position.x, 0, 0));
  // Bed, with its head to the wall
  h.push(
    block([-2.7, 1.15, -2.85], [2.6, 2.1, 0.2], '#a5683a', 0.3),
    block([-2.7, 1.2, -2.73], [2.15, 1.55, 0.1], '#bd7d48', 0.2),
    ball([-2.7, 2.28, -2.8], [0.2, 0.2, 0.12], '#e8687c'),
  );
  h.push(
    block([-2.7, 0.42, -1.3], [2.5, 0.5, 2.9], '#a5683a', 0.08),
    block([-2.7, 0.76, -1.35], [2.36, 0.36, 2.8], '#fff8ea', 0.15),
    block([-2.7, 0.62, 0.17], [2.6, 0.95, 0.18], '#a5683a', 0.2),
  );
  for (const x of [-3.92, -1.48])
    h.push(rod([x, 0.62, 0.17], 0.09, 1.24, '#8d5630'), ball([x, 1.28, 0.17], 0.125, '#8d5630'));
  h.push(ball([-2.7, 1.25, -2.45], [0.95, 0.5, 0.26], '#ffffff', null, [-0.25, 0, 0]));
  // A quilt of patches
  const patch = ['#e8687c', '#ffd98a', '#7fc4bd', '#fff3df', '#b58be8'];
  const quilt = [];
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 5; j++) {
      const [u, v] = [(i + 0.5) / 6, (j + 0.5) / 5];
      const x = -2.7 + (u - 0.5) * 2.56;
      const bulge = Math.sin(u * Math.PI) ** 0.7;
      quilt.push(
        block([x, 0.93 + bulge * 0.24, -1.62 + v * 1.68], [0.44, 0.17, 0.35], patch[(i * 2 + j * 3) % 5], 0.07, [
          0,
          0,
          -Math.cos(u * Math.PI) * 0.34,
        ]),
      );
    }
  const blanket = solid(quilt);
  g.add(blanket);
  // A little table with a lamp
  h.push(
    rod([-0.75, 0.86, -2.45], 0.42, 0.09, '#a5683a'),
    rod([-0.75, 0.42, -2.45], 0.07, 0.84, '#8d5630'),
    rod([-0.75, 0.05, -2.45], 0.26, 0.08, '#8d5630'),
  );
  h.push(rod([-0.75, 1.02, -2.45], 0.05, 0.28, '#d9a550'), rod([-0.75, 0.93, -2.45], 0.13, 0.05, '#d9a550'));
  h.push(rod([-0.75, 1.33, -2.45], 0.27, 0.4, '#ffe3a3', { top: 0.15 }));
  const dot = document.createElement('canvas');
  dot.width = 128;
  dot.height = 128;
  const ink = dot.getContext('2d');
  const fade = ink.createRadialGradient(64, 64, 4, 64, 64, 64);
  fade.addColorStop(0, 'rgba(255,214,130,1)');
  fade.addColorStop(0.35, 'rgba(255,196,100,0.4)');
  fade.addColorStop(1, 'rgba(255,180,80,0)');
  ink.fillStyle = fade;
  ink.fillRect(0, 0, 128, 128);
  const glow = new Sprite(
    new SpriteMaterial({
      map: new CanvasTexture(dot),
      transparent: true,
      opacity: 0,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
  );
  glow.position.set(-0.75, 1.35, -2.1);
  glow.scale.setScalar(3.6);
  g.add(glow);
  light.position.set(-0.75, 1.9, -1.2);
  // Wardrobe: the case, and two doors that open
  h.push(
    block([3.75, 1.65, -2.95], [2.1, 3.3, 0.16], '#6d4128', 0.05),
    block([2.74, 1.65, -2.4], [0.12, 3.3, 1.2], '#a5683a', 0.04),
    block([4.76, 1.65, -2.4], [0.12, 3.3, 1.2], '#a5683a', 0.04),
    block([3.75, 3.36, -2.4], [2.36, 0.2, 1.36], '#8d5630', 0.08),
    block([3.75, 0.08, -2.4], [2.2, 0.16, 1.26], '#8d5630', 0.05),
    ball([3.75, 3.6, -1.85], [0.34, 0.2, 0.08], '#e8687c'),
  );
  h.push(rod([3.75, 2.95, -2.5], 0.035, 1.95, '#d9a550', { axis: 'x' }));
  for (const [x, c] of [
    [3.05, '#9a6fb0'],
    [4.5, '#3f8f8a'],
  ])
    h.push(ball([x, 2.2, -2.55], [0.2, 0.72, 0.22], c));
  const leaves = new Group();
  const doors = [1, -1].map((s) => {
    const d = placed(
      solid([
        block([s * 0.5, 0, 0], [0.98, 3.1, 0.12], '#b87642', 0.05),
        block([s * 0.5, 0.72, 0.05], [0.66, 1.15, 0.08], '#cf8d56', 0.05),
        block([s * 0.5, -0.72, 0.05], [0.66, 1.15, 0.08], '#cf8d56', 0.05),
        ball([s * 0.88, 0, 0.12], 0.06, '#ffd24d'),
      ]),
      3.75 - s * 1,
      1.7,
      -1.78,
    );
    d.userData.s = s;
    leaves.add(d);
    return d;
  });
  const tree = bake(leaves);
  g.add(tree.object);
  const swung = doors.map(tree.bone);
  // Rug and a little picture
  const rug = [];
  [
    [1.75, '#e8687c'],
    [1.45, '#ffe3b0'],
    [1.12, '#e8687c'],
    [0.75, '#7fc4bd'],
  ].forEach(([r, c], i) => {
    const m = cyl({ c: [0, 0, 0], r, len: 0.012, sides: 44 }, c);
    m.scale(1, 1, 0.62);
    m.translate(1.15, 0.012 + i * 0.008, 0.75);
    rug.push(m);
  });
  h.push(block([-5.0 + 0.55, 2.7, -3.05], [0.9, 1.05, 0.1], '#d9a550', 0.05));
  plain.push(
    flat([-4.45, 2.7, -2.98], [0.34, 0.42, 0.02], '#cfeaf0'),
    ball([-4.45, 2.62, -2.96], [0.17, 0.2, 0.03], '#e07b2c'),
    ball([-4.55, 2.82, -2.955], [0.05, 0.09, 0.02], '#e07b2c'),
    ball([-4.35, 2.82, -2.955], [0.05, 0.09, 0.02], '#e07b2c'),
  );
  g.add(still([...floor, ...strip, ...h], [...plain, ...rug]));
  const chair = solid([
    block([0, 0.3, 0], [1.25, 0.5, 1], '#3f8f8a', 0.14),
    block([0, 1.1, -0.48], [1.25, 1.7, 0.26], '#3f8f8a', 0.2),
    block([0.62, 0.62, 0.02], [0.24, 0.42, 1.02], '#4aa39d', 0.11),
    block([-0.62, 0.62, 0.02], [0.24, 0.42, 1.02], '#4aa39d', 0.11),
    ...[
      [0.5, 0.38],
      [-0.5, 0.38],
    ].map(([x, z]) => rod([x, 0.03, z], 0.06, 0.1, '#6d4128')),
  ]);
  chair.position.set(2.93, 0, -0.75);
  chair.rotation.y = -0.4;
  chair.visible = false;
  g.add(chair);
  let open = 0;
  let want = 0;
  let night = 0;
  let dark = 0;
  let rattle = 0;
  let glowTo = 1;
  let glowNow = 1;
  return {
    group: g,
    chair,
    door(v, now) {
      want = v;
      if (now) open = v;
    },
    get open() {
      return open;
    },
    rattle() {
      rattle = 1;
    },
    dim(v) {
      glowTo = v;
      if (v === 1) glowNow = 1;
    },
    night(v, now) {
      dark = v;
      if (now) night = v;
    },
    get dark() {
      return night;
    },
    update(t, calm, dt = 0.016) {
      open += (want - open) * (1 - Math.exp(-dt * 2.6));
      night += (dark - night) * (1 - Math.exp(-dt * 1.1));
      rattle = Math.max(0, rattle - dt / 0.9);
      const shake = calm ? 0 : Math.sin(t * 34) * 0.035 * rattle;
      swung.forEach((d) => {
        d.rotation.y = -d.userData.s * (ease(open) * 1.95 + Math.abs(shake));
      });
      sky.night.visible = night > 0.02;
      sky.night.material.transparent = true;
      sky.night.material.opacity = night;
      stars.visible = night > 0.4;
      stars.children.forEach((s, i) => {
        if (s !== moon) s.scale.setScalar(calm ? 1 : 1 + Math.sin(t * 1.7 + i * 2.1) * 0.3);
      });
      wall.material.color.set('#f3d9ad').lerp(new Color('#5f5475'), night * 0.86);
      glowNow += (glowTo - glowNow) * (1 - Math.exp(-dt * 0.7));
      blanket.position.y = calm ? 0 : Math.sin(t * 1.5) * 0.012;
      light.intensity = glowNow * night * 16 * (calm ? 1 : 1 + Math.sin(t * 5) * 0.02);
      glow.material.opacity = glowNow * night * 0.75;
    },
  };
}
