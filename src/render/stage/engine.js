/** @file Renderer, scene, camera and lights, from pips-engine. Here is only what is this game's: where its sun stands. */

import { createEngine as engine } from 'pips-engine/look/Engine.js';
import { FILM, toneCurve } from 'pips-engine/look/tone.js';

/** The sun, what it looks at, and the box that its shadow covers. */
const BOARD = { at: [-5, 9, 11], to: [0, 0, 0], left: -6, right: 6, top: 6, bottom: -4 };

/** @param {HTMLCanvasElement} canvas */
export const createEngine = (canvas) => engine(canvas, { pace: 'auto', fresh: true, tone: toneCurve(FILM), board: BOARD });
