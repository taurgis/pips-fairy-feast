/** @file The first picture: Pip on a round green floor. He answers a tap. The wood comes in T03. */

import { Mesh } from 'three';
import { createPip } from 'pips-engine/fox/Pip.js';
import { cyl, merge } from 'pips-engine/look/geo.js';
import { plainMaterial } from 'pips-engine/look/materials.js';

/** What a tap makes him do, in turn. */
const ANSWERS = ['cheer', 'wave', 'happy'];
/** The part of the world that has to be in sight: Pip with room round him. */
const WIDE = 4.2;
const HIGH = 5;
const LOOK_AT = [0, 1.1, 0];
/** How high the camera looks from, in radians. */
const PITCH = 0.3;

/** @param {ReturnType<typeof import('./engine.js').createEngine>} engine */
export function createStart(engine) {
  const floor = new Mesh(merge([cyl({ c: [0, -0.25, 0], r: 1.9, top: 1.75, len: 0.5, sides: 48 }, '#8fcf6a')]), plainMaterial);
  floor.receiveShadow = true;
  const pip = createPip({ preset: engine.preset, chin: 0.1 });
  pip.group.traverse((node) => { node.castShadow = true; });
  engine.scene.add(floor, pip.group);
  engine.setBackground('#bfe3f2');
  let next = 0;

  /** Keeps the whole floor in sight, upright and on its side. */
  function fit() {
    engine.resize();
    const { camera } = engine;
    const half = Math.tan((camera.fov * Math.PI) / 360);
    const far = Math.max(HIGH / 2 / half, WIDE / 2 / (half * camera.aspect));
    camera.position.set(LOOK_AT[0], LOOK_AT[1] + far * Math.sin(PITCH), LOOK_AT[2] + far * Math.cos(PITCH));
    camera.lookAt(LOOK_AT[0], LOOK_AT[1], LOOK_AT[2]);
  }
  fit();

  return {
    fit,
    /** He answers. */
    hello() {
      pip.setPose(ANSWERS[next % ANSWERS.length]);
      next += 1;
    },
    get pose() { return pip.pose; },
    get busy() { return pip.busy; },
    setCalm: (calm) => pip.setCalm(calm),
    /** @param {number} dt */
    update: (dt) => pip.update(dt),
  };
}
