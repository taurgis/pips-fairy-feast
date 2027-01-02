/**
 * @file The pumpkin that becomes a coach: it swells, and wheels, windows, a door and its lamps grow on it. The
 * face that the child cut becomes its front. The lamps are the pumpkin seeds.
 */

import { BufferAttribute, BufferGeometry, Group, Mesh } from 'three';
import { bake, show } from '../../render/figures/bake.js';
import { ball, flat, loop, plank as block, rod, rope, shadow, solid } from '../../render/figures/shapes.js';
import { faceCuts, pumpkin } from '../../render/figures/pumpkin.js';

const WOOD = '#8a5a32';
const GOLD = '#e8b23c';
/** Wheel size: the big ones behind. */
const WHEEL = { front: 0.19, back: 0.24 };
/** Where the windows are, on both sides. */
const PANE = Object.freeze({ x: 0.505, y: 0.52, z: -0.02 });
export const COACH_SIZE = 2.1;

/** A wheel of wood with a gold hub and eight spokes, round its own middle. */
function wheel(r) {
  const g = new Group();
  const inked = [loop([0, 0, 0], r, 0.04, WOOD, { rot: [0, Math.PI / 2, 0], seg: [6, 20] }), ball([0, 0, 0], [0.07, 0.07, 0.07], GOLD)];
  for (let i = 0; i < 4; i += 1) inked.push(rod([0, 0, 0], 0.018, r * 1.85, '#b57a46', { rot: [(i / 4) * Math.PI, 0, 0], sides: 5 }));
  g.add(solid(inked));
  return g;
}

/** Lamps that are pumpkin seeds, pale and pointed, on gold hooks. */
function lamps() {
  const g = new Group();
  const inked = [];
  const plain = [];
  for (const s of [-1, 1]) {
    inked.push(rope([[s * 0.44, 0.78, 0.2], [s * 0.56, 0.82, 0.24], [s * 0.57, 0.72, 0.25]], 0.012, GOLD, 8));
    plain.push(ball([s * 0.57, 0.64, 0.25], [0.05, 0.085, 0.032], '#fff3b0'), flat([s * 0.57, 0.66, 0.285], [0.016, 0.03, 0.01], '#ffffff'));
  }
  g.add(solid(inked, plain));
  return g;
}

/** A round window on each side with a warm inside. */
function windows() {
  const g = new Group();
  const inked = [];
  const plain = [];
  for (const s of [-1, 1]) {
    const x = s * PANE.x;
    inked.push(loop([x + s * 0.01, PANE.y, PANE.z], 0.17, 0.028, GOLD, { rot: [0, Math.PI / 2, 0], seg: [6, 22] }));
    plain.push(ball([x - s * 0.02, PANE.y, PANE.z], [0.035, 0.165, 0.165], '#fff2c4'));
  }
  g.add(solid(inked, plain));
  return g;
}

/** Cinderella looking out of both windows, with her leaf in her hair. */
function looking() {
  const g = new Group();
  const inked = [];
  const plain = [];
  for (const s of [-1, 1]) {
    const face = s * PANE.x + s * 0.04;
    inked.push(ball([face - s * 0.015, PANE.y + 0.005, PANE.z], [0.055, 0.1, 0.1], '#ffdcbf'), ball([face - s * 0.035, PANE.y + 0.045, PANE.z], [0.06, 0.1, 0.115], '#5a3a2a'), ball([face - s * 0.03, PANE.y - 0.14, PANE.z], [0.05, 0.065, 0.12], '#d99c2e'));
    plain.push(
      ...[-0.036, 0.036].map((dz) => flat([face + s * 0.04, PANE.y, PANE.z + dz], [0.006, 0.017, 0.012], '#23282c')),
      flat([face + s * 0.035, PANE.y - 0.05, PANE.z], [0.006, 0.008, 0.028], '#b8404a'),
      ball([face, PANE.y + 0.105, PANE.z + s * 0.06], [0.02, 0.022, 0.045], '#f2c14e'),
    );
  }
  g.add(solid(inked, plain));
  return g;
}

/** A door on its side, round-topped, with a handle, which Cinderella steps out of. */
function door() {
  const g = new Group();
  g.add(solid([
    block([0, 0.16, 0], [0.04, 0.24, 0.3], '#b7602a', 0.05),
    ball([0.03, 0.2, 0.09], 0.03, GOLD),
  ]));
  g.position.set(0.52, 0.06, -0.02);
  return g;
}

