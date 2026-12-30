/** @file The import rules of docs/architecture.md section 3, from pips-engine, and what only this game asks. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { importRules, importsOf } from 'pips-engine/testing/code-rules.js';
import { filesIn, repo, root } from '../helpers/files.mjs';

/** What each part of src/ may import, besides itself. main.js, app/ and tales/index.js may import everything. */
const SHARED = ['core/', 'i18n/', 'shared/', 'contracts.js'];

importRules({
  repo,
  table: {
    folders: ['ui', 'tales'],
    free: (path) => path === 'main.js' || path === 'tales/index.js' || path.startsWith('app/'),
    rules: {
      core: [], shared: [], i18n: ['contracts.js'], render: SHARED, audio: SHARED, platform: SHARED,
      ui: ['ui/base/', ...SHARED],
      // A tale uses the stage and the figures that every tale shares, never another tale.
      tales: ['render/', ...SHARED],
    },
    packages: {
      core: [],
      i18n: ['pips-engine/i18n/'],
      shared: ['pips-engine/look/pace.js', 'pips-engine/platform/', 'pips-engine/ui/settings/choices.js'],
      audio: ['pips-engine/audio/'],
      render: ['three', 'pips-engine/'],
      tales: ['three', 'pips-engine/'],
      platform: ['pips-engine/platform/', 'virtual:pwa-register'],
      ui: ['pips-engine/ui/'],
    },
  },
  examples: [
    ['src/core/reader.js', ['three', '../i18n/index.js', './clock.js'], ['three', '../i18n/index.js']],
    ['src/shared/settings.js', ['../core/reader.js', 'three'], ['../core/reader.js', 'three']],
    ['src/i18n/index.js', ['../core/reader.js'], ['../core/reader.js']],
    ['src/render/stage/stage.js', ['../../audio/voice.js', '../figures/pip.js', 'three'], ['../../audio/voice.js']],
    ['src/audio/voice.js', ['../render/stage/stage.js', '../platform/store.js'], ['../render/stage/stage.js', '../platform/store.js']],
    ['src/platform/store.js', ['../render/stage/stage.js', '../audio/voice.js'], ['../render/stage/stage.js', '../audio/voice.js']],
    ['src/ui/book/index.js', ['../../tales/index.js', '../../render/stage/stage.js'], ['../../tales/index.js', '../../render/stage/stage.js']],
    ['src/tales/red/places.js', ['../pigs/tale.js', '../../render/stage/light.js', '../../audio/voice.js'], ['../pigs/tale.js', '../../audio/voice.js']],
    ['src/contracts.js', ['./core/reader.js'], ['./core/reader.js']],
  ],
  pure: ['core', 'shared'],
  features: { home: 'start', book: 'book', end: 'end', wood: 'wood', prompts: 'prompt', settings: 'settings' },
});

const source = (file) => readFileSync(join(root, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/[^\n]*/g, '$1');

/** A file that reaches into a tale from outside it. Only tales/index.js may, and it says `import()`. */
const reaches = (file, specifiers) => (file === 'src/tales/index.js' ? [] : specifiers.filter((specifier) => {
  if (!specifier.startsWith('.')) return false;
  const tale = /^src\/tales\/([a-z-]+)\//.exec(posix.join(posix.dirname(file), specifier));
  return tale !== null && !file.startsWith(`src/tales/${tale[1]}/`);
}));

test('no file outside a tale imports it, but the list of tales', () => {
  const wrong = filesIn('src', ['.js']).flatMap((file) => reaches(file, importsOf(source(file))).map((s) => `${file} imports ${s}`));
  assert.deepEqual(wrong, []);
});

test('that check notices what it must refuse', () => {
  assert.deepEqual(reaches('src/main.js', ['./tales/red/tale.js', './tales/index.js']), ['./tales/red/tale.js']);
  assert.deepEqual(reaches('src/app/screens.js', ['../tales/red/tale.js']), ['../tales/red/tale.js']);
  assert.deepEqual(reaches('src/tales/pigs/tale.js', ['../red/tale.js', './text.js']), ['../red/tale.js']);
  assert.deepEqual(reaches('src/tales/index.js', ['./red/index.js']), []);
});

test('only platform/store.js takes the engine\'s store, and nothing takes a key out', () => {
  const files = filesIn('src', ['.js']);
  assert.deepEqual(files.filter((file) => importsOf(source(file)).includes('pips-engine/platform/store.js')), ['src/platform/store.js']);
  assert.deepEqual(files.filter((file) => /torage\??\.removeItem\s*\(/.test(source(file))), []);
});
