import assert from 'node:assert/strict';
import { test } from 'node:test';

import { journey, ORDER } from '../../src/core/journey.js';

/** All 64 sets of tales that can have been read. */
const SETS = Array.from({ length: 1 << ORDER.length }, (_, bits) => ORDER.filter((_id, i) => bits & (1 << i)));

test('for every set of read tales, each house looks as its tale left it and the feast seats who was read', () => {
  assert.equal(SETS.length, 64);
  for (const read of SETS) {
    const out = journey(read);
    for (const id of ORDER) assert.equal(out.houses[id], read.includes(id) ? 'after' : 'before', `${id} with ${read}`);
    assert.deepEqual(out.feast, read);
  }
});

test('the light is at the first tale that was not read, and nowhere when all were', () => {
  for (const read of SETS) assert.equal(journey(read).light, ORDER.find((id) => !read.includes(id)) ?? null, String(read));
});

test('only a tale that can be told gets the light', () => {
  for (const read of SETS) {
    assert.equal(journey(read, ['red']).light, read.includes('red') ? null : 'red', String(read));
    assert.equal(journey(read, []).light, null);
  }
});

test('Pip carries a thing from the tale that gives it until the tale that uses it', () => {
  const given = { hanky: ['red', 'pigs'], hammer: ['pigs', 'bears'], porridge: ['bears', 'cake'] };
  for (const read of SETS) {
    const { things } = journey(read);
    for (const [thing, [from, until]] of Object.entries(given)) {
      assert.equal(things.includes(thing), read.includes(from) && !read.includes(until), `${thing} with ${read}`);
    }
    assert.equal(things.includes('pumpkin'), read.includes('cake') && !read.includes('band') && !read.includes('feast'), String(read));
    for (const thing of ['lantern', 'spoons']) assert.equal(things.includes(thing), read.includes('band') && !read.includes('feast'), String(read));
    assert.equal(new Set(things).size, things.length);
  }
});

test('the order of the save and names that nobody knows change nothing', () => {
  assert.deepEqual(journey(['pigs', 'newer', 'red']), journey(['red', 'pigs']));
});
