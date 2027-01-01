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
  'render/stage/theatre.js': ['createTheatre'],
  'audio/index.js': ['createAudio'],
  'audio/voice.js': ['createVoice'],
  'core/reader.js': ['createReader'],
  'app/story.js': ['createStory'],
  'app/hands.js': ['wireHands'],
  'app/menus.js': ['createMenus'],
  'ui/settings/index.js': ['createSettings'],
  'ui/prompts/index.js': ['createPrompts'],
  'ui/home/index.js': ['createHome'],
  'ui/book/index.js': ['createBook'],
  'ui/end/index.js': ['createEnd'],
  'i18n/index.js': ['t', 'setLocale', 'detectLocale', 'registerMessages', 'onLocale'],
};

moduleRules({ repo, modules: MODULES });
