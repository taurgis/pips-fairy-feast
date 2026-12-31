/** @file Makes the parts and connects them. */

import './polyfills.js';
import './ui/base/index.css';
import 'pips-engine/ui/base/register.js';
import { createLoop } from 'pips-engine/app/loop.js';
import { keepStill } from 'pips-engine/input/still.js';
import { isCalm, onSystemCalm } from 'pips-engine/ui/base/calm.js';
import { countSlidTaps } from 'pips-engine/ui/base/slid-taps.js';
import { guardGhostTaps } from 'pips-engine/ui/base/ghost-taps.js';
import { guardZoom } from 'pips-engine/ui/base/zoom.js';
import { onSystemContrast } from 'pips-engine/ui/base/contrast.js';
import { createTouchMarks } from 'pips-engine/feel/touch.js';
import { wireHands } from './app/hands.js';
import { watchContext } from './app/recovery.js';
import { showStartupError } from './app/startup-error.js';
import { createState } from './app/state.js';
import { createStory } from './app/story.js';
import { createAudio } from './audio/index.js';
import { onLocale, t } from './i18n/index.js';
import { registerPwa } from './platform/pwa.js';
import { createEngine } from './render/stage/engine.js';
import { createTheatre } from './render/stage/theatre.js';
import { TALES } from './tales/index.js';
import { createBook } from './ui/book/index.js';
import { createEnd } from './ui/end/index.js';

async function start() {
  guardGhostTaps();
  guardZoom();
  countSlidTaps();
  const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('scene'));
  keepStill(canvas);
  const engine = createEngine(canvas);
  const theatre = createTheatre(engine);
  const marks = createTouchMarks({ calm: isCalm });
  const audio = createAudio();
  const tale = await TALES.red();
  let story = null;
  const state = createState({
    audio: {
      setVolumes: (volumes) => audio.setVolumes(volumes),
      setMuted: (muted) => {
        audio.setMuted(muted);
        story?.mute(muted);
      },
    },
    board: {
      setCalm: (calm) => {
        theatre.setCalm(calm);
        story?.set.setCalm(calm);
      },
      setExtraClear: (on) => engine.setExtraClear(on),
      setQuality: (quality) => engine.setQuality(quality),
    },
  }, { onApplied: () => ui.sync() });
  const end = createEnd({ again: () => story.again(), home: () => story.cover() });
  const ui = createBook(document.getElementById('ui-root'), {
    listen: () => story.start('aloud'),
    self: () => story.start('self'),
    home: () => story.cover(),
    next: () => story.next(),
    back: () => story.back(),
    play: () => story.play(),
    word: (i) => story.word(i),
  }, end);
  // Before the figures are made: they take their detail from the quality that was chosen.
  state.apply();
  story = createStory({ book: tale, theatre, ui, audio, state });
  wireHands({ canvas, story, marks, audio });
  const name = () => canvas.setAttribute('aria-label', t('book.picture'));
  onLocale(name);
  name();

  const loop = createLoop({
    beat: () => engine.beat,
    motion: () => ({ lively: true, calm: isCalm() }),
    board(dt, lively) {
      story.update(dt);
      engine.render(lively);
    },
    always() {},
    onHidden() {
      story.hide();
      audio.suspend();
    },
    onVisible: () => audio.resume(),
  });
  watchContext(canvas, { onLost: () => loop.cover('lost', true), onRestored: () => loop.cover('lost', false) });
  onSystemCalm(() => state.apply());
  onSystemContrast(() => state.apply());
  state.apply();
  story.cover();
  new window.ResizeObserver(() => {
    engine.resize();
    ui.fit();
  }).observe(canvas);
  document.fonts?.ready.then(() => ui.refit());
  loop.start();
  document.getElementById('loading')?.classList.add('is-done');
  /** @type {any} */ (window).__PIP_TEST__?.attach?.({ engine, story, state });

  // A new version waits until every window of the game is closed: the update bar comes in T10.
  registerPwa().catch((error) => console.warn('No offline support this time', error));
}

// unsupported.js has already said that this browser is too old.
if (!(/** @type {any} */ (window).__PIP_UNSUPPORTED__)) start().catch(showStartupError);
