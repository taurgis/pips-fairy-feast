/**
 * @file The owl, with the moves of the real one: it sits still and turns only its head, all the way round.
 * It stands on its feet at its own origin.
 */

import { Group } from 'three';
import { bake, show } from './bake.js';
import { ball, ease, flat, solid } from './shapes.js';

const BROWN = '#9a7250';
const PALE = '#e9d8b8';

export function owl() {
  const root = new Group();
  const body = new Group();
  body.add(solid([
    ball([0, 0.3, 0], [0.26, 0.34, 0.22], BROWN),
    ball([0, 0.26, 0.09], [0.18, 0.25, 0.15], PALE),
    ball([-0.23, 0.28, 0], [0.08, 0.24, 0.14], '#7d5a3c', null, [0, 0, -0.2]),
    ball([0.23, 0.28, 0], [0.08, 0.24, 0.14], '#7d5a3c', null, [0, 0, 0.2]),
  ], [-0.08, 0.08].map((x) => ball([x, 0.0, 0.14], [0.05, 0.03, 0.06], '#e0a23a'))));
  const head = new Group();
  head.position.y = 0.66;
  head.add(solid([
    ball([0, 0.08, 0], [0.28, 0.23, 0.23], BROWN),
    ball([-0.19, 0.27, 0], [0.05, 0.1, 0.05], '#7d5a3c', null, [0, 0, 0.45]),
    ball([0.19, 0.27, 0], [0.05, 0.1, 0.05], '#7d5a3c', null, [0, 0, -0.45]),
    ball([0, 0.07, 0.11], [0.23, 0.17, 0.14], PALE),
  ], [
    flat([0, 0.03, 0.27], [0.035, 0.055, 0.035], '#e0a23a'),
    ...[-0.1, 0.1].flatMap((x) => [flat([x, 0.1, 0.235], [0.08, 0.08, 0.02], '#ffd24d'), flat([x, 0.1, 0.255], [0.045, 0.05, 0.015], '#1d3b40'), flat([x + 0.015, 0.12, 0.27], [0.015, 0.015, 0.008], '#ffffff')]),
  ]));
  const lids = new Group();
  lids.position.y = 0.1;
  lids.add(solid([], [-0.1, 0.1].map((x) => flat([x, 0, 0.262], [0.085, 0.085, 0.018], '#8a6446'))));
  head.add(lids);
  body.add(head);
  root.add(body);
  const tree = bake(root);
  const [b, h, l] = [body, head, lids].map(tree.bone);
  let t = 0;
  let spin = 0;
  show(l, false);
  return {
    object: tree.object,
    /** Turns its head all the way round, once. */
    turnRound() {
      spin = 1.8;
    },
    update(dt, calm) {
      t += dt;
      spin = Math.max(0, spin - dt);
      const k = spin > 0 ? ease(1 - spin / 1.8) : 0;
      // It looks round now and then, in a quick swing and then still.
      const beat = Math.floor(t / 2.6) % 3;
      const look = calm ? 0 : [0, 0.7, -0.5][beat] * ease(((t / 2.6) % 1) * 5);
      const back = calm ? 0 : [-0.5, 0, 0.7][beat] * (1 - ease(((t / 2.6) % 1) * 5));
      h.rotation.y = spin > 0 ? k * Math.PI * 2 : look + back;
      show(l, !calm && t % 3.7 < 0.16);
      b.scale.set(1, 1 + Math.sin(t * 2) * (calm ? 0 : 0.012), 1);
    },
  };
}
