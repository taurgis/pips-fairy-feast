/**
 * @file Where the wolf comes: one meadow with a house on it, of straw, of wood or of stone. On the second
 * visit the straw of the first house still lies about.
 */

import { Group, Mesh, MeshBasicMaterial, SphereGeometry } from 'three';
import { rod, shadow } from '../../../render/figures/shapes.js';
import { brickHouse, CHIMNEY } from '../houses/brick.js';
import { strawHouse } from '../houses/straw.js';
import { timberHouse } from '../houses/timber.js';
import { bowl, scraps } from '../soup.js';
import { createLand } from '../../../render/land/land.js';
import { flutterers } from './land.js';
import { reseed, rnd, still } from './parts.js';

/** Where the middle of whichever house stands. */
export const HOUSE = Object.freeze([-1.15, -0.85]);

/** On the sills of the stone house: left, right and in the gable. */
const SILLS = Object.freeze([[HOUSE[0] - 0.9, 0.5, HOUSE[1] + 0.76], [HOUSE[0] + 0.9, 0.5, HOUSE[1] + 0.76], [HOUSE[0] + 0.05, 1.65, HOUSE[1] + 0.76]]);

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
  const land = createLand({
    path: [[-9, 0.2], [-6.5, 0.3], [-3.6, 0.9], [-1.15, 0.5], [0.6, 0.9], [2.6, 1], [4.6, 0.4], [6.5, -0.8], [9, -2.4]],
    wide: 0.52,
    trees: [[-5.2, -3.6, 1.15], [-2.4, -5.8, 1.05, 'lime'], [1.7, -4.4, 1.1, 'beech'], [4.5, -3.4, 1.1, 'apple'], [7, -2.2, 1.05, 'oak'], [-7.6, -1.8, 1.05, 'birch'], [-0.2, -9, 1, 'fir'], [3.4, -8, 1, 'blue'], [-9.6, -5, 1.1], [9.4, -5.6, 1.1]],
    bushes: [[-3.9, -2.3, 1], [2.5, -2.6, 0.95], [4.2, -1.5, 0.85], [-6.4, -0.9, 0.9], [7.2, -0.9, 0.9]],
    more: [[5.6, -0.7, 1, 'rocks'], [-4.5, -1.6, 1, 'bells'], [1.5, -2, 1, 'daisy'], [-5.4, 1.5, 1, 'log'], [-4.4, 3.5, 1, 'verge'], [4.6, 3.5, 1, 'verge'], [-8, 3.2, 1, 'verge'], [8, 3.2, 1, 'verge']],
    free: [[HOUSE[0], HOUSE[1], 1.9, 1.3], [0.4, 1.6, 3.6, 1.3]],
    shade: [[HOUSE[0] + 0.3, HOUSE[1] + 0.2, 5]],
    crowded: true,
  });
  g.add(land.group);

  const houses = { straw: strawHouse(), wood: timberHouse(), brick: brickHouse() };
  for (const house of Object.values(houses)) {
    house.object.position.set(HOUSE[0], 0, HOUSE[1]);
    g.add(house.object);
  }
  const under = shadow(1.75, 1.05);
  under.position.set(HOUSE[0], 0.012, HOUSE[1]);
  g.add(under);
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
  // The morning they brought the turnip home: soup on the sills and what was left over before the door.
  const soup = new Group();
  const left0 = scraps();
  left0.position.set(HOUSE[0] + 1.6, 0, HOUSE[1] + 1.9);
  const bowls = SILLS.map(() => bowl());
  soup.add(left0, ...bowls);
  g.add(soup);

  return {
    group: g,
    houses,
    soup,
    bowls,
    /** Puts a bowl back on its sill. @param {number} i */
    sill: (i) => ({ x: SILLS[i][0], y: SILLS[i][1], z: SILLS[i][2] }),
    /** Which house stands here, and whether straw lies about. @param {'straw'|'wood'|'brick'} which */
    show(which) {
      for (const [name, house] of Object.entries(houses)) house.object.visible = name === which;
      chimney.object.visible = which === 'brick';
      left.visible = which !== 'straw';
      soup.visible = false;
      bowls.forEach((one, i) => {
        one.position.set(...SILLS[i]);
        one.rotation.set(0, 0, 0);
      });
      houses.straw.reset();
      houses.wood.reset();
      houses.brick.laid(3);
      houses.brick.door(false, true);
    },
    update(t, calm, dt) {
      fly.update(t, calm);
      land.update(t, calm);
      for (const house of Object.values(houses)) {
        if (!house.object.visible) continue;
        house.update(dt, calm);
        // Nothing stands there once it is blown away.
        under.visible = !house.away;
      }
      if (chimney.object.visible) chimney.update(t, calm);
    },
  };
}