/** The three cuts of the face as one mesh, so that they are drawn once. */
function facePlate(face) {
  const cuts = /** @type {Mesh[]} */ (faceCuts(face).children);
  const points = [];
  const colours = [];
  const index = [];
  for (const c of cuts) {
    const first = points.length / 3;
    points.push(...c.geometry.getAttribute('position').array);
    colours.push(...c.geometry.getAttribute('color').array);
    index.push(...Array.from(c.geometry.getIndex().array, (i) => i + first));
    c.geometry.dispose();
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(colours), 3));
  geometry.setIndex(index);
  return new Mesh(geometry, cuts[0].material);
}

/**
 * The coach, built round the pumpkin; `grow(k)` takes it from pumpkin (0) to coach (3), `roll(way)` turns its
 * wheels.
 * @param {readonly number[]} [face] what the child cut
 */
export function coach(face) {
  const root = new Group();
  const body = new Group();
  const shell = pumpkin();
  body.add(shell);
  const wheels = [[-1, WHEEL.front, 0.25], [1, WHEEL.front, 0.25], [-1, WHEEL.back, -0.28], [1, WHEEL.back, -0.28]].map(([s, r, z]) => {
    const w = wheel(r);
    w.position.set(s * 0.56, r, z);
    root.add(w);
    return w;
  });
  const roof = new Group();
  roof.add(solid([
    rod([0, 0.82, 0], 0.18, 0.06, GOLD, { sides: 14 }),
    ball([0, 0.9, 0], [0.06, 0.06, 0.06], GOLD),
    // The axles that the body hangs on.
    ...[[0.25, WHEEL.front], [-0.28, WHEEL.back]].map(([z, r]) => rod([0, r - 0.16, z], 0.022, 1.12, WOOD, { axis: 'x', sides: 6 })),
    // The board the horses pull on.
    rod([0, 0.08, 0.6], 0.022, 0.55, WOOD, { axis: 'z', sides: 6 }),
    rod([0, 0.08, 0.88], 0.02, 0.5, WOOD, { axis: 'x', sides: 6 }),
  ]));
  const light = lamps();
  const doorway = door();
  const panes = windows();
  const rider = looking();
  body.add(light, doorway, panes, rider, roof);
  body.position.y = 0.16;
  root.add(body);
  const tree = bake(root);
  const group = new Group();
  group.add(tree.object);
  const spot = shadow(0.4, 0.5);
  group.add(spot);
  group.scale.setScalar(COACH_SIZE);
  const b = tree.bone;
  // The face as the front of the coach: its eyes are the windows. It is lit, so it is not baked with the rest.
  const front = facePlate(face);
  b(body).add(front);
  const parts = { body: b(body), front, wheels: wheels.map(b), roof: b(roof), lamps: b(light), door: b(doorway), windows: b(panes), rider: b(rider) };
  let grown = 3;
  let riding = true;
  const api = {
    group,
    ...parts,
    /** 0 a pumpkin, 1 with wheels, 2 with windows, 3 whole. In between it swells. */
    grow(k) {
      grown = k;
      const s = Math.max(0, Math.min(1, k / 3));
      parts.body.scale.setScalar(0.55 + 0.45 * s);
      parts.body.position.y = 0.02 + 0.14 * Math.min(1, k);
      const part = (bone, from) => {
        const t = Math.max(0, Math.min(1, k - from));
        show(bone, t > 0.02);
        if (t > 0.02) bone.scale.setScalar(t < 1 ? t * (1 + Math.sin(t * Math.PI) * 0.35) : 1);
      };
      parts.wheels.forEach((w) => part(w, 0.05));
      // The face is there from the start, for the child cut it in the pumpkin.
      part(parts.roof, 1.5);
      part(parts.windows, 1.4);
      show(parts.rider, k > 1.4 && riding);
      part(parts.door, 2);
      part(parts.lamps, 2.3);
    },
    get grown() {
      return grown;
    },
    /** Whether she sits in it. @param {boolean} on */
    seat(on) {
      riding = on;
      show(parts.rider, on && grown > 1.4);
    },
    /** @param {number} way the distance gone, in units of the scene */
    roll(way) {
      parts.wheels.forEach((w, i) => {
        w.rotation.x = way / (COACH_SIZE * (i < 2 ? WHEEL.front : WHEEL.back));
      });
    },
    /** The door swings open, 0 shut to 1 open. */
    open(k) {
      parts.door.rotation.y = -k * 2;
    },
  };
  api.grow(3);
  return api;
}
