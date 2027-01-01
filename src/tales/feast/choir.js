/**
 * @file Everybody out of the tales that were read, on two steps behind the long table. They do not speak here,
 * so they are drawn as they stand, merged into two meshes that move in turns: a whole wood of guests costs a
 * few draw calls, and what the red cloth of the steps hides is not drawn at all.
 */

import { BufferAttribute, BufferGeometry, Group, Mesh, Vector3 } from 'three';
import { plank, solid } from '../../render/figures/shapes.js';

const RED = '#b8404a';
const GOLD = '#e8b23c';
/** The front step and the back one: where they stand, how high, and the cloth that hides their legs. */
const ROWS = Object.freeze([{ z: -2.36, y: 0.66, cloth: -2.12, top: 0.96 }, { z: -2.98, y: 1.08, cloth: -2.68, top: 1.5 }]);
/** As wide as a phone held upright shows. */
const WIDE = 5.5;
const GAP = 0.04;

/** Where the eye is, seen from the steps: a face turned well away from it is never seen. */
const EYE = new Vector3(0, 0.38, 0.92);

const local = new Vector3();
const along = new Vector3();
const edge = new Vector3();
const face = new Vector3();

/** Whether a triangle of three corners, which begin with their place, looks away from the eye. */
function away([a, b, c]) {
  face.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(edge.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]));
  return face.dot(EYE) < -0.3 * face.length();
}

/** What a figure looks like as it stands: every triangle of it in the world, with its colours. */
function stand(actor) {
  const { group } = actor;
  actor.update(0.001);
  group.visible = true;
  group.updateMatrixWorld(true);
  /** @type {{ material: any, names: string[], sizes: number[], corners: number[][] }[]} */
  const parts = [];
  group.traverse((/** @type {any} */ mesh) => {
    if (!mesh.isSkinnedMesh || !mesh.visible || !mesh.material.isMeshStandardMaterial) return;
    mesh.skeleton.update();
    const { attributes, index } = mesh.geometry;
    const names = Object.keys(attributes).filter((n) => !['skinIndex', 'skinWeight', 'inkNormal'].includes(n));
    const sizes = names.map((n) => attributes[n].itemSize);
    const posed = Array.from({ length: attributes.position.count }, (_, i) => {
      const at = mesh.applyBoneTransform(i, local.fromBufferAttribute(attributes.position, i)).clone();
      const out = [];
      names.forEach((name, k) => {
        if (name === 'position') out.push(...at.clone().applyMatrix4(mesh.matrixWorld).toArray());
        else if (name === 'normal') {
          along.fromBufferAttribute(attributes.position, i).addScaledVector(local.fromBufferAttribute(attributes.normal, i), 0.01);
          out.push(...mesh.applyBoneTransform(i, along).sub(at).transformDirection(mesh.matrixWorld).toArray());
        } else for (let c = 0; c < sizes[k]; c += 1) out.push(attributes[name].getComponent(i, c));
      });
      return out;
    });
    const corners = index ? Array.from(index.array, (i) => posed[i]) : posed;
    parts.push({ material: mesh.material, names, sizes, corners });
  });
  group.visible = false;
  const box = { lo: Infinity, hi: -Infinity, top: 0 };
  for (const { corners } of parts) {
    for (const [x, y] of corners) {
      box.lo = Math.min(box.lo, x);
      box.hi = Math.max(box.hi, x);
      box.top = Math.max(box.top, y);
    }
  }
  return { parts, wide: box.hi - box.lo, mid: (box.hi + box.lo) / 2, tall: box.top };
}

