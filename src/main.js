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
import { watchContext } from './app/recovery.js';
import { showStartupError } from './app/startup-error.js';
import { createState } from './app/state.js';
import { registerPwa } from './platform/pwa.js';
import { createEngine } from './render/stage/engine.js';
import { createStart } from './render/stage/start.js';
import { createHomeUi } from './ui/home/index.js';

async function start() {
  guardGhostTaps();
  guardZoom();
  countSlidTaps();
  const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('scene'));
  keepStill(canvas);
  const engine = createEngine(canvas);
  const marks = createTouchMarks({ calm: isCalm });
  // Sound comes with the voice in T02.
  const audio = { setVolumes() {}, setMuted() {} };
  let stage = null;
  let home = null;
  const state = createState({
    audio,
    board: {
      setCalm: (calm) => stage.setCalm(calm),
      setExtraClear: (on) => engine.setExtraClear(on),
      setQuality: (quality) => engine.setQuality(quality),
    },
  }, { onApplied: () => home.sync() });
  stage = createStart(engine);

  const hello = () => stage.hello();
  home = createHomeUi(document.getElementById('ui-root'), { onHello: hello });
  canvas.addEventListener('pointerdown', (event) => {
    marks.ring(event.clientX, event.clientY);
    hello();
  });

  const loop = createLoop({
    beat: () => engine.beat,
    motion: () => ({ lively: stage.busy, calm: isCalm() }),
    board(dt, lively) {
      stage.update(dt);
      engine.render(lively);
    },
    always() {},
    onHidden() {},
    onVisible() {},
  });
  watchContext(canvas, { onLost: () => loop.cover('lost', true), onRestored: () => loop.cover('lost', false) });
  onSystemCalm(() => state.apply());
  onSystemContrast(() => state.apply());
  state.apply();
  new window.ResizeObserver(() => stage.fit()).observe(canvas);
  loop.start();
  document.getElementById('loading')?.classList.add('is-done');
  /** @type {any} */ (window).__PIP_TEST__?.attach?.({ engine, stage, state });

  // A new version waits until every window of the game is closed: the update bar comes in T10.
  registerPwa().catch((error) => console.warn('No offline support this time', error));
}

// unsupported.js has already said that this browser is too old.
if (!(/** @type {any} */ (window).__PIP_UNSUPPORTED__)) start().catch(showStartupError);
