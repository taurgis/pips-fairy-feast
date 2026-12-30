/** @file Every module of docs/architecture.md that is there keeps its interface. */
import { moduleRules } from 'pips-engine/testing/code-rules.js';
import { repo } from '../helpers/files.mjs';

const MODULES = {
  'app/merge-saves.js': ['mergeSaves'],
  'app/recovery.js': ['watchContext'],
  'app/startup-error.js': ['showStartupError'],
  'app/state.js': ['createState'],
  'platform/store.js': ['loadStore', 'readStored', 'watchStore', 'saveStore', 'exportSave', 'importSave', 'resetProgress', 'storageWorks'],
  'platform/pwa.js': ['registerPwa'],
  'render/stage/engine.js': ['createEngine'],
  'render/stage/start.js': ['createStart'],
  'ui/home/index.js': ['createHomeUi'],
  'i18n/index.js': ['t', 'setLocale', 'detectLocale', 'registerMessages', 'onLocale'],
};

moduleRules({ repo, modules: MODULES });
