/**
 * @file The things of this tale: the lute and the drum, the stump the pumpkin stands on, the three straws in a
 * fist, a match, what a fleeing robber loses, and small birds that leave a tree.
 */

import { AdditiveBlending, BufferAttribute, BufferGeometry, CircleGeometry, Color, DoubleSide, Group, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, RingGeometry, Shape, ShapeGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ball, flat, loop, plank as block, rod, rope, solid } from '../../render/figures/shapes.js';
import { bake } from '../../render/figures/bake.js';

const WOOD = '#b5763c';
const DARK = '#4a3020';

/** The four strings of a lute: ribbons that bow out where they are plucked and tremble back. */
function strings(xs, from, to) {
  const material = new MeshBasicMaterial({ color: '#fff6da', side: DoubleSide, toneMapped: false });
  return xs.map((x) => {
    const steps = 12;
    const geometry = new BufferGeometry();
    const points = new Float32Array((steps + 1) * 6);
    const index = [];
    for (let i = 0; i < steps; i += 1) index.push(i * 2, i * 2 + 2, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 1);
    geometry.setAttribute('position', new BufferAttribute(points, 3));
    geometry.setIndex(index);
    const mesh = new Mesh(geometry, material);
    mesh.frustumCulled = false;
    const string = {
      object: mesh,
      x,
      /** How far its middle is pulled aside. @param {number} bend */
      shape(bend) {
        for (let i = 0; i <= steps; i += 1) {
          const k = i / steps;
          const at = x + bend * Math.sin(k * Math.PI);
          const y = from + (to - from) * k;
          points.set([at - 0.008, y, 0.16, at + 0.008, y, 0.16], i * 6);
        }
        geometry.attributes.position.needsUpdate = true;
      },
    };
    string.shape(0);
    return string;
  });
}

/** A lute nearly as tall as the donkey's head is high. Its origin is at the foot of its belly. */
export function lute() {
  const g = new Group();
  g.add(solid([
    // A belly like half a pear, its neck and the head bent back with its pegs.
    ball([0, 0.48, 0], [0.42, 0.5, 0.13], WOOD, (v, u) => { v.x *= 1 - Math.max(0, u.y) * 0.45; }),
    block([0, 1.18, 0.02], [0.14, 0.62, 0.08], '#8a5a32', 0.03),
    block([0, 1.56, -0.03], [0.17, 0.2, 0.07], DARK, 0.03),
    ...[-1, 1].flatMap((s) => [1.51, 1.62].map((y) => rod([s * 0.13, y, -0.03], 0.028, 0.1, '#e8b84a', { axis: 'x', sides: 8 }))),
  ], [
    ball([0, 0.48, 0.1], [0.36, 0.43, 0.05], '#e9bd7c', (v, u) => { v.x *= 1 - Math.max(0, u.y) * 0.45; }),
    flat([0, 0.54, 0.151], [0.1, 0.1, 0.004], DARK),
    block([0, 0.24, 0.15], [0.26, 0.05, 0.03], DARK, 0.008),
  ]));
  const four = strings([-0.075, -0.025, 0.025, 0.075], 0.24, 1.45);
  for (const one of four) g.add(one.object);
  return { object: g, strings: four };
}

/** A drum with its skin on top and a stick beside it. The skin sinks where it is hit. */
export function drum() {
  const g = new Group();
  const zigzag = [];
  for (let i = 0; i < 12; i += 1) {
    const [a, b] = [(i / 12) * Math.PI * 2, ((i + 0.5) / 12) * Math.PI * 2];
    const c = ((i + 1) / 12) * Math.PI * 2;
    const at = (t, y) => [Math.sin(t) * 0.455, y, Math.cos(t) * 0.455];
    zigzag.push(rope([at(a, 0.12), at(b, 0.46), at(c, 0.12)], 0.016, '#f3e3c2', 4));
  }
  g.add(solid([
    rod([0, 0.29, 0], 0.44, 0.44, '#c2453a', { sides: 22 }),
    loop([0, 0.07, 0], 0.45, 0.04, '#e8b84a', { rot: [Math.PI / 2, 0, 0], seg: [6, 28] }),
    loop([0, 0.51, 0], 0.45, 0.04, '#e8b84a', { rot: [Math.PI / 2, 0, 0], seg: [6, 28] }),
  ], zigzag));
  const skin = solid([], [ball([0, 0, 0], [0.43, 0.035, 0.43], '#fbeed2')]);
  skin.position.y = 0.515;
  g.add(skin);
  return { object: g, skin };
}

