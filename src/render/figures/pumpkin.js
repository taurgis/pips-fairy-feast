/**
 * @file The pumpkin that Hans and Gretel's Pip is given, and the face that is cut into it in the town
 * musicians: two eyes and a mouth, with light inside. A face is four small numbers, so that the save can
 * keep it.
 */

import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, DoubleSide, Group, Mesh, MeshBasicMaterial } from 'three';
import { ball, rod, rope, solid } from './shapes.js';

const RIBS = Array.from({ length: 7 }, (_, i) => {
  const a = (i / 7) * Math.PI * 2;
  return [Math.sin(a) * 0.24, Math.cos(a) * 0.24];
});
const [HIGH, WIDE] = [0.36, 0.27];

/** A pumpkin nearly as large as Pip. Its origin is on the ground. */
export function pumpkin() {
  return solid([
    ...RIBS.map(([x, z], i) => ball([x, HIGH, z], [WIDE, HIGH, WIDE], i % 2 ? '#ee8a2d' : '#f59b3f')),
    rod([0, 0.76, 0], 0.07, 0.18, '#5a8a3c', { top: 0.05, rot: [0, 0, 0.2] }),
    rope([[0.02, 0.8, 0], [0.18, 0.9, 0.05], [0.3, 0.82, 0.1], [0.27, 0.74, 0.12]], 0.02, '#7aa84a', 12),
  ]);
}

/** Where its front is at this height and this far aside: the rib that sticks out most. */
export function skin(x, y) {
  let most = 0;
  for (const [cx, cz] of RIBS) {
    const left = 1 - ((x - cx) / WIDE) ** 2 - ((y - HIGH) / HIGH) ** 2;
    if (left > 0) most = Math.max(most, cz + WIDE * Math.sqrt(left));
  }
  return most;
}

/** Eyes: round, a triangle, happily shut. Mouths: a smile, a wide grin, with teeth, round. */
export const EYES = 3;
export const MOUTHS = 4;
/** The face of the sketch: what is there when nobody draws one. */
export const PLAIN_FACE = Object.freeze([1, 1, 0, 50]);

const dome = (u) => Math.sqrt(Math.max(0, 1 - u * u));
const tooth = (u) => Math.abs((((u % 1) + 1) % 1) - 0.5) * 2;

/** Upper and lower edge of each cut, across from -1 to 1. */
const EYE = [
  [(u) => 0.075 * dome(u), (u) => -0.075 * dome(u)],
  [(u) => -0.05 + 0.14 * (1 - Math.abs(u)), () => -0.05],
  [(u) => 0.07 * (1 - u * u), (u) => 0.012 * (1 - u * u) - 0.012],
];
const smile = (u) => 0.08 * u * u - 0.03;
const MOUTH = [
  [(u) => smile(u) + 0.008, (u) => smile(u) - 0.075 * (1 - u * u) - 0.008],
  [(u) => 0.035 * u * u + 0.012, (u) => 0.035 * u * u + 0.012 - 0.15 * dome(u)],
  [(u) => smile(u) + 0.015 - 0.035 * tooth(u * 1.5 + 0.25) * (1 - u * u), (u) => smile(u) - 0.085 * (1 - u * u) + 0.03 * tooth(u * 1.5 + 0.75) * (1 - u * u)],
  [(u) => 0.085 * dome(u), (u) => -0.085 * dome(u)],
];

/** Its colours are in the cuts themselves; the night takes the light out of the material. */
const LIGHT = new MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: DoubleSide });
const [RIM, DEEP, BRIGHT] = ['#b34e0c', '#ffab1f', '#fff08a'].map((hex) => new Color(hex));
/** How wide the orange edge is where the knife went through. */
const THICK = 0.024;

/** One sheet of the shape of a cut, laid on the skin: `shade(k, out)` colours it from below (0) to above (1). */
function sheet(into, [top, bottom], cx, cy, w, [grow, lift], shade) {
  const [across, down] = [16, 4];
  const first = into.points.length / 3;
  const tone = new Color();
  for (let i = 0; i <= across; i += 1) {
    const u = (i / across) * 2 - 1;
    const [from, to] = [bottom(u) - grow, top(u) + grow];
    for (let j = 0; j <= down; j += 1) {
      const x = cx + u * (w + grow);
      const y = cy + from + (to - from) * (j / down);
      into.points.push(x, y, skin(x, y) + lift);
      shade(j / down, tone);
      into.colours.push(tone.r, tone.g, tone.b);
    }
  }
  for (let i = 0; i < across; i += 1) {
    for (let j = 0; j < down; j += 1) {
      const a = first + i * (down + 1) + j;
      into.index.push(a, a + down + 1, a + down + 2, a, a + down + 2, a + 1);
    }
  }
}

