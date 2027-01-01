/**
 * @file Blades of grass over the painted meadow, one triangle each: the root has the colour of the ground it
 * stands on, the tip catches the sun and sways. All of them are one draw.
 */

import { BufferAttribute, BufferGeometry, DoubleSide, Mesh, ShaderMaterial } from 'three';

const TUFT = 5;

/**
 * @param {Record<string, { value: any }>} uniforms those of the ground, so that both have one light
 * @param {object} options
 * @param {number} options.count
 * @param {(a?: number, b?: number) => number} options.chance
 * @param {{ x: number, z: number }[]} options.line the middle of the path
 * @param {number} options.wide how wide the path is
 * @param {number[][]} options.free `[x, z, rx, rz]`: where the story happens, and the grass stays short
 * @param {number[][]} options.mown `[x, z, halfWide, halfDeep]`: where none grows, such as a floor or bare earth
 * @param {number} options.tile how large one picture of grass is on the ground
 */
export function blades(uniforms, { count, chance, line, wide, free, mown, tile }) {
  const at = [];
  const foot = [];
  const more = [];
  /** Thick here and thin there. */
  const thickness = (x, z) => 0.5 + 0.25 * (Math.sin(x * 1.1 + z * 0.7 + 1) + Math.sin(z * 1.9 - x * 0.6 + 2));
  for (let made = 0, tries = 0; made < count && tries < count * 6; tries += 1) {
    const x = chance(-8.5, 8.5);
    const z = 4 - chance(0, 1) ** 1.35 * 11;
    const thick = thickness(x, z);
    if (chance(0, 1) > thick * 1.15 || mown.some(([mx, mz, w, d]) => Math.abs(x - mx) < w && Math.abs(z - mz) < d)) continue;
    if (line.some((p) => Math.hypot(p.x - x, p.z - z) < wide + 0.03)) continue;
    const kept = free.some(([fx, fz, rx, rz]) => ((x - fx) / rx) ** 2 + ((z - fz) / rz) ** 2 < 1);
    const high = (kept ? 0.5 : 1) * (0.09 + 0.15 * thick);
    for (let i = 0; i < TUFT; i += 1, made += 1) {
      const [bx, bz] = [x + chance(-0.07, 0.07), z + chance(-0.03, 0.03)];
      const h = high * chance(0.6, 1.2);
      const w = 0.011 + h * 0.035;
      const lean = (bx - x) * 1.1 + chance(-0.03, 0.03);
      at.push(bx - w, 0, bz, bx + w, 0, bz, bx + lean, h, bz + 0.02);
      for (const tip of [0, 0, 1]) {
        foot.push(bx, bz);
        more.push(tip, x * 0.9 + z * 0.5);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
  geometry.setAttribute('foot', new BufferAttribute(new Float32Array(foot), 2));
  geometry.setAttribute('more', new BufferAttribute(new Float32Array(more), 2));
  const material = new ShaderMaterial({
    side: DoubleSide,
    uniforms,
    vertexShader: /* glsl */`
      attribute vec2 foot;
      attribute vec2 more;
      uniform float time;
      varying vec2 root;
      varying float k;
      varying float gust;
      void main() {
        root = foot;
        k = more.x;
        vec3 p = position;
        gust = smoothstep( 0.45, 1.0, sin( time * 0.7 - foot.x * 0.55 + foot.y * 0.35 ) );
        p.x += k * k * ( 0.05 * gust + 0.018 * sin( time * 1.6 + more.y * 3.0 ) );
        gl_Position = projectionMatrix * modelViewMatrix * vec4( p, 1.0 );
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D map;
      uniform vec3 haze;
      uniform vec3 tint;
      uniform vec3 bare;
      uniform float here;
      varying vec2 root;
      varying float k;
      varying float gust;
      void main() {
        vec3 c = mix( bare, texture2D( map, root / ${tile.toFixed(1)} ).rgb * 0.86, here );
        c = mix( c * 0.86, c * 1.18 + vec3( 0.13, 0.12, -0.02 ), k ) * tint * ( 1.0 + 0.16 * gust * k );
        c *= 1.0 - 0.2 * smoothstep( 1.8, 4.6, root.y );
        gl_FragColor = vec4( mix( c, haze, 0.5 * smoothstep( 3.0, 14.0, - root.y ) ), 1.0 );
      }`,
  });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  return mesh;
}
