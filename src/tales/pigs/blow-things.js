/**
 * @file What the breath of the wolf takes along: a hen, two hats and a sock, and the door that the first pig
 * is left holding. They slide towards him while he draws breath and tumble away when he blows.
 */

import { Group } from 'three';
import { ball, block, loop, rod, solid } from '../../render/figures/shapes.js';

/** A small brown hen. `wings` flap and `head` pecks. */
export function hen() {
  const group = new Group();
  group.add(solid([
    ball([0, 0.2, 0], [0.17, 0.14, 0.13], '#c98a4b'),
    ball([-0.17, 0.27, 0], [0.09, 0.11, 0.07], '#8d5a35', null, [0, 0, 0.6]),
    ...[-0.05, 0.05].map((z) => rod([0.01, 0.04, z], 0.014, 0.1, '#e8a53c')),
    ...[-0.05, 0.05].map((z) => block([0.04, 0.006, z], [0.08, 0.012, 0.035], '#e8a53c', 0.004)),
  ]));
  const head = new Group();
  head.position.set(0.12, 0.27, 0);
  head.add(solid([
    ball([0.04, 0.08, 0], 0.08, '#c98a4b'),
    ...[0, 1, 2].map((i) => ball([0.01 + i * 0.035, 0.17 - Math.abs(i - 1) * 0.012, 0], [0.025, 0.03, 0.015], '#d5364f')),
    ball([0.135, 0.07, 0], [0.045, 0.022, 0.025], '#f2b33c'),
    ball([0.075, 0.1, 0.066], 0.014, '#23303a'),
    ball([0.075, 0.1, -0.066], 0.014, '#23303a'),
    ball([0.1, 0.02, 0], [0.02, 0.035, 0.014], '#d5364f'),
  ]));
  const wings = [-1, 1].map((s) => {
    const wing = new Group();
    wing.position.set(0, 0.24, s * 0.12);
    wing.add(solid([ball([-0.03, -0.01, s * 0.015], [0.11, 0.065, 0.025], '#a86f45')]));
    return wing;
  });
  group.add(head, ...wings);
  return { group, head, wings };
}

/** A straw hat with a red ribbon, or a blue cap. */
function hat(cap) {
  const group = new Group();
  group.add(solid(cap
    ? [
        ball([0, 0.04, 0], [0.13, 0.1, 0.13], '#3f6fb5', (v, u) => {
          if (u.y < 0) v.y *= 0.2;
        }),
        ball([0, 0.035, 0.12], [0.09, 0.015, 0.09], '#2f5a9a'),
        ball([0, 0.135, 0], 0.025, '#f2d34b'),
      ]
    : [
        rod([0, 0.01, 0], 0.2, 0.025, '#efc75e', { sides: 20 }),
        rod([0, 0.065, 0], 0.115, 0.1, '#f4d477', { sides: 20 }),
        loop([0, 0.035, 0], 0.115, 0.018, '#d5364f', { rot: [Math.PI / 2, 0, 0] }),
      ]));
  return group;
}

/** A long sock with red and white rings: it curls round whatever it meets. */
function sock() {
  const group = new Group();
  group.add(solid([
    ...[0, 1, 2, 3, 4].map((i) => rod([0, -0.05 * i, 0], 0.075, 0.055, i % 2 ? '#ffffff' : '#d5364f', { sides: 14 })),
    ball([0.06, -0.26, 0], [0.12, 0.072, 0.075], '#d5364f'),
    ball([0.15, -0.26, 0], [0.055, 0.06, 0.062], '#ffffff'),
  ]));
  return group;
}

/** The half door of the straw house, on its hinge at the left. */
function door() {
  const group = new Group();
  const leaf = new Group();
  leaf.add(solid([
    block([0.34, 0.28, 0], [0.68, 0.56, 0.05], '#a86f45', 0.02),
    ...[0.1, 0.46].map((y) => block([0.34, y, 0.032], [0.66, 0.06, 0.02], '#7f5130', 0.008)),
    ball([0.59, 0.3, 0.04], 0.03, '#f2d34b'),
  ]));
  group.add(leaf);
  return { group, leaf };
}

/** Everything the breath takes along, as things of the cast: they leave with the page. */
export function blowThings() {
  const bird = hen();
  const leaf = door();
  return { hen: bird.group, straw_hat: hat(false), cap: hat(true), sock: sock(), door: leaf.group, parts: { bird, leaf: leaf.leaf } };
}
