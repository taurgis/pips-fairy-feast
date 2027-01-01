/**
 * @file The painted room of a tale: its wall with panels and paper, the floor of boards, and what hangs or lies
 * there. By day it is lit by its window, by night only by its lamp. `tools/wood/indoors.js` paints it; what can
 * be touched, opened or slept in is modelled, in the places of the tale itself.
 */

import { BufferAttribute, BufferGeometry, Color, Group, Mesh, RepeatWrapping, ShaderMaterial, Vector4 } from 'three';
import { fetchRoom, raw, sheet } from '../pictures.js';
import { INDOORS, SIZE } from './cells.js';

/** How wide one picture of the walls and the floor is, and how high that of each wall. */
const WIDE = 4;
const HIGH = { wall: 6, lime: 4 };
const NIGHT = '#6f6596';

/**
 * @typedef {object} RoomOptions
 * @property {number} back where the back wall stands
 * @property {'wall' | 'lime'} [paper] roses above panels, or lime on bricks
 * @property {number} [left] @property {number} [right] @property {number} [front] @property {number} [tall] where it ends
 * @property {boolean} [open] it stands cut open in the land: it then hides what is behind it
 * @property {number} [scale] how large its boards and paper are
 * @property {[string, number, number, number, number?][]} [hung] on the wall: `[name, x, y, wide, z?]`, y of its middle
 * @property {[string, number, number, number, number][]} [laid] on the floor: `[name, x, z, wide, deep]`, the lowest first
 * @property {[number, number, number]} [lamp] where its light comes from
 * @property {number} [gable] how much higher the wall comes to a point in the middle, under a roof
 */

/** A shape of flat pieces: `[corners, uv]`, both from the lower left and round against the clock. */
function pieces(list) {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(list.flatMap(([corners]) => corners.flat())), 3));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(list.flatMap(([, uv]) => uv.flat())), 2));
  geometry.setIndex(list.flatMap((_, i) => [0, 1, 2, 0, 2, 3].map((n) => i * 4 + n)));
  return geometry;
}

const upright = (x, y, w, h, z) => [[x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z]];
const lying = (x, z, w, d, y) => [[x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2], [x + w / 2, y, z - d / 2], [x - w / 2, y, z - d / 2]];

function cut([x, y, w, h]) {
  const [l, r, t, b] = [(x + 1) / SIZE[0], (x + w - 1) / SIZE[0], 1 - (y + 1) / SIZE[1], 1 - (y + h - 1) / SIZE[1]];
  return [[l, b], [r, b], [r, t], [l, t]];
}

