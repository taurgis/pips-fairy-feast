/**
 * @file The richer light of this game, over that of pips-engine: a tinted shade, a dark foot with the colour of the
 * ground thrown up into it, a rim of sky, and a thinner line in the figure's own colour. Here is also how much
 * grows and floats in a land on each quality: Battery saver and an old iPad go without the richer light, the
 * grass and the motes.
 */

import { describeDevice } from 'pips-engine/look/Engine.js';
import { actorInk, sceneInk } from 'pips-engine/look/materials.js';
import { isOld } from 'pips-engine/look/quality.js';
import { createRichLight } from 'pips-engine/look/rich-light.js';

/** `k` of the shade stays at 0.6 or less: stronger, and faces turn purple. */
const LIGHT = {
  shade: { cool: '#b0a2dc', warm: '#ffecca', k: 0.6 },
  ground: { bounce: '#86c24e', high: 0.36, dark: 0.45, mix: 0.14 },
  rim: { sky: '#fff3d0', k: 0.55, from: 0.6, to: 0.76 },
};
/** What the floor of a painted room throws up, in place of the grass. */
const BOARDS = '#c08a55';
const LINE = { dark: 0.085, width: 0.9 };
const BLADES = { high: 5200, balanced: 2200, saver: 0 };
/** Where so much stands that its pages are at the most a picture may hold (`docs/architecture.md`, budgets). */
const CROWDED = { high: 4400, balanced: 0, saver: 0 };

let quality = () => 'high';
/** An old iPad gets the frugal form, whatever quality it draws. */
let old = false;
const frugal = () => old || quality() === 'saver';
/** How many blades of grass a land has on this quality. @param {boolean} [crowded] */
export const grassBlades = (crowded = false) => (frugal() ? 0 : (crowded ? CROWDED : BLADES)[quality()]);
/** 1 where the painted grass may stir and catch the sun, 0 in the frugal form. Every painted material shares it. */
export const lush = { value: 1 };

/** Whether dust floats in the air on this quality. */
export const dusty = () => !frugal();

/**
 * Puts the look on everything this engine draws, now and later.
 * @template {{ preset: string, renderer: object, scene: any, compile(part?: any): Promise<unknown> }} T
 * @param {T} engine
 * @returns {T} the same engine
 */
export function lightUp(engine) {
  quality = () => engine.preset;
  old = isOld(describeDevice(engine.renderer));
  const light = createRichLight(LIGHT, { renderer: engine.renderer });
  for (const line of [actorInk, sceneInk]) {
    line.uniforms.uDark.value = LINE.dark;
    line.uniforms.uThickness.value *= LINE.width;
  }
  // A material that wears the light is slower to draw, also with all of it switched off: the frugal form
  // does not put it on at all.
  const wear = (material) => {
    if (!frugal()) light.wear(material);
  };
  let preset = '';
  let floor = LIGHT.ground.bounce;
  let indoors = false;
  const look = (child) => {
    // A room says so of itself, in `room.js`.
    if (child.userData.boards) indoors = true;
    if (Array.isArray(child.material)) child.material.forEach(wear);
    else if (child.material) wear(child.material);
  };
  // Before every picture, so that nothing is drawn once without it.
  engine.scene.onBeforeRender = () => {
    indoors = false;
    engine.scene.traverseVisible(look);
    const under = indoors ? BOARDS : LIGHT.ground.bounce;
    if (under !== floor) {
      floor = under;
      light.change({ ground: { bounce: under } });
    }
    if (engine.preset !== preset) {
      preset = engine.preset;
      light.show({ rim: !frugal() });
      lush.value = frugal() ? 0 : 1;
    }
  };
  const compile = engine.compile.bind(engine);
  engine.compile = (part = engine.scene) => compile(frugal() ? part : light.wear(part));
  return engine;
}
