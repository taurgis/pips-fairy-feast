/**
 * @file Before the robbers' house by night: dark logs, the window they tumble through with the room behind it,
 * the door, the roof for the cock, and far off a hill where the wolf sings to the moon.
 */

import { CircleGeometry, Color, Group, InstancedMesh, Mesh, MeshBasicMaterial, MeshLambertMaterial, Object3D, PlaneGeometry } from 'three';
import { plainMaterial } from 'pips-engine/look/materials.js';
import { cloudShape } from '../../../render/cloud.js';
import { createLand } from '../../../render/land/land.js';
import { ball, flat, loop, merge, plank as block, rod, solid } from '../../../render/figures/shapes.js';
import { reseed } from '../../../render/scenery.js';
import { onRoof, shingles } from '../../../render/wood/houses/roofs.js';
import { glow } from '../things.js';
import { breakWindow } from './window.js';
import { spread } from './food.js';

/** The front of the house, its window, and where the cock stands on the ridge. */
export const HOUSE = Object.freeze({ x: 0, z: -1.5, wide: 5.2, high: 2.65 });
export const WINDOW = Object.freeze({ x: -0.85, low: 0.9, high: 2.44, wide: 2.4 });
export const RIDGE = Object.freeze([1.35, 3.41, -2.15]);
export const ROBBERS = Object.freeze([[-1.72, -2.45], [-0.85, -2.98], [0.02, -2.4]]);
/** Seen through the window they are drawn a little smaller, so that their heads are whole. */
export const ROBBER_SIZE = 0.82;
/** Where the donkey stands, beside the window, with the others on top of him. */
export const TOWER = Object.freeze({ x: 1.5, z: -0.5, turn: -1.4 });
export const HILL = Object.freeze([6.8, 2, -11.2]);
const LOGS = ['#8a5c3b', '#7a5136'];

/** The logs of the front round the window and the door. */
function front() {
  const { wide, high, z } = HOUSE;
  const inked = [];
  const holes = [[WINDOW.x - WINDOW.wide / 2, WINDOW.x + WINDOW.wide / 2, WINDOW.low, WINDOW.high], [1.4, 2.3, 0, 1.85]];
  const R = 0.11;
  for (let i = 0; i * R * 2 < high; i += 1) {
    const y = R + i * R * 2;
    let from = -wide / 2;
    const cuts = holes.filter(([, , low, top]) => y > low - R * 0.7 && y < top + R * 0.7).sort((a, b) => a[0] - b[0]);
    for (const [a, b] of [...cuts, [wide / 2, wide / 2]]) {
      if (a - from > 0.08) inked.push(rod([(from + a) / 2, y, z], R, a - from, LOGS[i % 2], { axis: 'x', sides: 10 }));
      from = Math.max(from, b);
    }
    for (const s of [-1, 1]) inked.push(rod([s * (wide / 2 + 0.04), y, z], 0.1, 0.14, '#d9b07c', { axis: 'x', sides: 10 }));
  }
  const frame = '#4a3020';
  inked.push(
    block([WINDOW.x, WINDOW.low - 0.04, z + 0.12], [WINDOW.wide + 0.3, 0.13, 0.3], frame, 0.04),
    block([WINDOW.x, WINDOW.high + 0.05, z + 0.08], [WINDOW.wide + 0.24, 0.12, 0.2], frame, 0.04),
    ...[-1, 1].map((s) => block([WINDOW.x + s * (WINDOW.wide / 2 + 0.05), (WINDOW.low + WINDOW.high) / 2, z + 0.08], [0.11, WINDOW.high - WINDOW.low + 0.1, 0.18], frame, 0.03)),
    block([1.85, 1.9, z + 0.08], [1.1, 0.13, 0.2], frame, 0.04),
  );
  return inked;
}

/** The door, on its hinge, which opens inward so that three men can run straight out of it. Planks, two
 *  bands of iron and a ring to pull it by. */