/** One mesh of several figures, each put at its place and made `k` as large, without what lies under `cut`. */
function merged(standing) {
  const { names, sizes, material } = standing[0].figure.parts[0];
  // A corner begins with its place, which `away` counts on.
  const out = names.map(() => /** @type {number[]} */ ([]));
  for (const { figure, x, row, k } of standing) {
    const { z, y, top } = ROWS[row];
    for (const { corners } of figure.parts) {
      for (let t = 0; t < corners.length; t += 3) {
        const three = corners.slice(t, t + 3);
        if (away(three) || three.every((c) => y + c[1] * k < top - 0.06)) continue;
        for (const corner of three) {
          let from = 0;
          names.forEach((name, n) => {
            const values = corner.slice(from, from + sizes[n]);
            from += sizes[n];
            if (name === 'position') out[n].push(x + (values[0] - figure.mid) * k, y + values[1] * k, z + values[2] * k);
            else out[n].push(...values);
          });
        }
      }
    }
  }
  const shape = new BufferGeometry();
  names.forEach((name, n) => shape.setAttribute(name, new BufferAttribute(new Float32Array(out[n]), sizes[n])));
  return new Mesh(shape, material);
}

/** A step hung with red cloth and a gold edge. */
function step(wide, row) {
  const { cloth, top } = ROWS[row];
  const plain = [
    plank([0, top / 2, cloth], [wide, top, 0.08], RED, 0.02),
    plank([0, top, cloth + 0.01], [wide + 0.08, 0.08, 0.12], GOLD, 0.02),
  ];
  for (let x = -wide / 2 + 0.2; x < wide / 2; x += 0.4) plain.push(plank([x, top - 0.16, cloth + 0.045], [0.09, 0.09, 0.02], GOLD, 0.01, [0, 0, Math.PI / 4]));
  return solid([], plain);
}

/**
 * @param {any[]} actors who comes, each still standing as it was made
 * @param {number} meshes how many the people are merged into: two move in turns, one stands still
 */
export function createChoir(actors, meshes = 2) {
  const group = new Group();
  group.visible = false;
  /** @type {Mesh[]} */
  const turns = [];
  let t = 0;
  // Long ago: a number, because a sine of "never" is no number and would take the mesh off the picture.
  let cheered = 99;
  if (actors.length) {
    const figures = actors.map(stand);
    // The smaller half stands in front, the taller behind; a handful stands in front altogether.
    const bySize = [...figures].sort((a, b) => a.tall - b.tall);
    const front = figures.length <= 6 ? figures.length : Math.ceil(figures.length / 2);
    const rows = [bySize.slice(0, front), bySize.slice(front)];
    /** @type {{ figure: ReturnType<typeof stand>, x: number, row: number, k: number }[]} */
    const standing = [];
    rows.forEach((who, row) => {
      if (!who.length) return;
      // In the order of the wood, so that a family stands together.
      const order = figures.filter((f) => who.includes(f));
      const long = order.reduce((w, f) => w + f.wide + GAP, -GAP);
      const k = Math.min(1, WIDE / long);
      let x = (-long * k) / 2;
      for (const figure of order) {
        standing.push({ figure, x: x + (figure.wide * k) / 2, row, k });
        x += (figure.wide + GAP) * k;
      }
      group.add(step(Math.max(2.4, long * k + 0.5), row));
    });
    for (let i = 0; i < meshes; i += 1) {
      const mine = standing.filter((_, n) => n % meshes === i);
      if (!mine.length) continue;
      const mesh = merged(mine);
      turns.push(mesh);
      group.add(mesh);
    }
  }
  return {
    group,
    show(on = true) {
      group.visible = on;
      cheered = 99;
    },
    /** Up they go, one half after the other. */
    cheer() {
      cheered = 0;
    },
    update(dt, calm) {
      if (!group.visible) return;
      t += dt;
      cheered += dt;
      turns.forEach((mesh, i) => {
        const hop = Math.max(0, Math.sin((cheered - i * 0.22) * 9)) * Math.max(0, 1 - cheered / 1.4);
        const breathe = turns.length > 1 ? Math.max(0, Math.sin(t * 1.5 + i * Math.PI)) * 0.025 : 0;
        mesh.position.y = calm ? 0 : breathe + (cheered > i * 0.22 ? hop * 0.12 : 0);
      });
    },
  };
}
