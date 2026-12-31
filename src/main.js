/** @file Makes the parts and connects them. */

import './polyfills.js';
import './ui/base/index.css';
import 'pips-engine/ui/base/register.js';
import { onNewSize } from 'pips-engine/app/on-new-size.js';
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
import { createLibrary } from './app/library.js';
import { createScreens } from './app/screens.js';
import { createState } from './app/state.js';
import { createAudio } from './audio/index.js';
import { registerPwa } from './platform/pwa.js';
import { createEngine } from './render/stage/engine.js';
import { createTheatre } from './render/stage/theatre.js';
import { createWood } from './render/wood/index.js';
import { TALES } from './tales/index.js';
import { createBook } from './ui/book/index.js';
import { createEnd } from './ui/end/index.js';
import { createHome } from './ui/home/index.js';
import { createWoodBar } from './ui/wood/index.js';

/** How long the loading screen may wait for the pictures of the wood, in ms. */
const WAIT_FOR_WOOD = 6000;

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
  let screens = null;
  const state = createState({
    audio: {
      setVolumes: (volumes) => audio.setVolumes(volumes),
      setMuted: (muted) => {
        audio.setMuted(muted);
        screens?.mute(muted);
      },
    },
    board: {
      setCalm: (calm) => (screens ?? theatre).setCalm(calm),
      setExtraClear: (on) => engine.setExtraClear(on),
      setQuality: (quality) => engine.setQuality(quality),
    },
  }, {
    onApplied: () => {
      book.sync();
      screens?.sync();
    },
  });
  const root = document.getElementById('ui-root');
  const end = createEnd({ wood: () => screens.toWood(), stop: () => screens.toStart() });
  const book = createBook(root, {
    home: () => screens.toWood(),
    next: () => screens.story?.next(),
    back: () => screens.story?.back(),
    play: () => screens.story?.play(),
    anew: () => screens.again(),
    word: (i) => screens.story?.word(i),
  }, end);
  // Before the figures are made: they take their detail from the quality that was chosen.
  state.apply();
  const wood = createWood(theatre, { sound: (name) => audio.sfx(name) });
  const home = createHome(root, { go: () => screens.go() });
  const bar = createWoodBar(root, TALES.map(({ id, load }) => ({ id, made: Boolean(load) })), {
    home: () => screens.toStart(),
    way: () => screens.way(),
    sound: () => screens.sound(),
    house: (id) => screens.tap(id),
  });
  // Until the worker is there, no new version can have taken over.
  let pwa = null;
  screens = createScreens({
    engine, theatre, wood, home, bar, book, audio, state,
    library: createLibrary(TALES),
    tales: TALES,
    makeRoom: () => Boolean(pwa?.makeRoom?.()),
  });
  wireHands({ canvas, screens, marks, audio });

  const loop = createLoop({
    beat: () => engine.beat,
    motion: () => ({ lively: true, calm: isCalm() }),
    board(dt, lively) {
      screens.update(dt);
      engine.render(lively);
    },
    always() {},
    onHidden() {
      screens.hide();
      audio.suspend();
    },
    onVisible: () => audio.resume(),
  });
  watchContext(canvas, { onLost: () => loop.cover('lost', true), onRestored: () => loop.cover('lost', false) });
  onSystemCalm(() => state.apply());
  onSystemContrast(() => state.apply());
  state.apply();
  screens.toStart();
  // A new size empties the canvas, and the observer comes after the frame was drawn: draw it again.
  onNewSize(canvas, () => {
    screens.resize();
    engine.render(false);
  });
  document.fonts?.ready.then(() => {
    book.refit();
    screens.resize();
  });
  loop.start();
  window.addEventListener('online', () => wood.load());
  // The first picture waits for the painted wood, but not for ever: without it the wood is bare.
  Promise.race([wood.load(), new Promise((resolve) => { window.setTimeout(resolve, WAIT_FOR_WOOD); })]).then(() => {
    engine.render(false);
    document.getElementById('loading')?.classList.add('is-done');
  });
  /** @type {any} */ (window).__PIP_TEST__?.attach?.({ engine, state, screens, wood });

  // A new version waits while a tale is told: the update bar comes in T10.
  registerPwa({ canApply: () => screens.screen !== 'tale' })
    .then((made) => {
      pwa = made;
    })
    .catch((error) => console.warn('No offline support this time', error));
}

// unsupported.js has already said that this browser is too old.
if (!(/** @type {any} */ (window).__PIP_UNSUPPORTED__)) start().catch(showStartupError);
