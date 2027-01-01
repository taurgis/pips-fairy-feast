/**
 * @file The painted pictures of the wood and of the tales: how they are fetched, and how a flat picture of a
 * plant is drawn. `tools/wood` paints them.
 */

import {
  AdditiveBlending, BufferAttribute, BufferGeometry, Color, ImageLoader, LinearFilter, LinearMipmapLinearFilter, Mesh, NoColorSpace, ShaderMaterial, Texture,
} from 'three';
import { lush } from './look.js';

const ADDRESS = `${import.meta.env?.BASE_URL ?? '/'}wood/`;

const all = new Map();

/** One painted picture, the same for all who ask: fetched once, and again after a fetch that failed. */
export function sheet(name) {
  if (!all.has(name)) all.set(name, make(name));
  return all.get(name);
}

function make(name) {
  const texture = new Texture();
  texture.colorSpace = NoColorSpace;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.anisotropy = 4;
  let coming = null;
  return {
    texture,
    get here() {
      return Boolean(texture.image);
    },
    /** @returns {Promise<boolean>} whether it is here now */
    fetch() {
      // The tests play a tale without a page: there is nothing to fetch a picture into.
      if (typeof document === 'undefined') return Promise.resolve(false);
      coming ??= new Promise((resolve) => {
        new ImageLoader().load(`${ADDRESS}${name}.webp`, (image) => {
          texture.image = image;
          texture.needsUpdate = true;
          resolve(true);
        }, undefined, () => {
          coming = null;
          resolve(false);
        });
      });
      return coming;
    },
  };
}

/** What the land round a tale is painted with (land/land.js). */
export const LAND_PICTURES = Object.freeze(['things', 'land', 'meadow', 'track']);

/** What a room in a tale is painted with (room/room.js). */
export const ROOM_PICTURES = Object.freeze(['indoors', 'boards', 'wall', 'lime']);

const fetchAll = (names) => Promise.all(names.map((name) => sheet(name).fetch())).then((came) => came.every(Boolean));
/** Fetches the pictures of the land or of a room. They never reject: without them there is a plain meadow, or a plain wall. */
export const fetchLand = () => fetchAll(LAND_PICTURES);
export const fetchRoom = () => fetchAll(ROOM_PICTURES);

/** A colour as it was painted. @param {string} hex */
export const raw = (hex) => {
  const colour = new Color(hex);
  colour.convertLinearToSRGB();
  return colour;
};

/**
 * Wind in the tops, the haze of what is far off, and clean edges. `fade` is for plants that come nearer: how
 * much haze each metre brings, and from how far off.
 */
export const plants = (map, haze) => new ShaderMaterial({
  transparent: true,
  uniforms: { map: { value: map }, haze: { value: raw(haze) }, time: { value: 0 }, wind: { value: 1 }, fade: { value: [0, 0] }, tint: { value: raw('#ffffff') }, lush },
  vertexShader: /* glsl */`
    attribute vec4 more;
    uniform float time;
    uniform float wind;
    uniform vec2 fade;
    varying vec2 at;
    varying float far;
    varying float tip;
    varying float gust;
    void main() {
      at = uv;
      vec3 p = ( modelMatrix * vec4( position, 1.0 ) ).xyz;
      float foot = more.w + modelMatrix[3].z;
      far = clamp( more.x + fade.x * ( - foot - fade.y ), 0.0, 0.6 );
      p.x += more.y * wind * ( sin( time * 0.9 + more.z ) * 0.6 + sin( time * 1.7 + more.z * 2.3 ) * 0.4 );
      // Only the low plants sway this little: their tops catch the sun.
      tip = step( 0.0001, more.y ) * step( more.y, 0.02 );
      gust = smoothstep( 0.55, 1.0, sin( time * 0.7 - p.x * 0.55 + p.z * 0.35 ) );
      gl_Position = projectionMatrix * viewMatrix * vec4( p, 1.0 );
      // It hides and is hidden as if it stood upright on its foot, or the head of who walks behind it would
      // come out through its leaves.
      vec3 upright = cameraPosition + ( p - cameraPosition ) * ( ( foot - cameraPosition.z ) / ( p.z - cameraPosition.z ) );
      vec4 deep = projectionMatrix * viewMatrix * vec4( upright, 1.0 );
      gl_Position.z = deep.z / deep.w * gl_Position.w;
    }`,
  fragmentShader: /* glsl */`
    uniform sampler2D map;
    uniform vec3 haze;
    uniform vec3 tint;
    varying vec2 at;
    uniform float lush;
    varying float far;
    varying float tip;
    varying float gust;
    void main() {
      vec4 c = texture2D( map, at );
      if ( c.a < 0.02 ) discard;
      vec3 leaf = c.rgb + lush * vec3( 0.30, 0.24, 0.02 ) * tip * tip * ( 0.55 + 0.6 * gust ) * ( 0.35 + c.g );
      vec3 seen = mix( leaf * tint, haze, far );
      // What is far off steps back: paler and calmer than what is near.
      vec3 pale = mix( vec3( dot( seen, vec3( 0.3, 0.59, 0.11 ) ) ), seen, 0.62 );
      gl_FragColor = vec4( mix( seen, mix( pale, haze, 0.38 ), 0.7 * smoothstep( 0.02, 0.3, far ) ), c.a );
    }`,
});

/** Beams of sun that fall in between the trees, from the upper left. */
export function beams() {
  const geometry = new BufferGeometry();
  const mesh = new Mesh(geometry, new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: AdditiveBlending,
    uniforms: { time: { value: 0 } },
    vertexShader: 'attribute float seed; varying vec2 at; varying float s; void main() { at = uv; s = seed; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader: /* glsl */`
      uniform float time;
      varying vec2 at;
      varying float s;
      void main() {
        float side = smoothstep( 0.0, 0.45, at.x ) * smoothstep( 1.0, 0.55, at.x );
        float run = smoothstep( 0.0, 0.5, at.y ) * smoothstep( 1.0, 0.8, at.y );
        float k = side * run * ( 0.8 + 0.2 * sin( time * 0.35 + s * 2.1 ) );
        gl_FragColor = vec4( vec3( 1.0, 0.93, 0.62 ) * k * 0.2, 1.0 );
      }`,
  }));
  mesh.renderOrder = 8;
  mesh.frustumCulled = false;
  return {
    mesh,
    /** @param {number[][]} list `[x, z, wide, long]` of where each beam meets the ground */
    set(list, pitch) {
      const at = [];
      const uv = [];
      const seed = [];
      const index = [];
      list.forEach(([x, z, wide, long], n) => {
        const lean = -0.62 * long;
        for (const [dx, y, a, b] of [[-wide / 2, 0, 0, 0], [wide / 2, 0, 1, 0], [wide * 0.3 + lean, long, 1, 1], [-wide * 0.3 + lean, long, 0, 1]]) {
          at.push(x + dx, y * Math.cos(pitch) + 0.1, z - y * Math.sin(pitch));
          uv.push(a, b);
          seed.push(n);
        }
        index.push(n * 4, n * 4 + 1, n * 4 + 2, n * 4, n * 4 + 2, n * 4 + 3);
      });
      geometry.setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
      geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
      geometry.setAttribute('seed', new BufferAttribute(new Float32Array(seed), 1));
      geometry.setIndex(index);
    },
  };
}
