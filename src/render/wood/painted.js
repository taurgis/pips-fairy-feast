/**
 * @file The painted wood: the ground as one picture, and every plant a flat picture that faces the camera,
 * all of them one mesh. The camera of the wood only ever looks down at one angle, so nobody sees that they
 * are flat. Colours are drawn as they were painted: the light is in the painting.
 */

import {
  AdditiveBlending, BufferAttribute, BufferGeometry, Color, Group, ImageLoader, LinearFilter, LinearMipmapLinearFilter, Mesh, NoColorSpace, ShaderMaterial, Texture,
} from 'three';
import { CELLS, SIZE } from './cells.js';
import { FIELD, FLOOR, HAZE } from './field.js';

const ADDRESS = `${import.meta.env?.BASE_URL ?? '/'}wood/`;

/** One painted picture: fetched once, and again after a fetch that failed. */
function sheet(name) {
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

const raw = (hex) => {
  const colour = new Color(hex);
  colour.convertLinearToSRGB();
  return colour;
};

/** Wind in the tops, the haze of what is far off, and clean edges. */
const plants = (map) => new ShaderMaterial({
  transparent: true,
  uniforms: { map: { value: map }, haze: { value: raw(HAZE) }, time: { value: 0 }, wind: { value: 1 } },
  vertexShader: /* glsl */`
    attribute vec4 more;
    uniform float time;
    uniform float wind;
    varying vec2 at;
    varying float far;
    void main() {
      at = uv;
      far = more.x;
      vec3 p = position;
      p.x += more.y * wind * ( sin( time * 0.9 + more.z ) * 0.6 + sin( time * 1.7 + more.z * 2.3 ) * 0.4 );
      gl_Position = projectionMatrix * modelViewMatrix * vec4( p, 1.0 );
      // It hides and is hidden as if it stood upright on its foot, or the head of who walks behind it would
      // come out through its leaves.
      vec3 upright = cameraPosition + ( p - cameraPosition ) * ( ( more.w - cameraPosition.z ) / ( p.z - cameraPosition.z ) );
      vec4 deep = projectionMatrix * viewMatrix * vec4( upright, 1.0 );
      gl_Position.z = deep.z / deep.w * gl_Position.w;
    }`,
  fragmentShader: /* glsl */`
    uniform sampler2D map;
    uniform vec3 haze;
    varying vec2 at;
    varying float far;
    void main() {
      vec4 c = texture2D( map, at );
      if ( c.a < 0.02 ) discard;
      gl_FragColor = vec4( mix( c.rgb, haze, far ), c.a );
    }`,
});

/**
 * @param {import('./planting.js').Plant[]} list the farthest first
 * @param {number} pitch of the camera
 */
function shapes(list, pitch) {
  const [up, back] = [Math.cos(pitch), -Math.sin(pitch)];
  const at = [];
  const uv = [];
  const more = [];
  const index = [];
  list.forEach((plant, n) => {
    const [cx, cy, cw, ch] = CELLS[plant.name];
    const half = ((plant.high * cw) / ch / 2) * (plant.wide ?? 1);
    // Its foot is a little above the lower edge of its picture.
    const low = -plant.high * (plant.name === 'mist' ? 0 : 0.045);
    const sway = plant.still ? 0 : plant.high * 0.011;
    const [l, r] = plant.flip ? [cx + cw - 1, cx + 1] : [cx + 1, cx + cw - 1];
    for (const [sx, y, px, py] of [[-1, low, l, cy + ch - 1], [1, low, r, cy + ch - 1], [1, low + plant.high, r, cy + 1], [-1, low + plant.high, l, cy + 1]]) {
      at.push(plant.x + sx * half, y * up + 0.02, plant.z + y * back);
      uv.push(px / SIZE, 1 - py / SIZE);
      more.push(plant.haze ?? 0, y > 0 ? sway : 0, plant.x * 0.7 + plant.z * 0.4, plant.z);
    }
    const a = n * 4;
    index.push(a, a + 1, a + 2, a, a + 2, a + 3);
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  geometry.setAttribute('more', new BufferAttribute(new Float32Array(more), 4));
  geometry.setIndex(index);
  return geometry;
}

/** A flat rectangle on the ground with its place on the picture. */
function plane({ x0, x1, z0, z1 }, y) {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z0]), 3));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  return geometry;
}

