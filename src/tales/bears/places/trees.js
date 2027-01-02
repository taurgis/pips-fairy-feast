/** @file The trees close by: painted like the wood behind them, and they can be made to shake. */

import { BufferAttribute, BufferGeometry, Group, Mesh } from 'three';
import { plants, raw, sheet } from '../../../render/pictures.js';
import { CELLS, SIZE } from '../../../render/wood/cells.js';

/**
 * A painted tree on its foot.
 * @param {string} name which picture @param {number} x @param {number} z @param {number} high
 */
export function nearTree(name, x, z, high) {
  const [cx, cy, cw, ch] = CELLS[name];
  const half = (high * cw) / ch / 2;
  const low = -high * 0.035;
  const corners = [[-half, 0], [half, 0], [half, high], [-half, high]];
  const uv = [[cx + 1.5, cy + ch - 1.5], [cx + cw - 1.5, cy + ch - 1.5], [cx + cw - 1.5, cy + 1.5], [cx + 1.5, cy + 1.5]];
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(corners.flatMap(([dx, y]) => [x + dx, low + y, z])), 3));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uv.flatMap(([u, v]) => [u / SIZE, 1 - v / SIZE])), 2));
  // No haze, and only the top sways.
  geometry.setAttribute('more', new BufferAttribute(new Float32Array(corners.flatMap(([, y]) => [0, y ? high * 0.009 : 0, x, z])), 4));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  const picture = sheet('things');
  const material = plants(picture.texture, '#cfe8c8');
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  // Before the low plants, so that the grass at its foot lies over it.
  mesh.renderOrder = 1.5;
  // Nothing is shown before the picture has come.
  mesh.visible = false;
  picture.fetch().then((came) => { mesh.visible = came; });
  const object = new Group();
  object.add(mesh);
  let time = x;
  return {
    object,
    /** @param {string} tint the colour of the light */
    light(tint) {
      material.uniforms.tint.value = raw(tint);
    },
    /** @param {number} dt @param {boolean} calm @param {number} shake 0 still, 1 a heavy step */
    update(dt, calm, shake) {
      time += dt * (1 + shake * 9);
      material.uniforms.time.value = time;
      material.uniforms.wind.value = calm ? 0 : 1 + shake * 5;
      // It gives a little under the step.
      object.scale.y = calm ? 1 : 1 - Math.abs(Math.sin(time * 1.4)) * shake * 0.025;
    },
  };
}
