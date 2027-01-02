/**
 * @file Who looks out of a lit window as the coach goes by: a dark shape that comes up behind the sill and
 * turns after it. Nobody can be stepped out of a wall, and from the road a head is all one sees.
 */

import { Group, Mesh, MeshBasicMaterial, Shape, ShapeGeometry } from 'three';

const { PI, min, max } = Math;

/** A round of `r` about (x, y). */
function round(x, y, r, tall = r) {
  const shape = new Shape();
  shape.absellipse(x, y, r, tall, 0, PI * 2, false, 0);
  return shape;
}

/** A pointed ear or beak: three corners. */
function point(corners) {
  const shape = new Shape();
  shape.moveTo(...corners[0]);
  for (const corner of corners.slice(1)) shape.lineTo(...corner);
  return shape;
}

/** Each in a window one high and one wide, its sill at nought. */
const KINDS = {
  // Who it is in a house whose tale was not read: somebody in a cap.
  some: () => [round(0, 0.42, 0.24), round(0, 0.62, 0.22, 0.12), round(0, 0, 0.34, 0.24)],
  red: () => [round(0, 0.42, 0.23), round(0, 0.7, 0.12), round(0, 0, 0.36, 0.24)],
  pigs: () => [
    round(0, 0.42, 0.26, 0.24), point([[-0.24, 0.5], [-0.3, 0.8], [-0.04, 0.64]]), point([[0.24, 0.5], [0.3, 0.8], [0.04, 0.64]]), round(0, 0, 0.34, 0.24),
  ],
  bears: () => [round(0, 0.43, 0.27), round(-0.23, 0.66, 0.11), round(0.23, 0.66, 0.11), round(0, 0, 0.4, 0.26)],
  cake: () => [round(0, 0.42, 0.22), round(-0.27, 0.34, 0.09, 0.16), round(0.27, 0.34, 0.09, 0.16), round(0, 0, 0.3, 0.24)],
  band: () => [
    round(0, 0.44, 0.17), round(0, 0.66, 0.08), round(-0.1, 0.62, 0.06), round(0.1, 0.63, 0.06),
    point([[0.14, 0.48], [0.38, 0.42], [0.14, 0.36]]), round(0, 0.04, 0.3, 0.3),
  ],
};

/**
 * @param {string} id whose house
 * @param {boolean} known whether its tale was read
 * @param {[number, number, number]} at the middle of the pane
 * @param {[number, number]} pane how wide and high it is
 */
export function looker(id, known, [x, y, z], [w, h]) {
  const shapes = (known ? KINDS[id] : KINDS.some)();
  const shape = new ShapeGeometry(shapes, 10);
  const size = min(w, h) * 1.16;
  const mesh = new Mesh(shape, new MeshBasicMaterial({ color: '#6a3f24', toneMapped: false }));
  mesh.scale.setScalar(size);
  const group = new Group();
  group.add(mesh);
  group.position.set(x, y - h * 0.5 + size * 0.06, z + 0.045);
  group.visible = false;
  let up = 0;
  return {
    group,
    reset() {
      up = 0;
      group.visible = false;
    },
    /** Comes up once the light is on, and leans after whatever goes by at `to`. */
    update(dt, calm, lit, to) {
      up = min(1, up + max(0, lit - 0.4) * dt * (calm ? 20 : 3.5));
      group.visible = up > 0;
      if (!group.visible) return;
      group.scale.y = calm ? 1 : up;
      const turn = max(-1, min(1, (to - x) / 2));
      mesh.position.x = turn * w * 0.14;
      mesh.rotation.z = -turn * 0.16;
    },
  };
}
