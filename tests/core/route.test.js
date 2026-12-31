import assert from 'node:assert/strict';
import { test } from 'node:test';

import { route } from '../../src/core/route.js';

const points = { a: [0, 0], b: [1, 0], c: [2, 0], d: [1, 3], lone: [9, 9] };
const pieces = [['a', 'b'], ['b', 'c'], ['a', 'd'], ['d', 'c']];

test('the shortest way is taken, without the spot he stands on', () => {
  assert.deepEqual(route(points, pieces, 'a', 'c'), [[1, 0], [2, 0]]);
  assert.deepEqual(route(points, pieces, 'c', 'a'), [[1, 0], [0, 0]]);
});

test('there is nothing to walk to where he is, or to where no path goes', () => {
  assert.deepEqual(route(points, pieces, 'b', 'b'), []);
  assert.deepEqual(route(points, pieces, 'a', 'lone'), []);
});
