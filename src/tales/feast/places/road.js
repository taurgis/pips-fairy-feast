/**
 * @file The road through the evening wood, past everybody's house to the castle. The coach drives along it;
 * where it has passed, a window lights up.
 */

import { Group, Mesh, MeshBasicMaterial, Color } from 'three';
import { createLand } from '../../../render/land/land.js';
import { block, flat, setDetail, solid } from '../../../render/figures/shapes.js';
import { HOUSES } from '../../../render/wood/houses/index.js';
import { reseed } from '../../../render/scenery.js';
import { looker } from './lookers.js';

/** Where along the road each house stands, in the order the wood is walked. */
export const HOUSE_AT = Object.freeze({ red: 0.4, pigs: 4.6, bears: 8.8, cake: 13, band: 17.2 });
export const CASTLE_AT = 22.6;
export const ROAD_Z = 0.9;
/** Where the coach waits at the edge of the wood, and where it stops. */
export const FROM = -3.4;
export const TO = CASTLE_AT - 2.2;
const SIZE = 1.35;
const HOUSE_Z = -1.55;
const DARK = new Color('#6f8fa0');
const WARM = new Color('#ffe27a');

const trees = Array.from({ length: 22 }, (_, i) => /** @type {[number, number, number, string?]} */ ([-7 + i * 1.62, -4.4 - (i % 3) * 0.9, 0.85 + (i % 4) * 0.1]));
const bushes = Array.from({ length: 14 }, (_, i) => /** @type {[number, number, number]} */ ([-5 + i * 2.15, -2.9 - (i % 2) * 0.4, 0.8]));
/** Flowers along the road where the grass that the land sows does not reach. */
const more = Array.from({ length: 60 }, (_, i) => /** @type {[number, number, number, string]} */ ([9 + i * 0.28, i % 2 ? 2.1 + (i % 5) * 0.25 : -0.4 - (i % 3) * 0.18, 0.9, ['grass', 'daisy', 'grass', 'pinks', 'grass'][i % 5]]));

/** The lit panes of one house, as one mesh that changes colour. */
function panes(list, at) {
  const material = new MeshBasicMaterial({ color: DARK.clone(), toneMapped: false });
  const group = new Group();
  for (const [[x, y, z], [w, h]] of list) {
    const pane = flat([0, 0, 0], [0.5, 0.5, 0.03], '#ffffff');
    pane.scale(w * SIZE, h * SIZE, 1);
    const mesh = new Mesh(pane, material);
    mesh.position.set(at + x * SIZE, y * SIZE, HOUSE_Z + z * SIZE + 0.02);
    group.add(mesh);
  }
  return { group, material };
}

/** A house of the wood, set at `at`, whose windows can light up. */
function house(id, at, look) {
  const made = HOUSES[id](look);
  for (const shape of [...made.inked, ...made.plain]) {
    shape.scale(SIZE, SIZE, SIZE);
    shape.translate(at, 0, HOUSE_Z);
  }
  const lit = panes(made.panes, at);
  // Out of the middle window; a house without one has nobody to look out of it.
  const seen = made.panes[Math.floor(made.panes.length / 2)];
  const who = seen && looker(id, look === 'after', [at + seen[0][0] * SIZE, seen[0][1] * SIZE, HOUSE_Z + seen[0][2] * SIZE + 0.02], [seen[1][0] * SIZE, seen[1][1] * SIZE]);
  return { id, at, who, inked: made.inked, plain: made.plain, lit, door: [at + made.door[0] * SIZE, HOUSE_Z + made.door[1] * SIZE] };
}

/**
 * @param {import('three').PointLight} lamp
 * @param {Record<string, 'before'|'after'>} [looks] how every house looks: after its tale, or before
 * @param {'high'|'balanced'|'saver'} [preset]
 */
export function road(lamp, looks = {}, preset = 'high') {
  reseed(87);
  const land = createLand({
    far: 'deep', path: [[-9, ROAD_Z + 0.2], [-2, ROAD_Z], [6, ROAD_Z + 0.15], [14, ROAD_Z - 0.05], [20, ROAD_Z], [26, ROAD_Z - 0.3], [31, ROAD_Z - 0.1], [37, ROAD_Z]], wide: 0.8,
    trees, bushes, more, grass: 110, side: 42,
  });
  const g = new Group();
  g.add(land.group);
  // Seven houses in a row, driven past: each with fewer faces than one alone.
  setDetail(preset === 'high' ? 'saver' : 'far');
  const houses = Object.keys(HOUSE_AT).map((id) => house(id, HOUSE_AT[id], looks[id] ?? 'after'));
  const castle = HOUSES.feast('after');
  for (const shape of [...castle.inked, ...castle.plain]) {
    shape.scale(1.6, 1.6, 1.6);
    shape.translate(CASTLE_AT, 0, HOUSE_Z - 0.6);
  }
  const posts = [];
  for (let x = -2.2; x < TO; x += 4.2) posts.push(block([x, 0.28, -0.25], [0.09, 0.56, 0.09], '#8a5a32', 0.03), block([x, 0.6, -0.25], [0.2, 0.1, 0.2], '#a9764a', 0.03));
  g.add(solid([...houses.flatMap((h) => h.inked), ...castle.inked, ...posts], [...houses.flatMap((h) => h.plain), ...castle.plain]));
  for (const h of houses) g.add(h.lit.group, ...(h.who ? [h.who.group] : []));
  setDetail(preset);
  const glow = Object.fromEntries(houses.map((h) => [h.id, { k: 0, on: false }]));
  let t = 0;
  /** Where the coach is, for who looks after it. */
  let coach = FROM;
  return {
    group: g,
    still: land.still,
    houses: houses.map(({ id, at, door }) => ({ id, at, door })),
    load: land.load,
    /** The light of one house goes on, and stays. */
    light(id) {
      if (glow[id]) glow[id].on = true;
    },
    lit: (id) => Boolean(glow[id]?.on),
    /** @param {number} x */
    watch(x) {
      coach = x;
    },
    reset() {
      land.light('night');
      for (const h of houses) {
        glow[h.id] = { k: 0, on: false };
        h.lit.material.color.copy(DARK);
        h.who?.reset();
      }
      coach = FROM;
      lamp.position.set(0, 2.6, 1.6);
    },
    update(dt, calm) {
      t += dt;
      land.update(t, calm);
      for (const h of houses) {
        const one = glow[h.id];
        if (!one.on) continue;
        one.k = Math.min(1, one.k + dt * (calm ? 10 : 3));
        h.lit.material.color.copy(DARK).lerp(WARM, one.k * (calm ? 1 : 0.9 + Math.sin(t * 2.2 + h.at) * 0.1));
        h.who?.update(dt, calm, one.k, coach);
      }
    },
  };
}