/** One cut: a thick orange edge, and inside it the light, brighter below than above. */
function cut(edges, cx, cy, w) {
  const into = { points: [], colours: [], index: [] };
  sheet(into, edges, cx, cy, w, [THICK, 0.017], (k, out) => out.copy(RIM));
  sheet(into, edges, cx, cy, w, [0, 0.024], (k, out) => out.copy(BRIGHT).lerp(DEEP, k));
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(into.points), 3));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(into.colours), 3));
  geometry.setIndex(into.index);
  return new Mesh(geometry, LIGHT);
}

/** @param {number} side -1 left as it is seen, 1 right @param {number} kind */
export const eyeCut = (side, kind) => cut(EYE[kind % EYES], side * 0.15, 0.47, 0.085);
/** @param {number} kind @param {number} wide 0 to 99 */
export function mouthCut(kind, wide) {
  const mouth = cut(MOUTH[kind % MOUTHS], 0, 0.27, kind % MOUTHS === 3 ? 0.075 : 0.13 + (wide / 99) * 0.09);
  // The light that comes out goes with the mouth: every face has one.
  mouth.add(glow(mouth));
  return mouth;
}

/** Whether the flame stands still, for less motion. */
let still = false;
/** @param {boolean} value */
export const stillFlames = (value) => {
  still = value;
};

/** Soft rounds of light, as x, y, z, how wide and how strong: before each cut, and one down over what it stands on. */
const GLOWS = [[-0.15, 0.47, 0.57, 0.18, 0.18], [0.15, 0.47, 0.57, 0.18, 0.18], [0, 0.27, 0.58, 0.26, 0.2], [0, 0.08, 0.66, 0.8, 0.2]];

function rounds() {
  const points = [];
  const colours = [];
  const index = [];
  const warm = new Color('#ffb32e');
  const around = 24;
  for (const [x, y, z, r, strong] of GLOWS) {
    const first = points.length / 3;
    points.push(x, y, z);
    colours.push(warm.r * strong, warm.g * strong, warm.b * strong);
    // Two rings, so that it fades softly: half way out a third of the light is left.
    for (const [far, k] of [[0.5, 0.36], [1, 0]]) {
      for (let i = 0; i < around; i += 1) {
        const a = (i / around) * Math.PI * 2;
        points.push(x + Math.cos(a) * r * far, y + Math.sin(a) * r * far, z);
        colours.push(warm.r * strong * k, warm.g * strong * k, warm.b * strong * k);
      }
    }
    for (let i = 0; i < around; i += 1) {
      const [a, b] = [first + 1 + i, first + 1 + ((i + 1) % around)];
      index.push(first, a, b, a, a + around, b + around, a, b + around, b);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(colours), 3));
  geometry.setIndex(index);
  return geometry;
}

/** The glow of one lantern. It flickers softly, and goes out with the cuts. @param {Mesh} mouth */
function glow(mouth) {
  const material = new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false });
  const light = new Mesh(rounds(), material);
  light.onBeforeRender = () => {
    const t = performance.now() / 1000;
    const flame = still ? 0.94 : 0.9 + 0.07 * Math.sin(t * 7.3) + 0.05 * Math.sin(t * 12.7 + 1);
    // The night dims the cuts through their colour.
    const lit = /** @type {MeshBasicMaterial} */ (mouth.material).color.r;
    material.opacity = flame * Math.max(0, (lit - 0.06) / 0.94);
  };
  return light;
}

/** The whole face; a save without one gives that of the sketch. @param {readonly number[]} [face] */
export function faceCuts(face) {
  const [left, right, mouth, wide] = face?.length === 4 ? face : PLAIN_FACE;
  const g = new Group();
  g.add(eyeCut(-1, left), eyeCut(1, right), mouthCut(mouth, wide));
  return g;
}
