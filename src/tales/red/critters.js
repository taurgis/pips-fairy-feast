/**
 * @file The owl and the squirrel behind the branches, with the moves of the real ones: an owl sits still and
 * turns only its head, all the way round; a squirrel moves in short jerks, freezes, and flicks its tail.
 */

import { Group } from 'three';
import { bake, show } from '../../render/figures/bake.js';
import { ball, ease, flat, solid } from '../../render/figures/shapes.js';

const BROWN = '#9a7250';
const PALE = '#e9d8b8';
const RUST = '#c4682f';
const CREAM = '#f6e2c2';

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

export function squirrel() {
  const root = new Group();
  const body = new Group();
  body.add(solid([
    ball([0, 0.2, 0], [0.15, 0.2, 0.17], RUST),
    ball([0, 0.17, 0.09], [0.1, 0.14, 0.1], CREAM),
    ball([-0.11, 0.08, 0.03], [0.08, 0.11, 0.13], RUST),
    ball([0.11, 0.08, 0.03], [0.08, 0.11, 0.13], RUST),
    ball([-0.1, 0.01, 0.13], [0.05, 0.035, 0.09], RUST),
    ball([0.1, 0.01, 0.13], [0.05, 0.035, 0.09], RUST),
  ]));
  const head = new Group();
  head.position.set(0, 0.43, 0.04);
  head.add(solid([
    ball([0, 0.05, 0], [0.13, 0.12, 0.13], RUST),
    ball([0, 0.015, 0.09], [0.075, 0.055, 0.075], CREAM),
    ball([-0.085, 0.17, 0], [0.03, 0.08, 0.025], RUST, null, [0, 0, 0.2]),
    ball([0.085, 0.17, 0], [0.03, 0.08, 0.025], RUST, null, [0, 0, -0.2]),
  ], [
    flat([0, 0.02, 0.165], [0.025, 0.02, 0.015], '#5a3520'),
    ...[-0.06, 0.06].flatMap((x) => [flat([x, 0.075, 0.11], [0.025, 0.03, 0.015], '#1d3b40'), flat([x + 0.008, 0.085, 0.124], [0.008, 0.008, 0.004], '#ffffff')]),
  ]));
  body.add(head);
  const tail = new Group();
  tail.position.set(0, 0.08, -0.13);
  tail.add(solid([0, 1, 2, 3, 4].map((i) => {
    const a = -0.5 + i * 0.42;
    return ball([0, 0.12 + Math.sin(a) * 0.19 + i * 0.05, -0.1 - Math.cos(a) * 0.15], [0.09 + Math.min(i, 3) * 0.018, 0.11, 0.09 + Math.min(i, 3) * 0.018], i > 3 ? CREAM : RUST);
  })));
  body.add(tail);
  const nut = new Group();
  nut.position.set(0, 0.25, 0.2);
  nut.add(solid([ball([0, 0, 0], [0.065, 0.075, 0.065], '#b98a4e'), ball([0, 0.055, 0], [0.07, 0.035, 0.07], '#7a5530')], []));
  body.add(nut);
  const paws = new Group();
  paws.position.set(0, 0.25, 0.13);
  paws.add(solid([ball([-0.07, 0, 0], [0.035, 0.035, 0.06], RUST), ball([0.07, 0, 0], [0.035, 0.035, 0.06], RUST)]));
  body.add(paws);
  root.add(body);
  const tree = bake(root);
  const [b, h, tl, n, p] = [body, head, tail, nut, paws].map(tree.bone);
  let t = 0;
  let hiding = 0;
  let hidden = false;
  return {
    object: tree.object,
    /** Takes its nut behind its back, as if it were not there. */
    hide() {
      hidden = true;
    },
    /** Sits with its nut again. */
    show() {
      hidden = false;
      hiding = 0;
    },
    update(dt, calm) {
      t += dt;
      hiding += ((hidden ? 1 : 0) - hiding) * Math.min(1, dt * 9);
      // In jerks: still, a quick look, still again.
      const step = Math.floor(t / 0.9);
      const look = calm ? 0 : [0, 0.5, 0, -0.45, 0.1][step % 5];
      h.rotation.y += (look - h.rotation.y) * Math.min(1, dt * 18);
      h.rotation.x = calm || hidden ? 0 : Math.sin(t * 16) * 0.05 * (step % 5 === 2 ? 1 : 0);
      const flick = !calm && t % 2.3 < 0.45 ? Math.sin((t % 2.3) * 28) * 0.28 * (1 - (t % 2.3) / 0.45) : 0;
      tl.rotation.x = flick + (calm ? 0 : Math.sin(t * 1.3) * 0.05);
      // Round to the back, past its side and not through itself.
      n.position.set(Math.sin(hiding * Math.PI) * 0.24, n.userData.y ??= n.position.y, (n.userData.z ??= n.position.z) - hiding * 0.42);
      p.rotation.x = hiding * 0.9;
      b.scale.set(1, 1 + (calm ? 0 : Math.sin(t * 7) * 0.012), 1);
    },
  };
}
