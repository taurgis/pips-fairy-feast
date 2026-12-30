/** @file The save: odd things in it, and what starting again keeps. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { installBrowser } from 'pips-engine/testing/fake-browser.js';
import { exportSave, importSave, loadStore, resetProgress, sanitize, saveStore } from '../../src/platform/store.js';

const KEY = 'pip-fairy-feast.v1';

test('a first visit has read nothing, reads aloud and makes no sound yet', () => {
  installBrowser();
  const save = loadStore();
  assert.deepEqual([save.read, save.at, save.way, save.face, save.muted], [[], null, 'aloud', [], true]);
});

test('a save with odd things in it comes out whole', () => {
  const odd = {
    read: ['red', 'red', 7, null, 'Not A Tale', 'x'.repeat(40), 'pigs'],
    at: { tale: 'bears', page: 3.5 },
    way: 'shout',
    face: [1, 2, 3, 4, 5, 6, 7, 8, 9],
    calm: 'yes',
    playLog: 'nothing',
  };
  const save = sanitize(odd);
  assert.deepEqual(save.read, ['red', 'pigs']);
  assert.equal(save.at, null);
  assert.equal(save.way, 'aloud');
  assert.deepEqual(save.face, []);
  assert.equal(save.calm, false);
  assert.deepEqual(sanitize(save), save, 'twice is the same');
  for (const input of [null, 42, 'text', [], { read: 'red', at: 'red' }]) assert.deepEqual(sanitize(input).read, []);
});

test('a good page to go back to, a way and a face are kept', () => {
  const save = sanitize({ at: { tale: 'cake', page: 7 }, way: 'evening', face: [1, 2, 3] });
  assert.deepEqual([save.at, save.way, save.face], [{ tale: 'cake', page: 7 }, 'evening', [1, 2, 3]]);
  assert.equal(sanitize({ at: { tale: 'cake', page: -1 } }).at, null);
  assert.equal(sanitize({ at: { tale: 'Cake', page: 1 } }).at, null);
});

test('a damaged save falls back on the backup, and a copy goes out and comes in', () => {
  installBrowser();
  const storage = window.localStorage;
  assert.equal(saveStore(sanitize({ read: ['red'] })), true);
  assert.equal(saveStore(sanitize({ read: ['red', 'pigs'] })), true);
  storage.setItem(KEY, '{"half');
  assert.deepEqual(loadStore().read, ['red'], 'the backup');
  const copy = exportSave(sanitize({ read: ['bears'] }));
  assert.equal(importSave(copy).status, 'ok');
  assert.deepEqual(loadStore().read, ['bears']);
  assert.equal(importSave('{"game":"pips-post"}').status, 'invalid');
});

test('starting again empties what was read, not the grown-up\'s choices', () => {
  installBrowser();
  const before = sanitize({ read: ['red'], at: { tale: 'pigs', page: 2 }, face: [1], way: 'self', calm: true });
  const after = resetProgress(before);
  assert.deepEqual([after.read, after.at, after.face, after.way, after.calm], [[], null, [], 'self', true]);
});
