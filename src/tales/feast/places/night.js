/**
 * @file The wood in the evening, seen from Pip's hill: every house with its light, which goes out one after
 * the other until only the moon and the stars are left.
 */

import { AdditiveBlending, CircleGeometry, Color, Float32BufferAttribute, Group, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, SphereGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createLand } from '../../../render/land/land.js';
import { ball, flat, setDetail, solid } from '../../../render/figures/shapes.js';
import { HOUSES } from '../../../render/wood/houses/index.js';
import { reseed, rnd } from '../../../render/scenery.js';
import { zed } from '../../../render/wood/houses/parts.js';
import { faceCuts, pumpkin } from '../../../render/figures/pumpkin.js';
import { sleepers } from './sleepers.js';

/** Where each house stands, and how large it is there. Pip's own is in the middle, in front. */
export const LIGHT_AT = Object.freeze({
  red: [-4.2, -1.8, 0.85], pigs: [-2.2, -4.2, 0.8], bears: [1.9, -4.5, 0.8], cake: [4.4, -2.2, 0.85], band: [2.8, 0.4, 0.75], feast: [-0.1, -7.4, 0.75],
});
/** Where Pip curls up, and where his lantern stands, which goes out last. */
export const PIP_AT = Object.freeze([0, 0, 1.2]);
const LANTERN = Object.freeze([1.15, 0, 1.75, 0.42]);
const DARK = new Color('#3c4a70');
/** The wood behind the houses, whose tops stand against the sky: x, z and how large. */
const DEEP = Array.from({ length: 19 }, (_, i) => /** @type {[number, number, number]} */ ([-11.7 + i * 1.3 + (i % 3) * 0.2, -9.4 - (i % 2) * 1.5, 1 + (i % 4) * 0.12]));
const WARM = new Color('#ffdc72');

/** The warm windows of one house, each with a soft glow; together they are what a finger covers. */
function light(panes, x, z, s) {
  const [[px, py, pz]] = panes[0];
  const group = new Group();
  group.position.set(x + px * s, py * s, z + pz * s + 0.03);
  const material = new MeshBasicMaterial({ color: WARM.clone(), toneMapped: false });
  const glass = [];
  const round = [];
  for (const [[ax, ay, az], [w, h]] of panes) {
    const [dx, dy, dz] = [(ax - px) * s, (ay - py) * s, (az - pz) * s];
    glass.push(flat([dx, dy, dz], [0.5 * w * s, 0.5 * h * s, 0.03 * Math.max(w, h) * s], '#ffffff'));
    round.push(new SphereGeometry(1, 20, 14).scale(w * s * 1.15, h * s * 1.15, 0.1).translate(dx, dy, dz));
  }
  const halo = new Mesh(mergeGeometries(round), new MeshBasicMaterial({ color: '#ffd66a', transparent: true, opacity: 0.28, depthWrite: false, toneMapped: false }));
  group.add(new Mesh(mergeGeometries(glass), material), halo);
  return { group, material, halo };
}

/** What each light throws on the grass before it: soft in the middle, nothing at the rim, and gone with it. */
function pools(spots) {
  const geometry = new CircleGeometry(1, 24);
  const n = geometry.attributes.position.count;
  geometry.setAttribute('color', new Float32BufferAttribute(Array.from({ length: n * 3 }, (_, i) => (i < 3 ? 1 : 0)), 3));
  geometry.rotateX(-Math.PI / 2);
  const mesh = new InstancedMesh(geometry, new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false }), spots.length);
  const one = new Object3D();
  spots.forEach(([x, z, r], i) => {
    one.position.set(x, 0.03, z);
    one.scale.set(r * 1.3, 1, r);
    one.updateMatrix();
    mesh.setMatrixAt(i, one.matrix);
    mesh.setColorAt(i, new Color('#000000'));
  });
  mesh.frustumCulled = false;
  return mesh;
}

/** Pip's pumpkin lantern, with the face the child cut, and its glow. */
function lantern(face) {
  const [x, y, z, s] = LANTERN;
  const group = new Group();
  group.position.set(x, y, z);
  group.scale.setScalar(s);
  const cuts = faceCuts(face);
  const material = /** @type {Mesh} */ (cuts.children[0]).material.clone();
  for (const c of cuts.children) /** @type {Mesh} */ (c).material = material;
  const halo = new Mesh(new SphereGeometry(1, 20, 14), new MeshBasicMaterial({ color: '#ffd66a', transparent: true, opacity: 0.2, depthWrite: false, toneMapped: false }));
  halo.scale.setScalar(0.62);
  halo.position.y = 0.38;
  group.add(pumpkin(), cuts, halo);
  return { group, material, halo, at: [x, y + 0.38 * s, z] };
}

/**
 * @param {import('three').PointLight} lamp @param {{ readonly face?: readonly number[] }} [kept]
 * @param {'high'|'balanced'|'saver'} [preset]
 */
