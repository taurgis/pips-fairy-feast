/**
 * @file What moves or changes on the houses: the windows that can light up, the glow of the lantern by the
 * next house, the smoke of a chimney and the z's over a house that sleeps.
 */

import {
  BoxGeometry, BufferAttribute, BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Group, InstancedMesh, Matrix4, Mesh,
  MeshBasicMaterial, PlaneGeometry, Quaternion, SphereGeometry, Vector3,
} from 'three';
import { flat, merge } from '../figures/shapes.js';
import { zed } from './houses/parts.js';

const DARK = new Color('#6f8fa0');
const WARM = new Color('#ffe27a');
const PUFFS = 6;

/**
 * A soft edge of light round a pane of `w` by `h`: warm against it, gone `spread` further out. The pane
 * itself stays free, so the window is still seen as a window.
 */
function edge(w, h, spread) {
  const ring = (grow) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [x * (w / 2 + grow), y * (h / 2 + grow)]);
  const [inner, outer] = [ring(0), ring(spread)];
  const colour = new Color('#ffc24a');
  const points = [];
  const colours = [];
  const point = ([x, y], alpha) => {
    points.push(x, y, 0);
    colours.push(colour.r, colour.g, colour.b, alpha);
  };
  for (let i = 0; i < 4; i += 1) {
    const j = (i + 1) % 4;
    point(inner[i], 0.7);
    point(outer[i], 0);
    point(outer[j], 0);
    point(inner[i], 0.7);
    point(outer[j], 0);
    point(inner[j], 0.7);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colours, 4));
  return new Mesh(geometry, new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: DoubleSide, toneMapped: false }));
}

/** The windows of all houses as one mesh; the lit one glows, and slowly breathes. */
function windows() {
  let mesh = null;
  /** Which house each part belongs to, by the number of its first and after its last point. */
  let parts = [];
  let lit = null;
  const material = new MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  const colour = new Color();
  const group = new Group();

  function paint(id, k) {
    const part = parts.find((entry) => entry.id === id);
    if (!part) return;
    colour.copy(DARK).lerp(WARM, k);
    const attribute = mesh.geometry.attributes.color;
    for (let i = part.from; i < part.to; i += 1) attribute.setXYZ(i, colour.r, colour.g, colour.b);
    attribute.needsUpdate = true;
  }

  // Round a window of a cottage, 0.5 by 0.46, with its frame.
  const soft = edge(0.6, 0.56, 0.16);
  soft.visible = false;
  group.add(soft);
  /** Where the first pane of each house is. @type {Record<string, number[]>} */
  let middles = {};
  function halo() {
    soft.visible = Boolean(middles[lit]);
    if (soft.visible) soft.position.set(middles[lit][0], middles[lit][1], middles[lit][2] + 0.1);
  }

  return {
    group,
    /** @param {{ id: string, at: number[], panes: [number[], number[]][] }[]} houses */
    set(houses) {
      if (mesh) {
        group.remove(mesh);
        mesh.geometry.dispose();
        mesh = null;
      }
      parts = [];
      middles = {};
      let count = 0;
      const shapes = [];
      for (const { id, at, panes } of houses) {
        const from = count;
        for (const [centre, size] of panes) {
          const shape = flat([at[0] + centre[0], centre[1], at[1] + centre[2]], [size[0] / 2, size[1] / 2, 0.035], '#ffffff');
          count += shape.attributes.position.count;
          shapes.push(shape);
        }
        if (count > from) {
          parts.push({ id, from, to: count });
          middles[id] = [at[0] + panes[0][0][0], panes[0][0][1], at[1] + panes[0][0][2]];
        }
      }
      if (!shapes.length) return;
      const geometry = merge(shapes);
      geometry.setAttribute('color', new BufferAttribute(new Float32Array(geometry.attributes.position.count * 3), 3));
      mesh = new Mesh(geometry, material);
      group.add(mesh);
      for (const { id } of parts) paint(id, id === lit ? 1 : 0);
      halo();
    },
    /** @param {string|null} id the house whose window burns */
    light(id) {
      if (lit) paint(lit, 0);
      lit = id;
      if (lit) paint(lit, 1);
      halo();
    },
    update(t, calm) {
      if (lit && !calm) paint(lit, 0.85 + Math.sin(t * 2.2) * 0.15);
      soft.scale.setScalar(calm ? 1 : 1 + Math.sin(t * 2.2) * 0.05);
    },
  };
}

