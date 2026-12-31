/**
 * @file Where the wolf comes: one meadow with a house on it, of straw, of wood or of stone. On the second
 * visit the straw of the first house still lies about.
 */

import { Group, Mesh, MeshBasicMaterial, SphereGeometry } from 'three';
import { rod } from '../../../render/figures/shapes.js';
import { brickHouse, CHIMNEY } from '../houses/brick.js';
import { strawHouse } from '../houses/straw.js';
import { timberHouse } from '../houses/timber.js';
import { turnip } from '../turnip.js';
import { bush, flutterers, meadow, sky, tree } from './land.js';
import { path, reseed, rnd, still } from './parts.js';

/** Where the middle of whichever house stands. */
export const HOUSE = Object.freeze([-1.15, -0.85]);

/** Smoke that rises from the chimney of the stone house. */
function smoke(at) {
  const material = new MeshBasicMaterial({ color: '#f4f1ea', transparent: true, opacity: 0.75 });
  const puffs = [0, 1, 2].map(() => new Mesh(new SphereGeometry(0.14, 10, 8), material));
  const group = new Group();
  group.add(...puffs);
  return {
    object: group,
    update(t, calm) {
      puffs.forEach((p, i) => {
        const k = calm ? (i + 0.5) / 3 : (t * 0.22 + i / 3) % 1;
        p.position.set(at[0] + k * 0.4, at[1] + 0.1 + k * 1.1, at[2]);
        p.scale.setScalar(0.5 + Math.sin(k * Math.PI) * 0.8);
      });
    },
  };
}

export function yard() {
  reseed(451);
  const g = new Group();
  g.add(sky());
  const things = [];
  const grass = meadow(things);
  const plain = path([[-6.5, 0.3], [-3.6, 0.9], [-1.15, 0.2], [0.6, 0.9], [2.6, 1], [4.6, 0.4], [6.5, -0.8]], 0.55, '#ecd4a0');
  for (const [x, z, s] of [[-5.2, -3.6, 1.35], [-2.6, -5.6, 1.1], [1.6, -4.2, 1.25], [4.2, -3.2, 1.3], [6.6, -2, 1.2], [-7.4, -1.6, 1.15]]) things.push(...tree(x, z, s));
  for (const [x, z, s] of [[-3.6, -2.2, 0.55], [2.4, -2.4, 0.5], [3.8, -1.1, 0.4]]) things.push(...bush(x, z, s));
  g.add(still(things, [...plain, ...grass]));

  const houses = { straw: strawHouse(), wood: timberHouse(), brick: brickHouse() };
  for (const house of Object.values(houses)) {
    house.object.position.set(HOUSE[0], 0, HOUSE[1]);
    g.add(house.object);
  }
  const chimney = smoke([HOUSE[0] + CHIMNEY.x, CHIMNEY.y, HOUSE[1] + CHIMNEY.z]);
  g.add(chimney.object);
  // What is left of the first house, when the second one is visited.
  const stalks = [];
  for (let i = 0; i < 60; i += 1) {
    stalks.push(rod([rnd(-6, -2.9), 0.03 + rnd(0, 0.08), rnd(-1.4, 1.2)], 0.03, rnd(0.5, 0.8), ['#f0c14e', '#e3ae3c', '#f7d06a'][i % 3], { rot: [Math.PI / 2, 0, rnd(0, Math.PI)], sides: 5 }));
  }
  const left = still(stalks);
  g.add(left);
  const fly = flutterers();
  g.add(fly.object);
  // The big turnip by the door, the morning they brought it home.
  const harvest = turnip(0.34, 3);
  harvest.object.position.set(HOUSE[0] + 1.55, 0.3, HOUSE[1] + 0.95);
  harvest.object.rotation.set(0.2, 0, -1.25);
  g.add(harvest.object);

  return {
    group: g,
    houses,
    harvest: harvest.object,
    /** Which house stands here, and whether straw lies about. @param {'straw'|'wood'|'brick'} which */
    show(which) {
      for (const [name, house] of Object.entries(houses)) house.object.visible = name === which;
      chimney.object.visible = which === 'brick';
      left.visible = which !== 'straw';
      harvest.object.visible = false;
      houses.straw.reset();
      houses.wood.reset();
      houses.brick.laid(3);
      houses.brick.door(false, true);
    },
    update(t, calm, dt) {
      fly.update(t, calm);
      for (const house of Object.values(houses)) if (house.object.visible) house.update(dt, calm);
      if (chimney.object.visible) chimney.update(t, calm);
    },
  };
}
