/**
 * @file The land round a tale, painted as the wood is: grass in light and shade, a path, trees with their
 * shade under them, bushes and flowers, and hills or deep wood far off. Everything here stands still or only
 * sways, and is eight meshes at most, whatever grows on it. Until the pictures have come it is a plain meadow.
 */

import {
  BufferAttribute, BufferGeometry, CatmullRomCurve3, Group, Mesh, RepeatWrapping, ShaderMaterial, SphereGeometry, Vector3,
} from 'three';
import { createMotes } from 'pips-engine/look/motes.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { fetchLand, LAND_PICTURES, plants, raw, sheet } from '../pictures.js';
import { CELLS, SIZE } from '../wood/cells.js';
import { dusty, grassBlades, lush } from '../look.js';
import { backdrop } from '../scenery.js';
import { blades } from './blades.js';
import { LAND } from './cells.js';

/** What the land fades into, far off. */
const HAZE = '#cfe8c8';
/** Dust and seeds in the sun, over the part of a land that a tale plays in. */
const MOTES = { count: 34, size: 0.05, alpha: 0.9, box: [[-6, 6], [0.25, 2.3], [-4, 2.2]] };
/** How large one picture of grass is on the ground, and of the path along its length. */
const TILE = 7.5;
const PACE = 5;
/** How high each plant is at size 1. */
const HIGH = {
  oak: 4.4, beech: 4.7, lime: 4.2, blue: 4.5, birch: 4.6, apple: 3.4, fir: 4.6, fir2: 3.4, bush: 1.15, bush2: 1.15, roses: 1.15,
  fern: 0.85, grass: 0.34, daisy: 0.46, pinks: 0.46, blues: 0.46, bells: 0.95, toads: 0.42, rocks: 0.5, log: 0.7, reeds: 0.9,
  trunk: 7.4, trunk2: 7.2, verge: 0.8, canopy: 3.1,
};
const TREES = ['oak', 'beech', 'lime', 'birch', 'blue'];
const BUSHES = ['bush', 'roses', 'bush2'];
const FLOWERS = ['daisy', 'pinks', 'grass', 'blues', 'grass', 'grass'];

/** @typedef {[number, number, number, string?, number?]} Plant where it stands, x and z, how large, which it is, and how high its foot is */
/**
 * @typedef {object} LandOptions
 * @property {'hills'|'deep'} [far] what is seen far off
 * @property {number} [side] how far the grass goes to either side, for a road longer than a picture
 * @property {Plant[]} [trees] @property {Plant[]} [bushes] @property {Plant[]} [more]
 * @property {number[][]} [path] @property {number} [wide] how wide the path is
 * @property {number} [grass] how many tufts and flowers
 * @property {[number, number, number, number][]} [free] where nothing grows: x, z, and how far to the side and in depth
 * @property {[number, number, number, number, boolean?][]} [boughs] leaves that hang into the picture: x, how high their foot, z, how large, turned round
 * @property {[number, number, number, number, number, number][]} [knolls] small hills of grass: their middle, and how far they reach along x, y and z
 * @property {'day'|'dawn'|'night'} [light] what it starts with
 * @property {number} [long] for a road that comes towards the child: how far down it goes. What is far off is then in \`still\`, not in \`group\`
 * @property {[number, number, number][]} [shade] shade of what is no plant, such as a house: x, z, how wide
 * @property {[number, number, number, number][]} [mown] where no blade of grass grows, such as a floor or bare
 *   earth: x, z, and half its width and depth
 * @property {boolean} [crowded] a place with so much on it that it has fewer blades, and none on Balanced
 */

/** The sky from the hills up, what the land fades into, and the colour of the light. */
const LIGHTS = {
  day: { sky: ['#f2f5dc', '#c4e8f2', '#8accf0', '#58aee6'], haze: HAZE, tint: '#ffffff' },
  dawn: { sky: ['#ffd9a8', '#fbc7a6', '#cfc6dc', '#8fb2dc'], haze: '#f6d3b4', tint: '#ffe6d2' },
  night: { sky: ['#6b76a8', '#3f5590', '#243b6e', '#152348'], haze: '#4a5d96', tint: '#6f86c4' },
};