function door() {
  const g = new Group();
  const leaf = [block([-0.43, 0.92, 0], [0.86, 1.82, 0.08], '#5a3d2a', 0.08)];
  const iron = '#3a4147';
  const plain = [
    ...[-0.22, -0.43, -0.64].map((x) => flat([x, 0.92, 0.042], [0.008, 0.86, 0.002], '#3a2618')),
    ...[0.42, 1.42].map((y) => flat([-0.43, y, 0.05], [0.41, 0.05, 0.006], iron)),
    loop([-0.7, 0.9, 0.08], 0.085, 0.02, '#e8b84a'),
    ball([-0.7, 0.99, 0.06], 0.035, '#e8b84a'),
  ];
  g.add(solid(leaf, plain));
  g.position.set(2.28, 0, HOUSE.z + 0.02);
  return g;
}

/** The room that is seen through the window: a warm wall, a floor and a table full of good things. */
function within() {
  const z = HOUSE.z - 1.6;
  const back = [
    block([0, 1.35, z], [5, 2.7, 0.1], '#a8673c', 0.01),
    block([0, 0.01, HOUSE.z - 0.8], [5, 0.04, 1.6], '#8a5a32', 0.005),
    ...[-1, 1].map((s) => block([s * 2.5, 1.35, HOUSE.z - 0.8], [0.1, 2.7, 1.6], '#915a36', 0.01)),
  ];
  // Their lamp, on its chain, and a shelf with a pot.
  const iron = '#3a3236';
  const things = [
    rod([-1.15, 2.2, z + 0.2], 0.012, 0.5, iron),
    ...[1.97, 1.62].map((y) => rod([-1.15, y, z + 0.2], 0.13, 0.05, iron, { sides: 10 })),
    ball([-1.15, 1.8, z + 0.2], [0.11, 0.17, 0.11], '#ffe28a'),
    ...[-1, 1].map((s) => rod([-1.15 + s * 0.11, 1.8, z + 0.25], 0.012, 0.34, iron)),
    flat([1.1, 1.6, z + 0.07], [0.26, 0.04, 0.02], '#5a3a24'),
    flat([1.1, 1.72, z + 0.09], [0.08, 0.09, 0.02], '#c9573f'),
  ];
  return [...back, ...things];
}

/** The robbers' table, which is laid apart (food.js). */
function table() {
  const top = 0.78;
  return [
    block([0, top - 0.04, 0], [2.3, 0.09, 0.7], '#a8703f', 0.03),
    ...[-1, 1].map((s) => block([s * 0.95, top / 2 - 0.03, 0], [0.12, top - 0.08, 0.4], '#8a5a32', 0.03)),
  ].map((shape) => shape.translate(WINDOW.x, 0, HOUSE.z - 0.75));
}

/** What lies on it, full at first and eaten later: two things of which one is seen. */
function meals() {
  return [0, 2].map((eaten) => solid(spread(0.78, eaten).map((shape) => shape.translate(WINDOW.x, 0, HOUSE.z - 0.75))));
}

function roof() {
  const { wide, high, z } = HOUSE;
  const tones = ['#7d6a9c', '#8d79ad', '#6b5a8b', '#9a86b8'];
  return [
    ...shingles(wide + 0.7, high - 0.08, 1.9, tones, { rows: 6, across: 14, askew: 0.04, ridge: '#5d4e7c' }).map((shape) => shape.translate(0, 0, z - 0.65)),
    block([-1.75, 3.35, z - 0.9], [0.42, 1, 0.42], '#8f8a8a', 0.05),
    block([-1.75, 3.87, z - 0.9], [0.54, 0.12, 0.54], '#6f6a6d', 0.03),
  ];
}