/** A stump to put the pumpkin on, so that a finger can reach its face. */
export function stump() {
  return solid([
    rod([0, 0.22, 0], 0.5, 0.44, '#8a5c3b', { top: 0.44, sides: 16 }),
    ball([0, 0.44, 0], [0.44, 0.035, 0.44], '#d9b07c'),
    ...[-1, 1].map((s) => ball([s * 0.46, 0.04, 0.12], [0.18, 0.07, 0.12], '#7a5136')),
  ], [loop([0, 0.48, 0], 0.22, 0.012, '#b88a58', { rot: [Math.PI / 2, 0, 0] }), loop([0, 0.48, 0], 0.1, 0.01, '#b88a58', { rot: [Math.PI / 2, 0, 0] })]);
}

/** A straw of this length, standing on its foot. */
export function straw(long) {
  return solid([], [rope([[0, 0, 0], [0.012, long * 0.5, 0.004], [-0.006, long, 0]], 0.03, '#f7d774', 8)]);
}

/** A closed fist seen from the front, with its sleeve running back through `bend` to the shoulder at `end`. */
export function fist(colour = '#6f7c48', bend = [0.24, -0.34, -0.3], end = [0.22, -0.06, -0.95]) {
  return solid([
    ball([0, 0, 0], [0.2, 0.17, 0.14], '#ffdcbf'),
    ...[0.1, 0.035, -0.035, -0.1].map((y) => ball([0.03, y, 0.11], [0.13, 0.034, 0.05], '#ffdcbf')),
    ball([-0.12, 0.08, 0.09], [0.08, 0.05, 0.05], '#f6cfae', null, [0, 0, -0.6]),
    // An arm with an elbow: so it is clearly somebody's, who sits behind.
    rope([[0, -0.1, 0], bend, end], 0.095, colour, 12),
    ball(bend, 0.11, colour),
  ]);
}

/** The sock that comes out with the second straw. */
export function sock() {
  return solid([
    rod([0, 0.16, 0], 0.075, 0.28, '#c2453a', { sides: 12 }),
    ball([0.06, 0.02, 0], [0.13, 0.075, 0.08], '#c2453a'),
  ], [loop([0, 0.22, 0], 0.076, 0.014, '#f3e3c2', { rot: [Math.PI / 2, 0, 0] }), ball([0.16, 0.02, 0], [0.04, 0.06, 0.065], '#f3e3c2')]);
}

/** A match with its flame, which the robber strikes in the dark. */
export function match() {
  const g = new Group();
  g.add(solid([], [rod([0, -0.14, 0], 0.018, 0.28, '#e3c48a', { sides: 7 })]));
  const flame = solid([], [
    ball([0, 0.07, 0], [0.055, 0.1, 0.04], '#ffb02a', (v, u) => { v.x *= 1 - Math.max(0, u.y) * 0.85; }),
    ball([0, 0.04, 0.025], [0.028, 0.055, 0.025], '#fff0a0', (v, u) => { v.x *= 1 - Math.max(0, u.y) * 0.85; }),
  ]);
  g.add(flame);
  return { object: g, flame };
}

/** A sack of loot and a patch off his trousers, which the robber leaves behind. */
export const lost = () => ({
  sack: solid([ball([0, 0.13, 0], [0.17, 0.14, 0.15], '#a9854c'), ball([0, 0.29, 0], [0.06, 0.06, 0.06], '#a9854c')], [
    loop([0, 0.25, 0], 0.055, 0.016, '#4a3020', { rot: [Math.PI / 2, 0, 0] }),
    ...[[0.2, 0.06], [0.27, -0.05], [0.14, 0.14]].map(([x, z]) => flat([x, 0.015, z], [0.045, 0.012, 0.045], '#e8b84a')),
  ]),
  scrap: solid([block([0, 0.02, 0], [0.24, 0.035, 0.18], '#3f5a66', 0.01)], [flat([0.03, 0.045, 0.02], [0.04, 0.006, 0.04], '#c0913c')]),
});

