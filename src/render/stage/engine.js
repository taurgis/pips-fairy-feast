/**
 * @file Renderer, scene, camera and lights, from pips-engine. Here is only what is this game's: the light of
 * the approved trial, without a film curve.
 */

import { createEngine as engine } from 'pips-engine/look/Engine.js';

/** Warm shade: a face that turns away may not go dark. */
const GROUND_LIGHT = '#bd9f9c';

/** @param {HTMLCanvasElement} canvas */
export function createEngine(canvas) {
  const made = engine(canvas, { pace: 'auto', fresh: true });
  const sun = /** @type {any} */ (made.scene.children.find((c) => /** @type {any} */ (c).isDirectionalLight));
  const sky = /** @type {any} */ (made.scene.children.find((c) => /** @type {any} */ (c).isHemisphereLight));
  sky.groundColor.set(GROUND_LIGHT);
  sky.intensity = 1.7;
  return Object.assign(made, { sun, sky });
}