/** The moon rising large behind the hill, without a face, for the wolf to stand against. */
function hillMoon() {
  const [x, y, z] = HILL;
  const object = solid([], [ball([0, 0, 0], [0.62, 0.62, 0.1], '#fff1b8', null, null, [28, 20])]);
  object.position.set(x - 0.1, y + 0.6, z - 1.3);
  object.scale.setScalar(1.7);
  return object;
}

/** The window light on the grass: the little light that they saw from their tree. */
function windowLight() {
  const m = glow();
  m.rotation.x = -Math.PI / 2;
  m.scale.set(2.4, 1.4, 1);
  m.position.set(WINDOW.x + 0.3, 0.03, HOUSE.z + 1.1);
  return m;
}

/** A round mat, flat on the threshold. */
function doormat() {
  const mat = new Mesh(new CircleGeometry(1, 20), new MeshLambertMaterial({ color: '#b4573f' }));
  mat.rotation.x = -Math.PI / 2;
  mat.scale.set(0.52, 0.34, 1);
  mat.position.set(1.85, 0.035, HOUSE.z + 0.22);
  return mat;
}

/** The window with the lamp out: dark, and low down the glow of the fire. */
function windowDark() {
  const g = new Group();
  const pane = new Mesh(new PlaneGeometry(WINDOW.wide, WINDOW.high - WINDOW.low), new MeshBasicMaterial({ color: '#10142e', transparent: true, opacity: 0.76, depthWrite: false }));
  pane.position.set(WINDOW.x, (WINDOW.low + WINDOW.high) / 2, HOUSE.z - 0.12);
  const ember = glow([1, 0.42, 0.12], 0.5);
  ember.scale.set(0.6, 0.38, 1);
  ember.position.set(WINDOW.x - 0.65, WINDOW.low + 0.3, HOUSE.z - 0.1);
  g.add(pane, ember);
  g.visible = false;
  return g;
}

/** Where `x`, `k` on the front of the roof comes to lie once the roof has its storybook shape (roofs.js, `shaped`). */
function onTile(x, k) {
  const { wide, high, z } = HOUSE;
  const y = high - 0.08;
  const [, h, d] = onRoof(y, 1.9, x, k, 0.135);
  const up = Math.max(0, Math.min(1.1, (h - y + 0.06) / 0.95));
  const narrow = 1.04 + (0.76 - 1.04) * up;
  return { at: [x * narrow, h - up * 0.1 * (1 - Math.min(1, (x / ((wide + 0.7) / 2)) ** 2)), d + z - 0.65], narrow };
}

