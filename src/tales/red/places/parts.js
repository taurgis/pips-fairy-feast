/**
 * @file What the places of this tale are made of: a painted sky, hills far off, the ground, a path, flowers,
 * grass, the basket, and `still`, which makes one picture of everything that never moves.
 */

import {
  BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, Group, Mesh, MeshBasicMaterial, PlaneGeometry, Vector3,
} from 'three';
import { paint } from 'pips-engine/look/geo.js';
import { plainMaterial, sceneInk } from 'pips-engine/look/materials.js';
import { ball, flat, loop, merge, rod, solid } from '../../../render/figures/shapes.js';

let seed = 5;
/** The same numbers every time, so that a place looks the same on every visit. */
export function rnd(a = 0, b = 1) {
  seed = (seed * 16807) % 2147483647;
  return a + (b - a) * (seed / 2147483647);
}
/** Starts the numbers over, before a place is built. */
export function reseed(value = 5) {
  seed = value;
}

/**
 * Everything that stands still, as one picture with one ink line round what is in `inked`. The line is the
 * scenery's: only High draws it (docs/architecture.md section 6).
 */
export function still(inked, plain = []) {
  const group = new Group();
  group.add(new Mesh(merge([...inked, ...plain].map((g) => g.clone())), plainMaterial), new Mesh(merge(inked), sceneInk));
  return group;
}

/** A sky or far wall in bands of colour, without light. */
export function backdrop(w, h, stops, z, y0) {
  const n = stops.length - 1;
  const g = new PlaneGeometry(w, h, 1, n);
  const c = new Color();
  const out = [];
  for (let i = 0; i <= n; i++) {
    for (let j = 0; j < 2; j++) {
      c.set(stops[i]);
      out.push(c.r, c.g, c.b);
    }
  }
  g.setAttribute('color', new BufferAttribute(new Float32Array(out), 3));
  const m = new Mesh(g, new MeshBasicMaterial({ vertexColors: true, toneMapped: false, depthWrite: false }));
  m.position.set(0, y0 + h / 2, z);
  m.renderOrder = -5;
  return m;
}

/** Points and colours of one edge of hills far off. */
export function ridge(into, w, z, height, colour, top) {
  const a = new Color(colour);
  const b = new Color(top);
  const n = 48;
  for (let i = 0; i < n; i++) {
    const x = (k) => -w / 2 + (w * k) / n;
    const [x0, x1] = [x(i), x(i + 1)];
    into.at.push(x0, -1, z, x1, -1, z, x1, height(x1), z, x0, -1, z, x1, height(x1), z, x0, height(x0), z);
    for (const c of [a, a, b, a, b, b]) into.colour.push(c.r, c.g, c.b);
  }
}

/** Points and colours of one tree trunk far off. */
export function farTrunk(into, x, w, z, colour) {
  const c = new Color(colour);
  into.at.push(x - w, -1, z, x + w, -1, z, x + w * 0.8, 12, z, x - w, -1, z, x + w * 0.8, 12, z, x - w * 0.8, 12, z);
  for (let i = 0; i < 6; i++) into.colour.push(c.r, c.g, c.b);
}

/** All that is far off, flat and without light, as one picture. Add the farthest first. */
export function distance(build) {
  const into = { at: [], colour: [] };
  build(into);
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(into.at), 3));
  g.setAttribute('color', new BufferAttribute(new Float32Array(into.colour), 3));
  const m = new Mesh(g, new MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
  m.renderOrder = -4;
  return m;
}

export const ground = (colour, y = -0.6) => ball([0, y, -2], [17, 0.6, 12], colour, null, null, [40, 16]);

/** A path as one ribbon with a light edge. */
export function path(points, w, colour) {
  const curve = new CatmullRomCurve3(points.map(([x, z]) => new Vector3(x, 0, z)));
  const n = 60;
  const strip = (half, y, hex) => {
    const pos = [];
    const idx = [];
    const nor = [];
    for (let i = 0; i <= n; i++) {
      const q = curve.getPoint(i / n);
      const d = curve.getTangent(i / n);
      const wob = half * (1 + Math.sin(i * 0.9) * 0.06);
      const l = Math.hypot(d.x, d.z) || 1;
      pos.push(q.x - (d.z / l) * wob, y, q.z + (d.x / l) * wob, q.x + (d.z / l) * wob, y, q.z - (d.x / l) * wob);
      nor.push(0, 1, 0, 0, 1, 0);
      if (i < n) {
        const a = i * 2;
        idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3, a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3));
    g.setIndex(idx);
    return paint(g, hex);
  };
  return [strip(w * 0.72, 0.008, '#d9bd7d'), strip(w * 0.62, 0.014, colour)];
}
export function flower(colour, s = 1) {
  const g = solid([
    rod([0, 0.17 * s, 0], 0.018 * s, 0.34 * s, '#4f9a45'),
    flat([0.07 * s, 0.13 * s, 0], [0.08 * s, 0.02 * s, 0.035 * s], '#5cab4f', [0, 0, 0.5]),
    ...[0, 1, 2, 3, 4].map((i) => {
      const a = (i / 5) * Math.PI * 2;
      return ball(
        [Math.cos(a) * 0.075 * s, 0.38 * s + Math.sin(a) * 0.075 * s, 0.01],
        [0.052 * s, 0.052 * s, 0.025 * s],
        colour,
      );
    }),
    ball([0, 0.38 * s, 0.035 * s], 0.042 * s, '#ffd24d'),
  ]);
  return g;
}
export const tuft = (x, z, colour = '#5fae4a') =>
  [-0.05, 0, 0.05].map((d, i) =>
    ball([x + d, 0.07, z], [0.02, 0.1 + (i === 1 ? 0.03 : 0), 0.02], colour, null, [0, 0, -d * 6]),
  );

/** Mother's basket, with a cake in it that can be taken out. */
export function basket() {
  const g = new Group();
  const cake = solid([
    ball([0, 0.03, 0], [0.15, 0.09, 0.12], '#d9984f'),
    ball([0, 0.08, 0], [0.12, 0.05, 0.095], '#fff3e2'),
    ball([0.02, 0.135, 0], 0.03, '#d8262f'),
  ]);
  g.add(
    solid([
      ball([0, -0.03, 0], [0.21, 0.13, 0.16], '#b9813f', (v, u) => {
        if (u.y > 0.2) v.y = 0.026;
      }),
      loop([0, 0, 0], 0.19, 0.022, '#9a6530', { rot: [Math.PI / 2, 0, 0] }),
      loop([0, 0, 0], 0.18, 0.017, '#9a6530', { arc: Math.PI }),
    ]),
    cake,
  );
  return Object.assign(g, { cake });
}