/** A small round bird, for those that leave the tree. */
function chick(colour) {
  const g = solid([ball([0, 0, 0], [0.11, 0.09, 0.09], colour), ball([0.09, 0.07, 0], 0.062, colour),
    ball([0.155, 0.065, 0], [0.04, 0.018, 0.022], '#f2a23a'),
    ball([0.11, 0.09, 0.052], 0.012, '#1d1a24'),
    ball([-0.13, 0.02, 0], [0.07, 0.025, 0.04], colour),
    // Its legs, which hold the rim of the nest.
    ...[-1, 1].map((s) => rod([0.01, -0.105, s * 0.04], 0.011, 0.07, '#f2a23a', { sides: 6 })),
  ]);
  // Both wings are one part, raised from the back: turned upside down and back, they beat.
  const wings = solid([], [-1, 1].map((s) => ball([0, 0.035, s * 0.1], [0.06, 0.016, 0.09], '#4a5866', null, [-s * 0.45, 0, 0])));
  wings.position.set(-0.01, 0.02, 0);
  g.add(wings);
  return { object: g, wings };
}

/** Where each bird sits on the rim, and which way it looks. */
const PERCHES = [[-0.22, 0.04, -0.5], [-0.07, -0.08, -1.2], [0.08, 0.09, -2], [0.22, -0.03, -2.6]];

/** The birds and the nest they live in, which they take with them. */
export function flock(colours) {
  const g = solid([
    // A bowl of twigs, hollow on top.
    ball([0, 0, 0], [0.29, 0.14, 0.17], '#8a6a3c', (v, u) => { if (u.y > 0) v.y *= 0.2; }),
    loop([0, 0.015, 0], 0.23, 0.04, '#a9854c', { rot: [Math.PI / 2, 0, 0], seg: [6, 22] }),
  ], [-1, 0, 1].flatMap((s) => [
    rope([[s * 0.16 - 0.08, -0.06, 0.13], [s * 0.16 + 0.1, 0.02, 0.17]], 0.012, '#6d5230', 3),
    rope([[s * 0.16 + 0.07, -0.08, 0.12], [s * 0.16 - 0.06, 0.04, 0.15]], 0.01, '#b99b6d', 3),
  ]));
  const birds = colours.map((colour, i) => {
    const bird = chick(colour);
    const [x, z, turn] = PERCHES[i];
    bird.object.position.set(x, 0.13, z);
    bird.object.rotation.y = turn;
    g.add(bird.object);
    return { ...bird, turn };
  });
  // One picture for the nest and all its birds: each part apart would cost fifteen times as much to draw.
  const made = bake(g);
  return { object: made.object, birds: birds.map(({ object, wings, turn }) => ({ object: made.bone(object), wings: made.bone(wings), turn })) };
}

/** Bows of sound, all in one draw: what is loud is seen as well, and hides nobody. Each grows, and grows dim. */
export function rings(many = 16, colour = '#fff6cf') {
  const mesh = new InstancedMesh(new RingGeometry(0.93, 1, 20, 1, -0.8, 1.6), new MeshBasicMaterial({ transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending }), many);
  const at = new Object3D();
  const tone = new Color(colour);
  const dim = new Color();
  /** @param {number} i @param {number[]} place @param {number} size @param {number} light 0 is gone @param {number} [turn] */
  const put = (i, place, size, light, turn = 0) => {
    at.position.set(place[0], place[1], place[2]);
    at.rotation.z = turn;
    at.scale.setScalar(light > 0 ? size : 0);
    at.updateMatrix();
    mesh.setMatrixAt(i, at.matrix);
    mesh.setColorAt(i, dim.copy(tone).multiplyScalar(light));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor.needsUpdate = true;
  };
  for (let i = 0; i < many; i += 1) put(i, [0, 0, 0], 0, 0);
  mesh.frustumCulled = false;
  mesh.visible = false;
  return { object: mesh, many, put };
}

const round = (x, y, rx, ry, turn = 0) => new CircleGeometry(1, 20).scale(rx, ry, 1).rotateZ(turn).translate(x, y, 0);
function corners(points) {
  const shape = new Shape();
  points.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  return new ShapeGeometry(shape);
}
/** A hand with nails as long as the robber says. */
const claws = (x, y, side) => [-0.5, -0.15, 0.2, 0.55].map((a) => corners([[x, y - 0.05], [x + side * Math.cos(a) * 0.38, y + Math.sin(a) * 0.38], [x, y + 0.05]]));