/** Eight tiles of the roof that hop in their rows when the noise is great: the same tile, tint and all. */
function hoppers() {
  const step = (HOUSE.wide + 0.7) / 14;
  const long = (1.9 * 0.86) / 6 + 0.1;
  const tones = ['#7d6a9c', '#8d79ad', '#6b5a8b', '#9a86b8'];
  // Rows and places in the row, spread over the front.
    const picked = [[2, 2], [3, 11], [1, 4], [4, 7], [2, 9], [3, 3], [1, 12], [4, 10]];
  const spots = picked.map(([row, i]) => onTile(-(HOUSE.wide + 0.7) / 2 + (i + 0.5 - (row % 2 ? 0.5 : 0)) * step, (row + 0.6) / 6));
  // One picture for all eight, in white, and each gets its tone.
  const white = { dark: new Color(0.72, 0.72, 0.72), light: new Color(1, 1, 1) };
  const mesh = new InstancedMesh(merge([block([0, 0, 0], [step - 0.014, 0.05, long], white, 0.05)]), plainMaterial, spots.length);
  mesh.frustumCulled = false;
  mesh.visible = false;
  spots.forEach((_, i) => mesh.setColorAt(i, new Color(tones[i % 4])));
  const one = new Object3D();
  /** @param {number} t @param {number} much 0 to 1 */
  const hop = (t, much) => {
    mesh.visible = much > 0.3;
    if (much <= 0.3) return;
    spots.forEach(({ at, narrow }, i) => {
      // A hand high and back in place, each in its own time.
      const leap = Math.max(0, Math.sin(t * 12 + i * 2.3)) * (much - 0.3) * 0.2;
      one.position.set(at[0], at[1] + leap * 0.7, at[2] + leap * 0.7);
      one.scale.set(narrow, 1, 1);
      one.rotation.set(0.68 - leap * 2.5, 0, Math.sin(t * 9 + i) * leap * 1.2);
      one.updateMatrix();
      mesh.setMatrixAt(i, one.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };
  return { object: mesh, hop };
}

/** The plume from the chimney: small clouds that come out of it, turn, grow and thin away. */
function plume() {
  const many = 9;
  const mesh = new InstancedMesh(cloudShape(0.17), new MeshBasicMaterial({ color: '#e6ecf6', vertexColors: true, transparent: true, opacity: 0.38, depthWrite: false }), many);
  mesh.frustumCulled = false;
  const puff = new Object3D();
  const clouds = Array.from({ length: many }, (_, i) => ({ at: i / many }));
  /** @param {number} pace how fast it rises; below nothing it is sent back down */
  const rise = (pace) => {
    for (const [i, p] of clouds.entries()) {
      p.at = (p.at + pace) % 1;
      if (p.at < 0) p.at += 1;
      const curl = Math.sin(p.at * 5 + 1) * 0.14 * p.at;
      puff.position.set(-1.75 + curl + p.at * p.at * 0.55, 3.96 + p.at * 1.35, HOUSE.z - 0.9);
      puff.rotation.set(0, p.at * 3 + i, Math.sin(p.at * 6 + i) * 0.4);
      // One draw for all of them, so each comes and goes by its size.
      const much = Math.min(1, 0.45 + p.at * 4) * Math.sqrt(1 - p.at);
      puff.scale.setScalar((0.55 + p.at * 1.3) * much);
      puff.updateMatrix();
      mesh.setMatrixAt(i, puff.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  return { object: mesh, rise };
}

/** The house far off, its lamp out: the robbers look at a dark window. @param {number} size */
export function smallHouse(size) {
  const g = new Group();
  g.add(door(), solid([...front(), ...roof()], [block([WINDOW.x, (WINDOW.low + WINDOW.high) / 2, HOUSE.z - 0.15], [WINDOW.wide, WINDOW.high - WINDOW.low, 0.05], '#3b3048', 0.01)]));
  g.scale.setScalar(size);
  return g;
}

/** @param {import('three').PointLight} [lamp] for the light that falls out of the window */
export function yard(lamp) {
  reseed(1187);
  const g = new Group();
  const land = createLand({
    far: 'hills',
    path: [[1.85, -1.3], [1.9, -0.2], [1.2, 1], [1.8, 2.6], [1.5, 4.4]],
    wide: 0.55,
    mown: [[0, -2.3, 3, 1.1]],
    trees: [[-5.4, -3.2, 1.2, 'fir'], [-4, -6, 1.1, 'fir2'], [1.2, -6.8, 1.05, 'fir'], [-6.8, -0.6, 1.05, 'oak'], [7.9, -3, 1.1, 'fir2'], [-1.8, -7.4, 0.95, 'fir'], [9.6, -7, 1, 'fir']],
    bushes: [[-3.5, -1.3, 0.95], [3.5, -1.5, 0.85], [-5, 1.4, 0.75], [4.6, 0.8, 0.8]],
    more: [
      [-2.9, 0.2, 1, 'toads'], [3.1, 0.1, 1, 'log'], [-4.4, 3.6, 1, 'verge'], [4.4, 3.6, 1, 'verge'], [0, 4.8, 1, 'verge'],
      // What grows on the wolf's hill.
      // The hill is far off: trees stand between it and the house.
      [HILL[0] - 3.2, HILL[2] + 4.5, 0.75, 'fir'], [HILL[0] - 1.4, HILL[2] + 5.5, 0.6, 'fir2'], [HILL[0] + 2.6, HILL[2] + 4, 0.75, 'fir'],
      [HILL[0] - 1.3, HILL[2] + 1.1, 0.8, 'bush', 0.55], [HILL[0] + 1.6, HILL[2] + 1.05, 0.7, 'bush2', 0.48],
      [HILL[0] - 0.5, HILL[2] + 0.5, 0.6, 'rocks', 1.4], [HILL[0] + 0.8, HILL[2] + 1.1, 0.5, 'rocks', 0.8],
    ],
    // The wolf's hill, in the same grass as the ground: a top and two shoulders.
    knolls: [[HILL[0], 0, HILL[2], 2.2, HILL[1], 1.4], [HILL[0] - 2.1, 0, HILL[2] + 0.4, 2.2, HILL[1] * 0.6, 1.1], [HILL[0] + 2, 0, HILL[2] + 0.2, 2.4, HILL[1] * 0.45, 1.2]],
    free: [[0, -2.3, 3.1, 1.5], [0, 0, 2.6, 1.2]],
    shade: [[0, -1.3, 6]],
  });
  g.add(land.group);
  const glass = breakWindow(WINDOW, HOUSE.z + 0.04);
  const moonHill = hillMoon();
  const pool = windowLight();
  const way = door();
  const out = windowDark();
  const tiles = hoppers();
  const [full, eaten] = meals();
  // The house that stands still is drawn as one thing.
  const mat = doormat();
  g.add(solid([...front(), ...table(), ...roof()], within()), full, eaten, glass.object, moonHill, pool, way, out, tiles.object, mat);
  /** How far the door stands open, and how far it is going to. */
  let open = 0;
  let opening = 0;
  const smoke = plume();
  g.add(smoke.object);
  /** How much the house shakes, 0 to 1. */
  let shake = 0;
  let back = 0;
  return {
    group: g,
    land,
    window: glass,
    hill: moonHill,
    shake(k) {
      shake = k;
    },
    door(on = true) {
      opening = on ? 1 : 0;
    },
    /** The dog's mat, across the doorway. */
    bed(on) {
      mat.visible = on;
    },
    /** Whether the light still falls out of the window. */
    lit(on) {
      pool.visible = on;
      out.visible = !on;
    },
    /** What is left of the food on the table. */
    ate(done) {
      full.visible = !done;
      eaten.visible = done;
    },
    reset(light = 'night') {
      land.light(light);
      full.visible = true;
      eaten.visible = false;
      glass.reset();
      moonHill.visible = false;
      shake = 0;
      back = 0;
      pool.visible = light === 'night';
      out.visible = false;
      tiles.hop(0, 0);
      open = 0;
      opening = 0;
      mat.visible = false;
    },
    update(t, calm, dt) {
      land.update(t, calm);
      glass.update(dt);
      open += (opening - open) * Math.min(1, dt * 5);
      way.rotation.y = -open * 1.6;
      if (lamp && g.visible) {
        lamp.position.set(WINDOW.x + 0.9, 1.5, HOUSE.z + 1);
        lamp.intensity = pool.visible ? 2.4 : 0;
      }
      back += ((shake > 0.5 ? 1 : 0) - back) * Math.min(1, dt * 3);
      tiles.hop(t, calm ? 0 : shake);
      smoke.rise(dt * (calm ? 0.035 : 0.13) * (1 - back * 2));
      // The whole front shivers: a picture of the noise, also with the sound off.
      const j = calm ? 0 : shake * 0.06;
      for (const part of g.children) {
        if (part === land.group || part === moonHill || part === pool) continue;
        part.position.x += Math.sin(t * 47 + part.id) * j - (part.userData.shook ?? 0);
        part.userData.shook = Math.sin(t * 47 + part.id) * j;
      }
    },
  };
}