export function night(lamp, kept = {}, preset = 'high') {
  reseed(131);
  const land = createLand({
    far: 'hills', path: [[-8, 2.4], [-3, 1.2], [0, -1.2], [1.2, -3], [0, -6]], wide: 0.6, grass: 120,
    trees: [[-6.6, -3.6, 1], [-5, -6, 1.1], [-0.4, -7, 1], [4, -6.5, 1], [6.8, -3.4, 1.1], [7.5, -6, 0.9], [-8, -6, 1], ...DEEP],
    bushes: [[-3.4, -2.6, 0.8], [3.4, -3.2, 0.9], [-2.6, 0.3, 0.7], [5.4, -0.4, 0.8]],
    free: [[0, 1.3, 1.1, 0.8]],
  });
  const g = new Group();
  g.add(land.group);
  const inked = [];
  const plain = [];
  const lights = {};
  const doors = {};
  // Six houses seen from a hill: each stands small.
  setDetail(preset === 'high' ? 'saver' : 'far');
  let asleep = null;
  for (const [id, [x, z, s]] of Object.entries(LIGHT_AT)) {
    if (id === 'band') asleep = sleepers(x, z, s);
    const house = id === 'band' ? asleep.house : HOUSES[id]('after');
    for (const shape of [...house.inked, ...house.plain]) {
      shape.scale(s, s, s);
      shape.translate(x, 0, z);
    }
    inked.push(...house.inked);
    plain.push(...house.plain);
    if (house.panes.length) lights[id] = light(house.panes, x, z, s);
    doors[id] = [x, z];
  }
  setDetail(preset);
  // The moon and the stars, which were there all along and now show.
  const moon = solid([], [ball([0, 0, 0], [0.55, 0.55, 0.12], '#fff6cf', null, null, [24, 18]), flat([-0.15, 0.12, 0.12], [0.1, 0.09, 0.02], '#ece1b0'), flat([0.17, -0.1, 0.12], [0.07, 0.07, 0.02], '#ece1b0')]);
  moon.position.set(5.2, 6.6, -15);
  moon.scale.setScalar(1.6);
  g.add(moon);
  const stars = solid([], Array.from({ length: 60 }, () => flat([rnd(-15, 15), rnd(3.4, 10), -15], [0.09, 0.09, 0.01], '#fff8d8')));
  g.add(stars);
  g.add(solid(inked, plain));
  g.add(asleep.group);
  const out = {};
  const own = lantern(kept.face);
  g.add(own.group);
  const snores = new Group();
  for (const id of Object.keys(lights)) {
    g.add(lights[id].group);
    const [x, z, s] = LIGHT_AT[id];
    const zz = solid([], [...zed(0, 0, 0, 0.16), ...zed(0.2, 0.22, 0, 0.22), ...zed(0.48, 0.5, 0, 0.3)]);
    zz.position.set(x + 0.7 * s, 2 * s, z + 0.9 * s);
    zz.visible = false;
    snores.add(zz);
    out[id] = { zz, k: 1, on: true };
  }
  g.add(snores);
  out.pip = { zz: null, k: 1, on: true };
  const ids = [...Object.keys(lights), 'pip'];
  const grass = pools(ids.map((id) => {
    if (id === 'pip') return [LANTERN[0], LANTERN[2] + 0.1, 0.7];
    const [x, z, s] = LIGHT_AT[id];
    return [x, z + 1.2 * s, 1.3 * s];
  }));
  g.add(grass);
  const warm = new Color();
  /** The land's own colours by night: every light that goes out takes some of their brightness. */
  let tints = [];
  let t = 0;
  return {
    group: g,
    still: land.still,
    load: land.load,
    ids,
    /** Where this light is. @returns {number[]} */
    at: (id) => (id === 'pip' ? own.at : lights[id].group.position.toArray()),
    /** A finger covers it: it goes dim, slowly, and stays out. */
    out(id) {
      if (out[id]) out[id].on = false;
    },
    isOut: (id) => !out[id]?.on,
    reset() {
      land.light('night');
      tints = [];
      land.group.traverse((one) => {
        const tint = /** @type {any} */ (one).material?.uniforms?.tint;
        if (tint) tints.push([tint, tint.value.clone()]);
      });
      moon.visible = stars.visible = true;
      for (const id of ids) {
        Object.assign(out[id], { k: 1, on: true });
        if (out[id].zz) out[id].zz.visible = false;
      }
      asleep.lie(0);
      lamp.position.set(0, 2, 2);
    },
    update(dt, calm) {
      t += dt;
      land.update(t, calm);
      const gone = ids.reduce((total, id) => total + 1 - out[id].k, 0) / ids.length;
      // Darker, and at the end only the moon's blue is left.
      for (const [tint, base] of tints) tint.value.copy(base).multiply(warm.setRGB(1 - 0.6 * gone, 1 - 0.52 * gone, 1 - 0.3 * gone));
      asleep.lie(1 - out.band.k);
      ids.forEach((id, i) => grass.setColorAt(i, warm.set('#ffb648').multiplyScalar(out[id].k * 0.3)));
      grass.instanceColor.needsUpdate = true;
      for (const [id, one] of Object.entries(out)) {
        if (!one.on) one.k = Math.max(0, one.k - dt * (calm ? 3 : 0.8));
        const breathe = calm ? 1 : 0.88 + Math.sin(t * 1.5 + (LIGHT_AT[id]?.[0] ?? 0)) * 0.12;
        if (id === 'pip') {
          own.material.color.copy(DARK).lerp(WARM, one.k * breathe);
          own.halo.material.opacity = 0.2 * one.k * breathe;
          own.halo.visible = one.k > 0.02;
          continue;
        }
        lights[id].material.color.copy(DARK).lerp(WARM, one.k * breathe);
        lights[id].halo.material.opacity = 0.28 * one.k * breathe;
        lights[id].halo.visible = one.k > 0.02;
        one.zz.visible = one.k < 0.02;
        if (!calm) one.zz.position.y = 2 * LIGHT_AT[id][2] + Math.sin(t * 1.3 + LIGHT_AT[id][0]) * 0.07;
      }
    },
    doors,
  };
}