/** How long evening takes to fall, in seconds. */
const DRIFT = 1.8;

/** How much of one sky lies over another: whole, it is drawn as solid as ever. */
function see(sky, much) {
  const through = much < 1;
  if (sky.material.transparent !== through) Object.assign(sky.material, { transparent: through, needsUpdate: true });
  sky.material.opacity = much;
  sky.renderOrder = through ? -4.9 : -5;
}

/** Numbers that look like chance and are the same every time. */
function chances(seed) {
  let at = seed;
  return (a = 0, b = 1) => {
    at = (at * 16807) % 2147483647;
    return a + (b - a) * (at / 2147483647);
  };
}

/** Flat pictures that stand upright, or lie on the ground, as one shape. */
function quads(list) {
  const at = [];
  const uv = [];
  const more = [];
  const index = [];
  list.forEach(({ cell: [cx, cy, cw, ch], corners, haze = 0, sway = 0, phase = 0, flip = false }, n) => {
    const [l, r] = flip ? [cx + cw - 1.5, cx + 1.5] : [cx + 1.5, cx + cw - 1.5];
    const places = [[l, cy + ch - 1.5], [r, cy + ch - 1.5], [r, cy + 1.5], [l, cy + 1.5]];
    corners.forEach((corner, i) => {
      at.push(...corner);
      uv.push(places[i][0] / SIZE, 1 - places[i][1] / SIZE);
      more.push(haze, i > 1 ? sway : 0, phase, corner[2]);
    });
    index.push(n * 4, n * 4 + 1, n * 4 + 2, n * 4, n * 4 + 2, n * 4 + 3);
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  geometry.setAttribute('more', new BufferAttribute(new Float32Array(more), 4));
  geometry.setIndex(index);
  return geometry;
}

/** A plant on its foot. */
function upright([x, z, s = 1, name = 'oak', lift = 0], i, hazy = true) {
  const cell = CELLS[name] ?? LAND[name];
  const high = HIGH[name] * s;
  const half = (high * cell[2]) / cell[3] / 2;
  const low = lift - high * 0.035;
  const stiff = name === 'rocks' || name === 'log' || name === 'canopy' || name.startsWith('trunk');
  return {
    cell,
    corners: [[x - half, low, z], [x + half, low, z], [x + half, low + high, z], [x - half, low + high, z]],
    haze: hazy ? Math.min(0.55, Math.max(0, (-z - 2.5) / 12)) : 0,
    sway: stiff ? 0 : high * 0.009,
    phase: x * 0.7 + z * 0.4,
    flip: !name.startsWith('trunk') && i % 2 === 1,
  };
}

/** Grass that goes on for ever: a second, larger look at the same picture keeps the eye from finding where it repeats. */
const grassy = (map) => new ShaderMaterial({
  depthWrite: false,
  uniforms: { map: { value: map }, haze: { value: raw(HAZE) }, tint: { value: raw('#ffffff') }, bare: { value: raw('#95cd46') }, here: { value: 0 }, time: { value: 0 }, lush },
  vertexShader: 'varying vec3 at; varying float deep; void main() { at = position; vec4 p = modelMatrix * vec4( position, 1.0 ); deep = p.z; gl_Position = projectionMatrix * viewMatrix * p; }',
  fragmentShader: /* glsl */`
    uniform sampler2D map;
    uniform vec3 haze;
    uniform vec3 tint;
    uniform vec3 bare;
    uniform float here;
    uniform float time;
    uniform float lush;
    varying vec3 at;
    varying float deep;
    void main() {
      vec3 near = texture2D( map, vec2( at.x, at.z - at.y * 1.4 ) / ${TILE.toFixed(1)} ).rgb;
      vec3 wide = texture2D( map, at.zx / 31.0 + 0.37 ).rgb;
      vec3 c = mix( bare, near * ( 0.62 + wide.g * 0.52 ), here ) * tint;
      // A gust goes over it.
      c *= 1.0 + 0.13 * lush * smoothstep( 0.45, 1.0, sin( time * 0.7 - at.x * 0.55 + at.z * 0.35 + near.g * 1.5 ) );
      // A knoll catches the sun on top.
      c *= 1.0 + 0.16 * smoothstep( 0.1, 0.9, at.y ) - 0.14 * smoothstep( 0.0, 0.06, at.y ) * smoothstep( 0.4, 0.06, at.y );
      // Darker right in front, as a frame, and paler far off.
      c *= 1.0 - 0.2 * smoothstep( 1.8, 4.6, deep );
      gl_FragColor = vec4( mix( c, haze, 0.5 * smoothstep( 3.0, 14.0, - deep ) ), 1.0 );
    }`,
});

const flatPicture = (map) => new ShaderMaterial({
  transparent: true,
  depthWrite: false,
  uniforms: { map: { value: map }, tint: { value: raw('#ffffff') } },
  vertexShader: 'varying vec2 at; void main() { at = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
  fragmentShader: 'uniform sampler2D map; uniform vec3 tint; varying vec2 at; void main() { gl_FragColor = texture2D( map, at ) * vec4( tint, 1.0 ); }',
});

function floor(long, wide) {
  const geometry = new BufferGeometry();
  const [side, back] = long ? [90, -long] : [wide, -14.2];
  geometry.setAttribute('position', new BufferAttribute(new Float32Array([-side, 0, 9, side, 0, 9, side, 0, back, -side, 0, back]), 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  return geometry;
}

/** Small hills, of the same grass. */
function hills(knolls) {
  const shapes = knolls.map(([x, y, z, rx, ry, rz]) => {
    const one = new SphereGeometry(1, 40, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    one.scale(rx, ry, rz);
    one.translate(x, y, z);
    return one;
  });
  return mergeGeometries(shapes);
}

/** The path, as a ribbon with the picture along it. */
function ribbon(curve, wide) {
  const long = curve.getLength();
  const n = Math.ceil(long * 4);
  const at = [];
  const uv = [];
  const index = [];
  for (let i = 0; i <= n; i += 1) {
    const p = curve.getPointAt(i / n);
    const d = curve.getTangentAt(i / n);
    // The picture is wider than the sand on it.
    const half = wide * 1.4;
    at.push(p.x - d.z * -half, 0.004, p.z + d.x * -half, p.x + d.z * -half, 0.004, p.z - d.x * -half);
    const v = ((i / n) * long) / PACE;
    uv.push(0, v, 1, v);
    if (i < n) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(at), 3));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  geometry.setIndex(index);
  return geometry;
}

/** What is far off: three times the same picture beside itself, and clouds before it. */
function away(far, z, k) {
  const list = [];
  const [wide, high, low] = (far === 'deep' ? [30, 9.1, -0.7] : [34, 5.5, -0.75]).map((v) => v * k);
  if (far === 'hills') {
    for (const [x, y, w, name] of [[-9.5, 6.4, 6.4, 'cloud'], [3.2, 7.3, 4.6, 'cloud2'], [11.5, 5.9, 6, 'cloud'], [-17, 7.6, 4.4, 'cloud2']].map(([a, b, d, which]) => /** @type {[number, number, number, string]} */ ([a * k, b * k, d * k, which]))) {
      const [, , cw, ch] = LAND[name];
      const h = (w * ch) / cw;
      list.push({ cell: LAND[name], corners: [[x - w / 2, y, z - 1], [x + w / 2, y, z - 1], [x + w / 2, y + h, z - 1], [x - w / 2, y + h, z - 1]] });
    }
  }
  for (const i of [-1, 0, 1]) {
    const [l, r] = [i * wide - wide / 2, i * wide + wide / 2];
    list.push({ cell: LAND[far], corners: [[l, low, z], [r, low, z], [r, low + high, z], [l, low + high, z]] });
  }
  return quads(list);
}

/** @param {LandOptions} [options] */
export function createLand({ far = 'hills', trees = [], bushes = [], more = [], path = [], wide = 0.55, grass = 90, free = [], shade = [], boughs = [], knolls = [], light = 'day', long = 0, mown = [], crowded = false, side = 30 } = {}) {
  const chance = chances(4711 + trees.length * 131);
  const group = new Group();
  /** What is too far off to come nearer. */
  const still = long ? new Group() : group;
  const [wood, land, meadow, track] = LAND_PICTURES.map(sheet);
  meadow.texture.wrapS = RepeatWrapping;
  meadow.texture.wrapT = RepeatWrapping;
  track.texture.wrapT = RepeatWrapping;

  const curve = path.length ? new CatmullRomCurve3(path.map(([x, z]) => new Vector3(x, 0, z)), false, 'centripetal') : null;
  const line = curve ? curve.getSpacedPoints(60 + long * 3) : [];
  const open = (x, z) => line.every((p) => Math.hypot(p.x - x, p.z - z) > wide + 0.12) && free.every(([fx, fz, rx, rz]) => ((x - fx) / rx) ** 2 + ((z - fz) / rz) ** 2 > 1);

  const grown = [
    ...trees.map(([x, z, s, name, lift], i) => /** @type {Plant} */ ([x, z, s, name ?? TREES[i % TREES.length], lift])),
    ...bushes.map(([x, z, s, name], i) => /** @type {Plant} */ ([x, z, s, name ?? BUSHES[i % BUSHES.length]])),
    ...more,
  ];
  // Grass at the foot of every tree, so that it grows out of the ground.
  for (const [x, z, s, name] of [...grown]) {
    if (HIGH[name] < 1.1 || name === 'canopy') continue;
    const reach = HIGH[name] > 2 ? 0.34 * s * (name.startsWith('trunk') ? 2.4 : 1) : 0.6 * s;
    for (const k of [-1, -0.2, 0.75]) grown.push([x + k * reach, z + 0.04 + chance(0, 0.05), chance(0.8, 1.2), 'grass']);
  }
  for (let i = 0; i < grass; i += 1) {
    const [x, z] = [chance(-9, 9), chance(long ? 6 - long : -7.5, 3.6)];
    if (open(x, z)) grown.push([x, z, chance(0.8, 1.25), FLOWERS[i % FLOWERS.length]]);
  }
  grown.sort((a, b) => a[1] - b[1]);
  const [ofWood, ofLand] = [CELLS, LAND].map((cells) => grown.filter(([, , , name]) => cells[name]));

  const lying = [
    ...grown.filter(([, , , name]) => HIGH[name] > 1.1 && name !== 'canopy').map(([x, z, s, name]) => [x + 0.25 * s, z + 0.1, (HIGH[name] > 2 ? 3.6 : 1.7) * s]),
    ...shade,
  ].map(([x, z, w]) => {
    const d = w * 0.24;
    return { cell: LAND.dapple, corners: [[x - w / 2, 0.006, z + d], [x + w / 2, 0.006, z + d], [x + w / 2, 0.006, z - d], [x - w / 2, 0.006, z - d]] };
  });

  const ground = grassy(meadow.texture);
  const ofTheWood = plants(wood.texture, HAZE);
  const ofTheLand = plants(land.texture, HAZE);
  if (long) for (const material of [ofTheWood, ofTheLand]) material.uniforms.fade.value = [0.016, 6];
  const add = (geometry, material, order, into = group) => {
    const mesh = new Mesh(geometry, material);
    mesh.renderOrder = order;
    mesh.frustumCulled = false;
    into.add(mesh);
    return mesh;
  };
  const k = long ? 3.4 : 1;
  add(floor(long, side), ground, -3.5);
  // A road that comes towards the child is seen from too far off for single blades, and leaves the motes behind.
  const count = long ? 0 : grassBlades(crowded);
  const tufts = count ? blades(ground.uniforms, { count, chance: chances(91), line, wide, free, mown, tile: TILE }) : null;
  if (tufts) {
    tufts.renderOrder = -3.2;
    group.add(tufts);
  }
  const air = !long && dusty() ? createMotes(MOTES) : null;
  if (air) group.add(air.mesh);
  if (knolls.length) {
    // In front of what is far off, and hiding who is behind it.
    const front = ground.clone();
    front.uniforms = ground.uniforms;
    front.depthWrite = true;
    add(hills(knolls), front, 0);
  }
  const horizon = add(away(far, -14 * k, k), flatPicture(land.texture), -4, still);
  const painted = [horizon];
  if (curve) painted.push(add(ribbon(curve, wide), flatPicture(track.texture), -3));
  if (lying.length) painted.push(add(quads(lying), flatPicture(land.texture), -2.5));
  const above = boughs.map(([x, y, z, s, flip = false]) => {
    const [w, h] = [5.2 * s, 2.4 * s];
    return { cell: LAND.bough, corners: [[x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z]], haze: Math.max(0, (-z - 2) / 16), sway: -0.03, phase: x, flip };
  });
  if (ofLand.length || above.length) painted.push(add(quads([...ofLand.map((one, i) => upright(one, i, !long)), ...above].sort((a, b) => a.corners[0][2] - b.corners[0][2])), ofTheLand, 1));
  painted.push(add(quads(ofWood.map((one, i) => upright(one, i, !long))), ofTheWood, 2));

  /** Bushes of their own, that can move aside: each stands where it is said, from the middle of the clump. @param {Plant[]} list */
  const clump = (list) => {
    const own = new Group();
    painted.push(add(quads(list.map((one, i) => upright(one, i, false))), ofTheWood, 2, own));
    group.add(own);
    show();
    return own;
  };

  let night = false;
  /** The sky of each light that was asked for. */
  const skies = {};
  /** Day, dawn or night over the whole land. @param {keyof typeof LIGHTS} name */
  const turn = (name) => {
    const lit = LIGHTS[name];
    // No sun, no dust in it.
    night = name === 'night';
    if (far === 'hills' && !skies[name]) still.add(skies[name] = backdrop(70 * k, 15 * k, lit.sky, -16 * k, -1 * k));
    for (const [one, sky] of Object.entries(skies)) {
      sky.visible = one === name;
      see(sky, 1);
    }
    // The blades wear the ground's own uniforms.
    for (const material of [ground, ...painted.map((mesh) => mesh.material)]) {
      material.uniforms.tint.value = raw(lit.tint);
      if (material.uniforms.haze) material.uniforms.haze.value = raw(lit.haze);
    }
  };
  turn(light);

  /** Between two lights, `along` of the way from the first: evening does not fall in one picture. @param {keyof typeof LIGHTS} from @param {keyof typeof LIGHTS} to @param {number} along */
  const fade = (from, to, along) => {
    turn(to);
    if (along >= 1) return;
    const next = skies[to];
    turn(from);
    if (next) {
      next.visible = true;
      see(next, along);
    }
    for (const material of [ground, ...painted.map((mesh) => mesh.material)]) {
      material.uniforms.tint.value = raw(LIGHTS[from].tint).lerp(raw(LIGHTS[to].tint), along);
      if (material.uniforms.haze) material.uniforms.haze.value = raw(LIGHTS[from].haze).lerp(raw(LIGHTS[to].haze), along);
    }
  };

  /** A change of light on its way: from which, to which, and since when. @type {{ from: string, to: string, since: number } | null} */
  let drift = null;
  let shines = light;
  /** The light of now, at once. @param {keyof typeof LIGHTS} name */
  const set = (name) => {
    drift = null;
    shines = name;
    turn(name);
  };

  const show = () => {
    ground.uniforms.here.value = meadow.here ? 1 : 0;
    const here = wood.here && land.here && track.here;
    for (const mesh of painted) mesh.visible = here;
  };
  show();
  const load = () => fetchLand().then((came) => {
    show();
    return came;
  });
  load();

  return {
    group,
    still,
    load,
    clump,
    light: set,
    fade,
    /** From the light of now to this one, bit by bit. @param {keyof typeof LIGHTS} name */
    drift(name) {
      if (name !== shines) drift = { from: shines, to: name, since: -1 };
      shines = name;
    },
    update(t, calm) {
      if (drift) {
        if (drift.since < 0) drift.since = t;
        const along = Math.min(1, (t - drift.since) / DRIFT);
        fade(drift.from, drift.to, along);
        if (along === 1) drift = null;
      }
      // The quality may step down in the middle of a tale: fewer blades at once, without building anything.
      if (tufts) tufts.geometry.setDrawRange(0, grassBlades(crowded) * 3);
      if (air) {
        air.mesh.visible = dusty() && !night;
        air.update(t, { calm });
      }
      ground.uniforms.time.value = calm ? 0 : t;
      for (const material of [ofTheWood, ofTheLand]) material.uniforms.time.value = calm ? 0 : t;
    },
  };
}
