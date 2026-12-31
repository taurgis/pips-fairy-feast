/**
 * Every shape of the wood has a number at every point. A shape with a broken one is not drawn, and the
 * test that walks Pip past the houses cannot see it either.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { HOUSES } from '../../src/render/wood/houses/index.js';
import { lanternPost } from '../../src/render/wood/houses/parts.js';
import { CARRIED } from '../../src/render/wood/items.js';
import { land } from '../../src/render/wood/land.js';
import { LAYOUTS } from '../../src/render/wood/layout.js';

const broken = (shapes) => shapes.filter((shape) => !shape.attributes.position.array.every(Number.isFinite)).length;

test('every house, before and after its tale, has whole shapes', () => {
  for (const [id, make] of Object.entries(HOUSES)) {
    for (const look of /** @type {const} */ (['before', 'after'])) {
      const house = make(look);
      assert.equal(broken([...house.inked, ...house.plain]), 0, `${id}, ${look}`);
    }
  }
});

test('the lantern, the land and what Pip carries have whole shapes', () => {
  assert.equal(broken(lanternPost()), 0, 'lantern');
  for (const [name, layout] of Object.entries(LAYOUTS)) {
    const doors = Object.fromEntries(Object.entries(HOUSES).map(([id, make]) => [id, make('before').door]));
    const made = land(layout, doors);
    assert.equal(broken([...made.inked, ...made.plain]), 0, name);
  }
  assert.equal(broken(CARRIED.parts().map(([, shape]) => shape)), 0, 'carried');
});
