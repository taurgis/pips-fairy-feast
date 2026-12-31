/**
 * @file Something crawls under the rug: a patch of the same painting is lifted where it is, so that the rings of
 * the rug run over the bump.
 */

import { BufferAttribute, BufferGeometry, Mesh, ShaderMaterial, Vector3 } from 'three';
import { sheet } from '../../render/pictures.js';
import { INDOORS, SIZE } from '../../render/room/cells.js';

/** Where the painted rug lies on the floor. */
export const RUG = { x: 1.15, z: 0.75, wide: 3.7, deep: 2.3 };
/** How far the bump reaches to the sides and to the front and back, and how high it is. */
const WIDE = 0.62;
const DEEP = 0.46;
const HIGH = 0.3;
const CUTS = 18;
const LIGHT = new Vector3(-0.45, 0.8, 0.25).normalize();

export function rugBump() {
  const places = new Float32Array((CUTS + 1) * (CUTS + 1) * 3);
  const uvs = new Float32Array((CUTS + 1) * (CUTS + 1) * 2);
  const shades = new Float32Array((CUTS + 1) * (CUTS + 1));
  const index = [];
  // Rows from the far side to the near one: the near side is drawn over what it hides.
  for (let j = 0; j < CUTS; j += 1) {
    for (let i = 0; i < CUTS; i += 1) {
      const a = j * (CUTS + 1) + i;
      const b = a + CUTS + 1;
      index.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(places, 3));
  geometry.setAttribute('uv', new BufferAttribute(uvs, 2));
  geometry.setAttribute('shade', new BufferAttribute(shades, 1));
  geometry.setIndex(index);
  const painting = sheet('indoors');
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { map: { value: painting.texture } },
    vertexShader: 'attribute float shade; varying vec2 at; varying float lit; void main() { at = uv; lit = shade; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader: 'uniform sampler2D map; varying vec2 at; varying float lit; void main() { vec4 c = texture2D( map, at ); gl_FragColor = vec4( c.rgb * lit, c.a ); }',
  });
  const object = new Mesh(geometry, material);
  object.renderOrder = -2.5;
  object.frustumCulled = false;
  object.visible = false;
  const [x, y, w, h] = INDOORS.rug;
  const [left, right, top, bottom] = [(x + 1) / SIZE[0], (x + w - 1) / SIZE[0], 1 - (y + 1) / SIZE[1], 1 - (y + h - 1) / SIZE[1]];
  const within = (v) => Math.min(1, Math.max(0, v));
  const normal = new Vector3();

  return {
    object,
    /** The bump at `(px, pz)`, `heave` higher than it lies still. @param {number} px @param {number} pz @param {number} heave */
    move(px, pz, heave) {
      const high = painting.here ? HIGH * (1 + heave) : 0;
      let n = 0;
      for (let j = 0; j <= CUTS; j += 1) {
        for (let i = 0; i <= CUTS; i += 1) {
          const u = (i / CUTS) * 2 - 1;
          const v = (j / CUTS) * 2 - 1;
          const far = u * u + v * v;
          const k = Math.max(0, 1 - far);
          const vx = px + u * WIDE;
          const vz = pz + v * DEEP;
          places.set([vx, 0.013 + high * k * k, vz], n * 3);
          const ru = within((vx - RUG.x) / RUG.wide + 0.5);
          const rv = within((RUG.z + RUG.deep / 2 - vz) / RUG.deep);
          uvs.set([left + (right - left) * ru, bottom + (top - bottom) * rv], n * 2);
          // Lit from the upper left, and a soft fold where it leaves the floor.
          normal.set((high * 4 * k * u) / WIDE, 1, (high * 4 * k * v) / DEEP).normalize();
          shades[n] = (1 + 0.85 * (normal.dot(LIGHT) - LIGHT.y)) * (1 - 0.16 * Math.exp(-(((Math.sqrt(far) - 0.82) / 0.14) ** 2)));
          n += 1;
        }
      }
      for (const name of ['position', 'uv', 'shade']) geometry.attributes[name].needsUpdate = true;
    },
  };
}
