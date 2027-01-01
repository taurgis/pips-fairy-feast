/**
 * @file The window of the robbers' house: a cross of wood with four panes, which gives way inward when the
 * noise is at its loudest.
 */

import { Group } from 'three';
import { flat, plank as block, solid } from '../../../render/figures/shapes.js';

/** @param {{ x: number, low: number, high: number, wide: number }} hole @param {number} z */
export function breakWindow({ x, low, high, wide }, z) {
  const object = new Group();
  const [cx, cy, tall] = [x, (low + high) / 2, high - low];
  const wood = '#4a3020';
  /** While it is whole it is one thing to draw; the pieces come when it gives way. */
  const pieces = [];
  const all = { inked: [], plain: [] };
  /** @param {() => { inked?: any[], plain?: any[] }} make the shapes, made anew each time */
  const add = (make, at, to, turn) => {
    const { inked = [], plain = [] } = make();
    const g = new Group();
    g.add(solid(inked, plain));
    g.position.set(at[0], at[1], z);
    object.add(g);
    pieces.push({ g, at, to, turn });
    const again = make();
    for (const kind of /** @type {const} */ (['inked', 'plain'])) for (const shape of again[kind] ?? []) all[kind].push(shape.translate(at[0], at[1], z));
  };
  for (const s of [-1, 1]) {
    add(() => ({ inked: [block([0, 0, 0], [wide / 2, 0.065, 0.06], wood, 0.02)] }), [cx + (s * wide) / 4, cy], [s * 0.5, -(cy - 0.1), -0.7], s * 2.6);
    add(() => ({ inked: [block([0, 0, 0], [0.065, tall / 2, 0.06], wood, 0.02)] }), [cx, cy + (s * tall) / 4], [s * 0.25, -(cy + (s * tall) / 4 - 0.1), -0.9], -s * 1.8);
  }
  // A glint on each pane, so that the glass is seen without hiding the room.
  for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const shine = () => ({ plain: [flat([-0.08, 0.06, 0], [0.02, 0.14, 0.004], '#e8f6ff', [0, 0, -0.7]), flat([0.01, 0.02, 0], [0.012, 0.08, 0.004], '#cfeaff', [0, 0, -0.7])] });
    add(shine, [cx + (i * wide) / 4, cy + (j * tall) / 4], [i * 0.9, -(cy - 0.05), -0.3 - j * 0.3], i * j * 5);
  }
  const whole = solid(all.inked, all.plain);
  object.add(whole);
  let broken = 0;
  let going = false;
  const put = () => {
    whole.visible = !going;
    for (const { g, at, to, turn } of pieces) {
      const k = broken;
      // On the floor inside, behind the sill, they are not seen any more.
      g.visible = going && k < 1;
      g.position.set(at[0] + to[0] * k, at[1] + to[1] * k * k + 0.9 * k * (1 - k), z + to[2] * k);
      g.rotation.z = turn * k;
      g.rotation.x = k * 1.4;
    }
  };
  return {
    object,
    get broken() {
      return going;
    },
    shatter() {
      going = true;
      put();
    },
    reset(already = false) {
      going = already;
      broken = already ? 1 : 0;
      put();
    },
    update(dt) {
      if (!going || broken >= 1) return;
      broken = Math.min(1, broken + dt * 1.7);
      put();
    },
  };
}