/** What the robber takes them for: a witch, a man with tongs, a giant, and somebody on the roof. */
const SHAPES = {
  witch: () => [
    corners([[-0.55, 0], [0.55, 0], [0.18, 1.15], [-0.18, 1.15]]),
    round(0, 1.35, 0.27, 0.27),
    corners([[-0.42, 1.52], [0.42, 1.52], [0.16, 2.3]]),
    corners([[0.2, 1.4], [0.5, 1.26], [0.22, 1.24]]),
    ...[-1, 1].flatMap((s) => [round(s * 0.36, 0.98, 0.26, 0.07, s * 0.35), ...claws(s * 0.56, 1.06, s)]),
  ],
  tongs: () => [
    round(0, 0.72, 0.36, 0.55),
    round(-0.16, 0.18, 0.12, 0.3),
    round(0.16, 0.18, 0.12, 0.3),
    round(0, 1.45, 0.26, 0.27),
    round(0, 1.68, 0.42, 0.07),
    round(0, 1.82, 0.24, 0.18),
    round(0.38, 1.05, 0.28, 0.08, 0.5),
    ...[-1, 1].map((s) => corners([[0.5, 1.12], [1.0, 1.7 + s * 0.2], [1.05, 1.62 + s * 0.2], [0.58, 1.06]])),
    ...[-1, 1].map((s) => round(1.03, 1.68 + s * 0.22, 0.12, 0.05, -s * 0.5)),
  ],
  giant: () => [
    round(0, 1.0, 0.62, 0.72),
    ...[-1, 1].map((s) => round(s * 0.28, 0.22, 0.18, 0.34)),
    ...[-1, 1].map((s) => round(s * 0.7, 1.15, 0.16, 0.52, s * 0.5)),
    ...[-1, 1].map((s) => round(s * 0.92, 0.72, 0.2, 0.2)),
    round(0, 1.95, 0.42, 0.38),
    ...[-1, 1].map((s) => corners([[s * 0.16, 2.22], [s * 0.42, 2.72], [s * 0.4, 2.08]])),
  ],
  roof: () => [
    corners([[-0.75, 0], [0.75, 0], [0, 0.55]]),
    round(0, 0.85, 0.3, 0.42),
    round(0, 1.4, 0.3, 0.27),
    ...[-1, 1].map((s) => corners([[s * 0.06, 1.58], [s * 0.34, 2.12], [s * 0.3, 1.46]])),
    round(0.42, 1.08, 0.3, 0.07, 0.25),
    round(-0.4, 0.55, 0.34, 0.14, -0.6),
  ],
};
export const SHADOWS = Object.freeze(/** @type {(keyof typeof SHAPES)[]} */ (Object.keys(SHAPES)));

/** One shadow on the wall, standing on its origin: flat and dark, all of a piece. */
export function shadowOf(name) {
  const parts = SHAPES[name]().map((part) => {
    part.deleteAttribute('uv');
    part.deleteAttribute('normal');
    return part;
  });
  const mesh = new Mesh(mergeGeometries(parts), new MeshBasicMaterial({ color: '#1c1226', side: DoubleSide, transparent: true, opacity: 0.86, depthWrite: false }));
  mesh.visible = false;
  return mesh;
}

/** Two eyes that shine in the dark: slanted like a cat's, with a slit in each. */
export function gleam() {
  const g = new Group();
  const shine = new MeshBasicMaterial({ color: '#d8ff6a', toneMapped: false });
  const slit = new MeshBasicMaterial({ color: '#1a2010', toneMapped: false });
  for (const s of [-1, 1]) {
    const eye = new Mesh(new CircleGeometry(0.03, 14), shine);
    eye.scale.set(1.15, 0.78, 1);
    const pupil = new Mesh(new CircleGeometry(0.03, 10), slit);
    pupil.scale.set(0.2, 0.68, 1);
    pupil.position.z = 0.002;
    const one = new Group();
    one.add(eye, pupil);
    one.position.x = s * 0.068;
    one.rotation.z = s * 0.2;
    g.add(one);
  }
  // Whoever is drawn as a black shape keeps these.
  g.traverse((part) => { part.userData.shines = true; });
  g.visible = false;
  return g;
}

/** Light that falls on something: added to what is there, brightest in the middle and gone at its edge. */
export function glow(rgb = [1, 0.68, 0.24], opacity = 0.32) {
  const disc = new CircleGeometry(1, 28);
  const colours = new Float32Array(disc.attributes.position.count * 3);
  colours.set(rgb, 0);
  disc.setAttribute('color', new BufferAttribute(colours, 3));
  return new Mesh(disc, new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity, depthWrite: false, blending: AdditiveBlending }));
}
