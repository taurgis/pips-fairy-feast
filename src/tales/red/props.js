/**
 * @file The things of the last pages: the hunter, grandmother's nightcap, and what hands hold. Nothing sharp is
 * near anybody: the scissors cut a seam, as in cloth.
 */

import {
  CircleGeometry, Color, CylinderGeometry, DoubleSide, Float32BufferAttribute, Group, InstancedMesh, Matrix4, Mesh,
  MeshBasicMaterial, PlaneGeometry, Quaternion, Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { bake } from '../../render/figures/bake.js';
import { person } from '../../render/figures/people.js';
import { ball, block, loop, placed, rod, solid } from '../../render/figures/shapes.js';
import { unlined } from './cake-props.js';
import { juice } from './places/parts.js';

/** The jug on grandmother's table, with the three flowers of the basket in it. */
export const jug = () =>
  unlined(prop(
    [
      ball([0, 0.09, 0], [0.11, 0.11, 0.11], '#4f86c6'),
      rod([0, 0.2, 0], 0.062, 0.08, '#4f86c6', { top: 0.075 }),
      loop([0.11, 0.12, 0], 0.05, 0.016, '#4f86c6'),
      ...['#ff7d92', '#b58be8', '#ffb347'].flatMap((colour, i) => {
        const x = (i - 1) * 0.12;
        const y = 0.43 - Math.abs(i - 1) * 0.05;
        return [
          rod([x / 2, (y + 0.2) / 2, 0], 0.011, Math.hypot(x, y - 0.2), '#4f9a45', { rot: [0, 0, -Math.atan2(x, y - 0.2)] }),
          ball([x, y, 0.02], [0.072, 0.072, 0.04], colour),
          ball([x, y, 0.062], 0.028, '#ffd24d'),
        ];
      }),
    ],
    [],
  ));

const COAT = '#4f7a3a';
const HAT = '#3b5a30';
const BEARD = '#8a5a34';

/** The hunter: built like the others, with a short coat, a hat with a feather and a friendly beard. */
export const hunter = () =>
  person({
    height: 1.34,
    dress: COAT,
    short: true,
    socks: '#8a6a4a',
    shoes: '#5a3b28',
    hair: BEARD,
    wear: {
      head: [
        // Beard and moustache, round a mouth that stays free.
        ball([0, 0.04, 0.2], [0.27, 0.2, 0.17], BEARD),
        ball([0.09, 0.235, 0.36], [0.11, 0.045, 0.05], BEARD, null, [0, 0, -0.3]),
        ball([-0.09, 0.235, 0.36], [0.11, 0.045, 0.05], BEARD, null, [0, 0, 0.3]),
        // Wide and deep enough to go over his hair.
        ball([0, 0.74, 0], [0.41, 0.24, 0.39], HAT),
        rod([0, 0.64, 0], 0.54, 0.05, HAT),
        loop([0, 0.7, 0], 0.4, 0.035, '#d9a550', { rot: [Math.PI / 2, 0, 0] }),
        ball([0.36, 0.92, -0.05], [0.05, 0.17, 0.03], '#e07b2c', null, [0, 0, -0.55]),
      ],
      torso: [
        rod([0, 0.36, 0], 0.34, 0.07, '#5a3b28'),
        block([0, 0.36, 0.34], [0.1, 0.09, 0.03], '#d9a550', 0.02),
        ball([0, 0.63, 0.02], [0.3, 0.13, 0.27], '#44692f'),
      ],
    },
    manner: { quick: 0.95, stride: 0.6 },
  });

/** Grandmother's nightcap, as the wolf wears it, to set on her own head or to whirl down. */
export const capShapes = () => [
  ball(
    [0, 0.74, -0.03],
    [0.37, 0.2, 0.34],
    '#fff3f7',
    (v, u) => {
      if (u.y < 0) v.y *= 0.25;
    },
    [-0.15, 0, 0],
  ),
  loop([0, 0.72, -0.02], 0.35, 0.05, '#f3a9c0', { rot: [Math.PI / 2 - 0.15, 0, 0] }),
  ball([0.25, 0.86, -0.1], 0.08, '#f3a9c0'),
];

/** A baked prop that starts out of sight. */
function prop(shapes, plain) {
  const group = new Group();
  group.add(solid(shapes, plain));
  const { object } = bake(group);
  object.visible = false;
  return object;
}

export const fallingCap = () => {
  const made = new Group();
  // Shifted down, so that it turns about its own middle.
  made.add(placed(solid(capShapes()), 0, -0.75, 0));
  const { object } = bake(made);
  object.visible = false;
  return object;
};

/** Large scissors that open and shut: held by the pivot, blades up. */
export function scissors() {
  const made = new Group();
  const halves = [1, -1].map((s) => {
    const half = new Group();
    half.add(
      solid([
        rod([s * 0.014, 0.21, 0], 0.04, 0.42, '#d5dde6', { top: 0.006 }),
        rod([-s * 0.045, -0.07, 0], 0.024, 0.16, '#c9d2da', { rot: [0, 0, -s * 0.55] }),
        loop([-s * 0.1, -0.19, 0], 0.07, 0.028, '#e07b2c'),
      ]),
    );
    made.add(half);
    return half;
  });
  made.add(solid([ball([0, 0, 0.035], 0.028, '#d9a550')]));
  const tree = bake(made);
  const bones = halves.map(tree.bone);
  tree.object.visible = false;
  let goal = 0.04;
  let now = 0.04;
  return Object.assign(tree.object, {
    /** How far apart the blades are to be, in radians for each. */
    open(a) {
      goal = a;
    },
    /** @param {number} dt */
    update(dt) {
      now += (goal - now) * (1 - Math.exp(-dt * 20));
      bones.forEach((bone, i) => {
        bone.rotation.z = (i ? 1 : -1) * now;
      });
    },
  });
}

/** A needle as a child draws one, held by the middle: the eye at the back, where the blue thread is. */
export const needle = () =>
  prop(
    [
      rod([0, 0.06, 0], 0.024, 0.46, '#c9d2da', { top: 0.006 }),
      loop([0, -0.2, 0], 0.036, 0.016, '#c9d2da'),
    ],
    [],
  );

/** The thread from the needle to the seam, in two stretches with a little sag, drawn in one go. */
export function thread() {
  const line = new InstancedMesh(new CylinderGeometry(0.013, 0.013, 1, 6), new MeshBasicMaterial({ color: '#2f6fd0' }), 2);
  line.frustumCulled = false;
  line.visible = false;
  const up = new Vector3(0, 1, 0);
  const way = new Vector3();
  const mid = new Vector3();
  const turn = new Quaternion();
  const size = new Vector3();
  const where = new Matrix4();
  return Object.assign(line, {
    /** @param {Vector3} from @param {Vector3} to */
    run(from, to) {
      const sag = new Vector3().addVectors(from, to).multiplyScalar(0.5);
      sag.y -= 0.12;
      [[from, sag], [sag, to]].forEach(([a, b], i) => {
        way.subVectors(b, a);
        size.set(1, way.length(), 1);
        turn.setFromUnitVectors(up, way.normalize());
        line.setMatrixAt(i, where.compose(mid.addVectors(a, b).multiplyScalar(0.5), turn, size));
      });
      line.instanceMatrix.needsUpdate = true;
      line.visible = true;
    },
  });
}

export const bottle = () => prop(juice(0, -0.11, 0), []);

/** The handkerchief: soft, in folds from its top edge, with a red flower in a corner. It has a light of its own. */
export function hanky() {
  const [w, h] = [0.74, 0.66];
  // Three folds, deeper towards the bottom where nobody holds it.
  const fold = (x, y) => (0.022 + 0.06 * (0.5 - y / h)) * Math.sin((x / w) * Math.PI * 6);
  const cloth = new PlaneGeometry(w, h, 24, 10);
  const at = cloth.getAttribute('position');
  const colours = [];
  const tone = new Color();
  for (let i = 0; i < at.count; i += 1) {
    const x = at.getX(i);
    const y = at.getY(i);
    const down = 0.5 - y / h;
    const wide = 2 * x / w;
    const hem = Math.abs(wide) > 0.92 || Math.abs(y) > h / 2 - 0.05;
    tone.set(hem ? '#f1d9b0' : '#fff8ea').lerp(new Color('#cbb38c'), Math.max(0, -Math.sin((x / w) * Math.PI * 6)) * (0.3 + 0.45 * down));
    colours.push(tone.r, tone.g, tone.b);
    // The top sags between the two hands, the bottom hangs in a point.
    const sag = (1 - wide ** 2) * (0.1 * (1 - down)) + (1 - Math.abs(wide)) * 0.14 * down;
    at.setXYZ(i, x * (1 - 0.16 * down), y - sag, fold(x, y));
  }
  cloth.setAttribute('color', new Float32BufferAttribute(colours, 3));
  const [fx, fy] = [0.02, -0.2];
  const dot = (x, y, r, colour, lift) => {
    const round = new CircleGeometry(r, 12);
    round.translate(x, y, fold(x, y) + lift);
    const c = new Color(colour);
    const all = [];
    for (let i = 0; i < round.getAttribute('position').count; i += 1) all.push(c.r, c.g, c.b);
    round.setAttribute('color', new Float32BufferAttribute(all, 3));
    return round;
  };
  const flower = [0, 1, 2, 3, 4].map((i) => {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    return dot(fx + Math.cos(a) * 0.058, fy + Math.sin(a) * 0.058, 0.044, '#e23d55', 0.014 + i * 0.0006);
  });
  const mesh = new Mesh(
    mergeGeometries([cloth, ...flower, dot(fx, fy, 0.034, '#ffd24d', 0.022), dot(fx - 0.1, fy - 0.05, 0.03, '#5cab4f', 0.012)]),
    new MeshBasicMaterial({ vertexColors: true, side: DoubleSide }),
  );
  mesh.visible = false;
  return mesh;
}

/** The armful of flowers she picked, held by the stems: her hand is at the foot of it. */
export const posy = () => {
  const colours = ['#ff7d92', '#b58be8', '#ffb347', '#fff3e2', '#ff7d92', '#b58be8', '#ffb347'];
  const shapes = colours.flatMap((colour, i) => {
    // One in the middle and six round it, a little lower.
    const a = i * (Math.PI / 3);
    const [x, y, z] = i ? [Math.cos(a) * 0.15, 0.27 + Math.sin(a) * 0.1, 0.03 * Math.sin(a * 2)] : [0, 0.3, 0.06];
    return [
      rod([x / 2, y / 2 - 0.03, z / 2], 0.012, Math.hypot(x, y), '#4f9a45', { rot: [0, 0, -Math.atan2(x, y)] }),
      ball([x, y, z], [0.085, 0.085, 0.045], colour),
      ball([x, y, z + 0.045], 0.032, '#ffd24d'),
    ];
  });
  return prop(shapes);
};