// What lies on the floor hides nothing: roots and the feet of houses may reach into it.
const flatGround = (map) => new ShaderMaterial({
  depthWrite: false,
  uniforms: { map: { value: map }, near: { value: raw(FLOOR) } },
  vertexShader: 'varying vec2 at; void main() { at = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
  // Towards its edges the picture runs over into the bare floor, so that no screen shows where it ends.
  fragmentShader: /* glsl */`
    uniform sampler2D map;
    uniform vec3 near;
    varying vec2 at;
    void main() {
      vec2 edge = smoothstep( vec2( 0.0 ), vec2( 0.09 ), min( at, 1.0 - at ) );
      gl_FragColor = vec4( mix( near, texture2D( map, at ).rgb, edge.x * edge.y ), 1.0 );
    }`,
});
const floor = () => new ShaderMaterial({
  depthWrite: false,
  uniforms: { near: { value: raw(FLOOR) }, haze: { value: raw(HAZE) }, from: { value: 0 } },
  vertexShader: 'varying float z; void main() { z = position.z; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
  fragmentShader: 'uniform vec3 near; uniform vec3 haze; uniform float from; varying float z; void main() { gl_FragColor = vec4( mix( near, haze, clamp( ( from - z ) / 9.0, 0.0, 0.85 ) ), 1.0 ); }',
});

/** Beams of sun that fall in between the trees, from the upper left. */
function beams() {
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

const BEAMS = {
  wide: [[-1.5, -2.2, 1.5, 9], [1.2, -1.2, 0.9, 9], [4.4, -3.4, 1.8, 9], [-6.4, 1.4, 1.2, 8], [7.6, 0.6, 1.3, 9]],
  tall: [[0.4, -2, 1.2, 9], [2.7, -3.6, 1.5, 9], [-1.4, -8.4, 1.2, 9], [2.4, -9.4, 1.3, 9]],
};

/**
 * Until a picture has come its part is left out: the floor of the wood is bare, and the houses stand on it.
 */
export function painted() {
  const group = new Group();
  const leaves = sheet('things');
  const things = plants(leaves.texture);
  const grass = new Mesh(new BufferGeometry(), things);
  grass.renderOrder = 2;
  grass.frustumCulled = false;
  const picture = new Mesh(new BufferGeometry(), flatGround(null));
  const bare = new Mesh(plane({ x0: -45, x1: 45, z0: -45, z1: 12 }, -0.02), floor());
  const light = beams();
  picture.renderOrder = -2;
  bare.renderOrder = -3;
  group.add(bare, picture, grass, light.mesh);
  grass.visible = false;
  picture.visible = false;
  const grounds = {};
  /** The ground of this layout. @type {ReturnType<typeof sheet> | null} */
  let ground = null;

  function show() {
    grass.visible = leaves.here;
    picture.visible = Boolean(ground?.here);
  }

  /** Fetches what is not here yet. @returns {Promise<boolean>} whether the wood is whole now */
  function load() {
    const wanted = [leaves, ground].filter(Boolean);
    return Promise.all(wanted.map((one) => one.fetch())).then((came) => {
      show();
      return came.every(Boolean);
    });
  }

  return {
    group,
    load,
    /** @param {'wide'|'tall'} name @param {import('./planting.js').Plant[]} list @param {number} pitch */
    set(name, list, pitch) {
      grounds[name] ??= sheet(name);
      // Only one ground at a time takes the graphics memory of a small device.
      if (ground && ground !== grounds[name]) ground.texture.dispose();
      ground = grounds[name];
      picture.material.uniforms.map.value = ground.texture;
      picture.geometry.dispose();
      picture.geometry = plane(FIELD[name], 0);
      bare.material.uniforms.from.value = FIELD[name].z0;
      grass.geometry.dispose();
      grass.geometry = shapes(list, pitch);
      light.set(BEAMS[name], pitch);
      show();
      load();
    },
    update(t, calm) {
      things.uniforms.time.value = calm ? 0 : t;
      light.mesh.material.uniforms.time.value = calm ? 0 : t;
    },
  };
}
