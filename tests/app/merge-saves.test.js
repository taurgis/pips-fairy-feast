/** @file Two tabs, one save. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { installBrowser } from 'pips-engine/testing/fake-browser.js';
import { mergeSaves } from '../../src/app/merge-saves.js';
import { sanitize } from '../../src/platform/store.js';
import { newState } from '../helpers/fakes.mjs';

const save = (of) => sanitize(of);

test('tales that two tabs read are put together', () => {
  const base = save({ read: ['red'] });
  const ours = save({ read: ['red', 'pigs'] });
  const theirs = save({ read: ['red', 'bears'] });
  assert.deepEqual(mergeSaves(base, ours, theirs).read, ['red', 'bears', 'pigs']);
});

test('the rest goes to the tab that changed it, and starting again is not undone', () => {
  const base = save({ read: ['red'], way: 'aloud' });
  assert.deepEqual(mergeSaves(base, save({ read: ['red'], way: 'self' }), base).way, 'self');
  assert.deepEqual(mergeSaves(base, base, save({ read: [] })).read, []);
});

test('two open tabs that each read a tale keep both', () => {
  installBrowser();
  const first = newState({ keep: true });
  const second = newState({ keep: true });
  first.finished('red');
  second.finished('pigs');
  assert.deepEqual(first.save.read.length >= 1, true);
  assert.deepEqual([...second.save.read].sort(), ['pigs', 'red']);
  first.fresh();
  assert.deepEqual([...first.save.read].sort(), ['pigs', 'red']);
});

test('where the child stopped is kept until the tale is done', () => {
  installBrowser();
  const state = newState({ keep: true });
  state.stoppedAt('red', 4);
  assert.deepEqual(state.save.at, { tale: 'red', page: 4 });
  state.finished('red');
  assert.equal(state.save.at, null);
  state.finished('red');
  assert.deepEqual(state.save.read, ['red'], 'once');
});
