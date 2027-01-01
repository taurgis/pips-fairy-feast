/**
 * @file What the donkey, the dog and the cat share in how they are put together: the joints quad.js moves,
 * the eyes with their lids, and the baking into one figure.
 */

import { Group } from 'three';
import { bake } from '../bake.js';
import { flat, placed, rope, shadow, solid } from '../shapes.js';
import { moveQuad } from './quad.js';

const INK = '#1d3b40';

/** A group at `at` with these shapes in it: those with an ink line, then those without. */
export function part(at, inked = [], plain = [], parent = null) {
  const g = placed(solid(inked, plain), at[0], at[1], at[2]);
  parent?.add(g);
  return g;
}

/** An eye that looks a little to the side of its head, with its light. */
function eye(s, at, [w, h], iris, parent) {
  const shapes = iris
    ? [flat([0, 0, 0], [w, h, 0.028], iris, [0, s * 0.45, 0]), flat([s * 0.004, -0.004, 0.022], [w * 0.5, h * 0.78, 0.014], INK, [0, s * 0.45, 0])]
    : [flat([0, 0, 0], [w, h, 0.03], INK, [0, s * 0.45, 0])];
  shapes.push(flat([s * 0.006 + 0.012, h * 0.35, 0.034], [w * 0.34, w * 0.34, 0.01], '#ffffff'));
  return part([s * at[0], at[1], at[2]], [], shapes, parent);
}

/** Two arcs where the eyes are: shut (`up` false) or laughing. */
function lids(at, w, up, parent) {
  const g = new Group();
  for (const s of [1, -1]) {
    const x = s * at[0];
    const y = at[1];
    const dy = up ? 0.022 : -0.018;
    g.add(solid([], [rope([[x - w, y, at[2] + 0.026 - (s < 0 ? 0 : 0.008)], [x, y + dy, at[2] + 0.036], [x + w, y, at[2] + 0.026 - (s > 0 ? 0 : 0.008)]], 0.012, INK, 8)]));
  }
  parent.add(g);
  return g;
}

function brow(s, at, w, colour, parent) {
  const g = solid([], [rope([[-w, -0.006, 0], [0, 0.01, 0.008], [w, -0.006, -0.006]], 0.012, colour, 5)]);
  g.position.set(s * at[0], at[1], at[2]);
  g.rotation.y = s * 0.45;
  g.userData = { y: at[1] };
  parent.add(g);
  return g;
}

/**
 * @typedef {Object} Animal
 * @property {import('./quad.js').Measures} measures how big it is and how it walks
 * @property {(body: Group) => { torso: Group, hump: Group }} trunk builds the body and the round of its back
 * @property {number[]} neckAt where the neck starts
 * @property {(neck: Group) => void} neck builds the neck
 * @property {number[]} headAt where the head is on the neck
 * @property {(head: Group) => Group[]} head builds the head and gives the ears
 * @property {number[]} jawAt where the lower jaw hinges
 * @property {(jaw: Group) => Group | null} jaw builds the lower jaw and gives the tongue
 * @property {{ at: number[], size: number[], iris?: string, brow: number[], browColour: string }} eyes where and how big
 * @property {number[]} tailAt where the tail starts
 * @property {((piece: Group, i: number) => number[])[]} tail each builds a piece and says where the next hangs on
 * @property {(front: boolean, s: number) => { upper: any[], thigh?: any[], lower: any[], knee?: any[],
 *   foot: any[], plain?: any[] }} leg the shapes of one leg; `thigh` and `knee` have no ink line, so that the
 *   leg runs into the body
 */

/** @param {Animal} a @param {(want: Record<string, number>, t: number, still: boolean) => void} [habit] */
export function animal(a, habit) {
  const m = a.measures;
  const group = new Group();
  const root = new Group();
  group.add(root);
  const body = placed(new Group(), m.rest[0], m.rest[1], m.rest[2]);
  root.add(body);
  const { torso, hump } = a.trunk(body);
  const neck = part(a.neckAt, [], [], torso);
  a.neck(neck);
  const head = part(a.headAt, [], [], neck);
  const ears = a.head(head);
  const jaw = part(a.jawAt, [], [], head);
  const tongue = a.jaw(jaw);
  const { at, size, iris } = a.eyes;
  const eyes = [1, -1].map((s) => eye(s, at, size, iris, head));
  const shut = lids(at, size[0] * 1.15, false, head);
  const glee = lids(at, size[0] * 1.15, true, head);
  const brows = [1, -1].map((s) => brow(s, a.eyes.brow, size[0] * 1.1, a.eyes.browColour, head));
  const tail = [];
  let on = body;
  let where = a.tailAt;
  for (const make of a.tail) {
    const piece = part(where, [], [], on);
    where = make(piece, tail.length);
    on = piece;
    tail.push(piece);
  }
  const legs = [0, 1, 2, 3].map((i) => {
    const front = i > 1;
    const s = i % 2 ? -1 : 1;
    const [upperLong, lowerLong] = front ? m.fore : m.hind;
    const shapes = a.leg(front, s);
    const upper = part([0, 0, 0], shapes.upper, shapes.thigh ?? [], root);
    const lower = part([0, -upperLong, 0], shapes.lower, shapes.knee ?? [], upper);
    const foot = part([0, -lowerLong, 0], shapes.foot, shapes.plain ?? [], lower);
    return { upper, lower, foot, s };
  });
  const spot = shadow(1, 1);
  group.add(spot);
  group.scale.setScalar(m.scale);
  const tree = bake(root);
  group.remove(root);
  group.add(tree.object);
  const b = tree.bone;
  const figure = moveQuad({
    group,
    body: b(body),
    torso: b(torso),
    hump: b(hump),
    neck: b(neck),
    head: b(head),
    jaw: b(jaw),
    ears: ears.map(b),
    eyes: eyes.map(b),
    shut: b(shut),
    glee: b(glee),
    brows: brows.map(b),
    tongue: tongue ? b(tongue) : null,
    tail: tail.map(b),
    legs: legs.map((l) => ({ upper: b(l.upper), lower: b(l.lower), foot: b(l.foot), s: l.s })),
    spot,
    height: m.scale,
  }, m, habit);
  return figure;
}
