/**
 * @file The window of the robbers' house: a wide one with three panes side by side, one for each face, and a
 * strip of small ones above their hats. The bars give way inward, and the glass with them, when somebody
 * comes through.
 */

import { Group } from 'three';
import { ball, flat, plank as block, solid } from '../../../render/figures/shapes.js';

/** How far under the top of the hole the strip of small panes begins. */
const BAND = 0.24;

/** @param {{ x: number, low: number, high: number, wide: number }} hole @param {number} z */
export function breakWindow({ x, low, high, wide }, z) {
  const object = new Group();
  const [cx, cy] = [x, (low + high) / 2];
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
  // The strip above the hats, in three pieces.
  const top = high - BAND;
  for (const i of [-1, 0, 1]) {
    add(() => ({ inked: [block([0, 0, 0], [wide / 3, 0.05, 0.05], wood, 0.02)] }), [cx + (i * wide) / 3, top], [i * 0.5, -(top - 0.1), -0.7], i * 2.2 + 0.8);
  }
  // Between the faces, from the sill to the top: each post breaks in two.
  for (const s of [-1, 1]) {
    for (const [from, to, fall] of [[low, (low + top) / 2, -1], [(low + top) / 2, high, 1]]) {
      const y = (from + to) / 2;
      add(() => ({ inked: [block([0, 0, 0], [0.05, to - from, 0.05], wood, 0.02)] }), [cx + (s * wide) / 6, y], [s * 0.2, -(y - 0.1), -0.9 + fall * 0.2], -s * fall * 1.8);
    }
  }
  // One glint, high in a corner where no face is.
  const shine = () => ({ plain: [flat([-0.07, 0.01, 0], [0.012, 0.07, 0.004], '#e8f6ff', [0, 0, -0.9]), flat([0.03, -0.01, 0], [0.008, 0.045, 0.004], '#cfeaff', [0, 0, -0.9])] });
  add(shine, [cx - wide / 2 + 0.24, high - BAND / 2], [-0.6, -1.2, -0.4], -4);
  // The glass is not seen until it breaks: round pale pieces, flying in.
  const glass = [[-0.95, 0.5, 0.075], [-0.55, -0.3, 0.06], [-0.3, 0.35, 0.05], [0.05, -0.1, 0.085], [0.35, 0.3, 0.055], [0.6, -0.4, 0.07], [0.95, 0.1, 0.05]].map(([dx, dy, r]) => {
    const g = new Group();
    g.add(solid([], [ball([0, 0, 0], [r, r * 0.8, 0.012], '#d8f1ff', null, null, [8, 6])]));
    object.add(g);
    return { g, at: [cx + dx, cy + dy], to: [dx * 0.5, -0.6 - r * 4, -1 - r * 5], turn: dx * 7 };
  });
  pieces.push(...glass);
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
