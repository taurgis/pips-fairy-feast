/**
 * Pip goes through nobody and nothing in the wood: he is walked along every way between two places, in both
 * layouts, and his skin is measured against every shape that stands there and against the wolf.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { createPip } from 'pips-engine/fox/Pip.js';
import { TRAVEL } from 'pips-engine/fox/travel-moves.js';
import { route } from '../../src/core/route.js';
import { createWolf } from '../../src/render/figures/wolf.js';
import { walker } from '../../src/render/stage/walk.js';
import { HOUSES } from '../../src/render/wood/houses/index.js';
import { LANTERN, lanternPost } from '../../src/render/wood/houses/parts.js';
import { LAYOUTS } from '../../src/render/wood/layout.js';
import { piggies } from '../../src/render/wood/piggies.js';
import { planting } from '../../src/render/wood/planting.js';

const FRAME = 1 / 30;
/** What is lower than this lies on the ground: grass, paths, a doorstep. */
const LOW = 0.12;
/** A touch of this much is not seen. */
const GRACE = 0.03;

/** A shape as something to stay out of: its box, and whether it is round. */
function solidOf(shape) {
  shape.computeBoundingBox();
  const { min, max } = shape.boundingBox;
  return { min: min.toArray(), max: max.toArray(), round: shape.userData.made?.of === 'blob' || shape.userData.made?.of === 'cyl' };
}

function inside(solid, p) {
  for (let k = 0; k < 3; k += 1) if (p[k] < solid.min[k] + GRACE || p[k] > solid.max[k] - GRACE) return false;
  if (!solid.round) return true;
  // Round in the two ways across: a ball, or a post seen from above.
  const half = (k) => (solid.max[k] - solid.min[k]) / 2 - GRACE;
  const off = (k) => (p[k] - (solid.min[k] + solid.max[k]) / 2) / half(k);
  return off(0) ** 2 + off(2) ** 2 < 1;
}

/** The skin of a figure as it is now, every `step`th point, in the world. */
function skin(figure, step) {
  const points = [];
  figure.group.updateMatrixWorld(true);
  const v = new Vector3();
  figure.group.traverse((mesh) => {
    if (!mesh.isSkinnedMesh) return;
    for (let i = 0; i < mesh.geometry.attributes.position.count; i += step) {
      mesh.getVertexPosition(i, v);
      points.push(v.applyMatrix4(mesh.matrixWorld).toArray());
    }
  });
  return points;
}

const boxOf = (points) => ({
  min: [0, 1, 2].map((k) => Math.min(...points.map((p) => p[k]))),
  max: [0, 1, 2].map((k) => Math.max(...points.map((p) => p[k]))),
});
const meet = (a, b) => [0, 1, 2].every((k) => a.min[k] <= b.max[k] && a.max[k] >= b.min[k]);

/** Everything that stands in a layout, named for the message. */
function standing(layout, name) {
  const all = [];
  const add = (what, shapes) => {
    for (const shape of shapes) {
      const solid = solidOf(shape);
      if (solid.max[1] > LOW) all.push({ name: what, ...solid });
    }
  };
  const lanterns = {};
  for (const [id, [x, z]] of Object.entries(layout.houses)) {
    for (const look of ['before', 'after']) {
      const house = HOUSES[id](look);
      lanterns[id] = house.lantern ?? LANTERN;
      const shapes = [...house.inked, ...house.plain];
      for (const shape of shapes) shape.translate(x, 0, z);
      add(`the house of ${id}`, shapes);
    }
    const post = lanternPost();
    for (const shape of post) shape.translate(x + lanterns[id][0], 0, z + lanterns[id][1]);
    add(`the lantern of ${id}`, post);
  }
  // What grows is painted flat: a tree is its trunk here, and what is small is as wide as half its picture.
  // Grass and low flowers bend aside, and mist is air.
  for (const plant of planting(layout, name)) {
    if (plant.name === 'mist' || plant.high < 0.5) continue;
    const r = plant.high > 1.3 ? plant.high * 0.07 : plant.high * 0.3;
    all.push({ name: `a ${plant.name}`, min: [plant.x - r, 0, plant.z - r], max: [plant.x + r, plant.high, plant.z + r], round: true });
  }
  const [ox, oz] = layout.owl;
  all.push({ name: 'the owl', min: [ox - 0.25, 0, oz - 0.25], max: [ox + 0.25, 1.2, oz + 0.25], round: true });
  return all;
}

/** The places he can stand. */
const PLACES = ['start', 'red', 'pigs', 'bears', 'cake', 'band', 'feast'];

for (const [name, layout] of Object.entries(LAYOUTS)) {
  test(`Pip goes through nothing on any way, ${name}`, { timeout: 600_000 }, () => {
    const wolf = createWolf({ preset: 'saver' });
    wolf.group.scale.setScalar(1.25);
    wolf.group.position.set(layout.wolf[0], 0, layout.wolf[1]);
    wolf.group.rotation.set(0, layout.wolf[2], 0);
    wolf.update(FRAME);
    const beast = boxOf(skin(wolf, 3));
    const solids = [...standing(layout, name), { name: 'the wolf', ...beast, round: false }];
    // The three pigs before their houses, as long as their tale is not read.
    const three = piggies({ calm: () => true });
    three.place(layout.houses.pigs, 'before');
    for (const [i, one] of three.all.entries()) solids.push({ name: `pig ${i + 1}`, ...boxOf(skin(one, 3)), round: false });
    const pip = createPip({ preset: 'saver', steady: true, travel: TRAVEL });
    const legs = walker(pip, { fox: true, speed: 2.7 });
    const hits = new Set();
    let walks = 0;
    for (const from of PLACES) {
      for (const to of PLACES) {
        if (from === to) continue;
        const way = route(layout.points, layout.pieces, from, to);
        assert.ok(way.length, `there is a way from ${from} to ${to}`);
        const [x, z] = layout.points[from];
        legs.put(x, z, 0.95);
        legs.go(way, 0.95, 2.7);
        walks += 1;
        for (let i = 0; i < 1200; i += 1) {
          legs.update(FRAME, false);
          pip.update(FRAME);
          // Every fifth picture: he gets 9 cm further in that time.
          if (i % 5 === 0 || !legs.going) {
            const points = skin(pip, 3);
            const own = boxOf(points);
            for (const solid of solids) {
              if (meet(own, solid) && points.some((p) => inside(solid, p))) hits.add(`${solid.name}, on the way from ${from} to ${to}`);
            }
          }
          if (!legs.going) break;
        }
        assert.ok(!legs.going, `he arrives from ${from} at ${to}`);
      }
    }
    assert.equal(walks, PLACES.length * (PLACES.length - 1));
    assert.deepEqual([...hits], []);
  });
}