/**
 * The lantern lit: warm glass with a flame in it, a soft edge and short rays round it. The rays are a shape
 * that says "here", not only a colour.
 */
function glow() {
  const group = new Group();
  const glass = new Mesh(new BoxGeometry(0.17, 0.22, 0.17), new MeshBasicMaterial({ color: '#ffe27a', toneMapped: false }));
  const flame = new Mesh(new SphereGeometry(0.045, 10, 8), new MeshBasicMaterial({ color: '#ff8a2a', toneMapped: false }));
  flame.scale.set(1, 1.5, 1);
  flame.position.z = 0.09;
  const halo = edge(0.24, 0.3, 0.14);
  halo.position.z = -0.02;
  const rays = new Mesh(merge(Array.from({ length: 8 }, (_, i) => {
    const ray = new PlaneGeometry(0.11, 0.035);
    ray.translate(0.39, 0, 0);
    ray.rotateZ((i * Math.PI) / 4);
    ray.setAttribute('color', new BufferAttribute(new Float32Array(ray.attributes.position.count * 3).fill(1), 3));
    return ray;
  })), new MeshBasicMaterial({ color: '#ffc92e', transparent: true, opacity: 0.9, depthWrite: false, side: DoubleSide }));
  group.add(glass, flame, halo, rays);
  group.visible = false;
  return {
    group,
    /** @param {number[] | null} at of the lantern's flame */
    at(at) {
      group.visible = Boolean(at);
      if (at) group.position.set(at[0], at[1], at[2]);
    },
    update(t, calm) {
      const k = calm ? 1 : 1 + Math.sin(t * 2.2) * 0.12;
      halo.scale.setScalar(k);
      rays.scale.setScalar(k);
      rays.rotation.z = calm ? 0 : t * 0.35;
    },
  };
}

/** Puffs that rise from a chimney, grow and vanish. */
function smoke() {
  const mesh = new InstancedMesh(new SphereGeometry(1, 8, 6), new MeshBasicMaterial({ color: '#f4efe6', transparent: true, opacity: 0.85 }), PUFFS);
  mesh.frustumCulled = false;
  mesh.visible = false;
  let at = null;
  const matrix = new Matrix4();
  const position = new Vector3();
  const size = new Vector3();
  const turn = new Quaternion();
  return {
    mesh,
    /** @param {number[] | null} from the top of the chimney */
    at(from) {
      at = from;
      mesh.visible = Boolean(from);
    },
    update(t, calm) {
      if (!at) return;
      for (let i = 0; i < PUFFS; i += 1) {
        const k = ((calm ? 0 : t * 0.22) + i / PUFFS) % 1;
        position.set(at[0] + Math.sin(k * 5 + i) * 0.12 + k * 0.35, at[1] + k * 1.3, at[2]);
        size.setScalar((0.07 + k * 0.14) * (1 - k * 0.5) * Math.min(1, (1 - k) * 4));
        mesh.setMatrixAt(i, matrix.compose(position, turn, size));
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

/** Three z's over every house that sleeps, as one mesh that bobs. */
function snores() {
  let mesh = null;
  const group = new Group();
  const material = new MeshBasicMaterial({ color: '#35538a' });
  return {
    group,
    /** @param {number[][]} places */
    set(places) {
      if (mesh) {
        group.remove(mesh);
        mesh.geometry.dispose();
        mesh = null;
      }
      const shapes = places.flatMap(([x, y, z]) => [...zed(x, y, z, 0.2), ...zed(x + 0.24, y + 0.28, z, 0.28), ...zed(x + 0.56, y + 0.64, z, 0.38)]);
      if (!shapes.length) return;
      mesh = new Mesh(merge(shapes), material);
      group.add(mesh);
    },
    update(t, calm) {
      group.position.y = calm ? 0 : Math.sin(t * 1.3) * 0.08;
    },
  };
}

export function lights() {
  const parts = { windows: windows(), glow: glow(), smoke: smoke(), snores: snores() };
  const group = new Group();
  group.add(parts.windows.group, parts.glow.group, parts.smoke.mesh, parts.snores.group);
  return {
    group,
    ...parts,
    update(t, calm) {
      parts.windows.update(t, calm);
      parts.glow.update(t, calm);
      parts.smoke.update(t, calm);
      parts.snores.update(t, calm);
    },
  };
}