/** @param {RoomOptions} options */
export function createRoom({ back, paper: name = 'wall', left = -14, right = 14, front = 9, tall = 12, gable = 0, open = false, scale = 1, hung = [], laid = [], lamp = [0, 1.4, back + 0.8] }) {
  const group = new Group();
  // The light on who stands in it bounces off boards, not off grass (`look.js`).
  group.userData.boards = true;
  const [indoors, boards, wall] = ['indoors', 'boards', name].map(sheet);
  wall.texture.wrapS = RepeatWrapping;
  boards.texture.wrapS = RepeatWrapping;
  boards.texture.wrapT = RepeatWrapping;
  // All its pictures share one light.
  const light = { tint: { value: raw('#ffffff') }, lamp: { value: new Vector4(...lamp, 0) }, sun: { value: 1 } };
  /** @param {import('three').Texture} map @param {string} bare its colour before the picture came */
  const lit = (map, bare, clear = false) => new ShaderMaterial({
    transparent: clear,
    depthWrite: open && !clear,
    // What lies on the floor or hangs on the wall comes just before it.
    polygonOffset: open && clear,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -4,
    uniforms: { ...light, map: { value: map }, bare: { value: raw(bare) }, here: { value: 0 } },
    vertexShader: 'varying vec2 at; varying vec3 place; void main() { at = uv; vec4 p = modelMatrix * vec4( position, 1.0 ); place = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: /* glsl */`
      uniform sampler2D map;
      uniform vec3 tint;
      uniform vec3 bare;
      uniform vec4 lamp;
      uniform float here;
      varying vec2 at;
      varying vec3 place;
      void main() {
        vec4 c = mix( vec4( bare, 1.0 ), texture2D( map, at ), here );
        vec3 away = place - lamp.xyz;
        float near = lamp.w / ( 1.0 + dot( away, away ) * 0.55 );
        gl_FragColor = vec4( c.rgb * ( tint + vec3( 0.72, 0.5, 0.2 ) * near ), c.a );
      }`,
  });
  /** @type {any[]} */
  const loose = [];
  const add = (list, material, order) => {
    const mesh = new Mesh(pieces(list), material);
    mesh.renderOrder = order;
    mesh.frustumCulled = false;
    group.add(mesh);
    return material;
  };
  const [mid, width] = [(left + right) / 2, right - left];
  const along = (x) => x / WIDE / scale;
  const up = (y) => y / HIGH[name] / scale;
  const walls = [[upright(mid, tall / 2, width, tall, back), [[along(left), 0], [along(right), 0], [along(right), up(tall)], [along(left), up(tall)]]]];
  // The gable is a piece with its two upper corners in one.
  if (gable) walls.push([[[left, tall, back], [right, tall, back], [mid, tall + gable, back], [mid, tall + gable, back]], [[along(left), up(tall)], [along(right), up(tall)], [along(mid), up(tall + gable)], [along(mid), up(tall + gable)]]]);
  const paper = add(walls, lit(wall.texture, '#f6e2bb'), open ? 0 : -4);
  const deep = front - back;
  const floor = add([[lying(mid, back + deep / 2, width, deep, 0), [[along(left), 0], [along(right), 0], [along(right), along(deep)], [along(left), along(deep)]]]], lit(boards.texture, '#c18a58'), open ? 0 : -3.5);
  const things = [];
  const quads = (list, order) => {
    const material = lit(indoors.texture, '#ffffff', true);
    things.push(add(list, material, order));
    return group.children[group.children.length - 1];
  };
  // The sun lies apart: it goes when it gets dark.
  const isSun = ([name]) => name === 'sun';
  const height = (i) => 0.003 + i * 0.002;
  const low = laid.filter((one) => !isSun(one));
  if (low.length) quads(low.map(([name, x, z, w, d], i) => [lying(x, z, w, d, height(i)), cut(INDOORS[name])]), -3);
  const suns = laid.filter(isSun);
  const sunny = suns.length ? quads(suns.map(([name, x, z, w, d]) => [lying(x, z, w, d, 0.016), cut(INDOORS[name])]), -2.6) : null;
  const pictures = hung.length
    ? quads(hung.map(([name, x, y, w, z = back + 0.03]) => {
      const [, , cw, ch] = INDOORS[name];
      return [upright(x, y, w, (w * ch) / cw, z), cut(INDOORS[name])];
    }), -2.8)
    : null;

  let dark = 0;
  const show = () => {
    paper.uniforms.here.value = wall.here ? 1 : 0;
    floor.uniforms.here.value = boards.here ? 1 : 0;
    for (const material of things) {
      material.uniforms.here.value = 1;
      material.visible = indoors.here;
    }
    for (const mesh of loose) mesh.visible = indoors.here;
    if (sunny) sunny.visible = dark < 0.5;
  };
  const load = () => fetchRoom().then((came) => {
    show();
    return came;
  });
  const [day, night] = [raw('#ffffff'), raw(NIGHT)];
  const tint = new Color();
  show();
  load();
  return {
    group,
    load,
    /**
     * A painted thing on something that moves, such as a door, at each of these places.
     * @param {string} name @param {number} w @param {[number, number][]} places
     */
    decal(name, w, places) {
      const [, , cw, ch] = INDOORS[name];
      const material = lit(indoors.texture, '#ffffff', true);
      material.uniforms.here.value = 1;
      const mesh = new Mesh(pieces(places.map(([x, y]) => [upright(x, y, w, (w * ch) / cw, 0), cut(INDOORS[name])])), material);
      mesh.renderOrder = 1;
      mesh.visible = indoors.here;
      loose.push(mesh);
      return mesh;
    },
    /** What hangs on the wall is there, or taken down. @param {boolean} on */
    walls(on) {
      if (pictures) pictures.visible = on;
    },
    /** @param {number} night from 0, day, to 1 @param {number} lampOn how bright the lamp burns, 0 to 1 */
    light(nightNow, lampOn) {
      dark = nightNow;
      light.tint.value = tint.copy(day).lerp(night, dark);
      light.lamp.value.w = lampOn;
      if (sunny) sunny.visible = dark < 0.5;
    },
  };
}
