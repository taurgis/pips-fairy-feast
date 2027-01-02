/**
 * @file What the donkey, the dog and the cat share in how they are put together: the joints quad.js moves,
 * the skins of one piece over them (hide.js), the eyes with their lids, and the baking into one figure.
 */

import { Group } from 'three';
import { bake } from '../bake.js';
import { flat, placed, rope, shadow, solid } from '../shapes.js';
import { barrelFollows, keepLine, legFollows, neckFollows, tailFollows } from './hide.js';
import { moveQuad } from './quad.js';

const INK = '#1d3b40';

/** A group at `at` with these shapes in it: those with an ink line, then those without. */
export function part(at, inked = [], plain = [], parent = null) {
  const g = placed(solid(inked, plain), at[0], at[1], at[2]);
  parent?.add(g);
  return g;
}

/**
 * The front of a skull made of round shapes `[x, y, z, rx, ry, rz]`, at a place `(x, y)` on the face: how far
 * forward it is there, and which way it looks. Eyes, lids and brows lie on it, so that none floats beside it.
 */
export function onFace(skull, x, y) {
  let best = { z: -Infinity, yaw: 0, pitch: 0 };
  for (const [cx, cy, cz, rx, ry, rz] of skull) {
    const q = 1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2;
    if (q <= 0) continue;
    const z = cz + rz * Math.sqrt(q);
    if (z <= best.z) continue;
    const [nx, ny, nz] = [(x - cx) / rx ** 2, (y - cy) / ry ** 2, (z - cz) / rz ** 2];
    best = { z, yaw: Math.atan2(nx, nz), pitch: -Math.atan2(ny, Math.hypot(nx, nz)) };
  }
  return best;
}

/** An eye set into the face, looking a little to its own side, with its light and, for the old, a heavy lid. */
function eye(s, { at, size: [w, h], iris }, skull, parent) {
  const face = onFace(skull, s * at[0], at[1]);
  const g = part([s * at[0], at[1], face.z - 0.004], [], [], parent);
  const look = new Group();
  const shapes = iris
    ? [flat([0, 0, 0], [w, h, 0.013], iris), flat([0, -0.004, 0.009], [w * 0.52, h * 0.78, 0.008], INK)]
    : [flat([0, 0, 0], [w, h, 0.014], INK)];
  shapes.push(flat([s * 0.005 + 0.01, h * 0.34, 0.016], [w * 0.34, w * 0.34, 0.006], '#ffffff'));
  look.add(solid([], shapes));
  // The shapes are turned with the face; the group that blinks keeps its own size.
  for (const shape of look.children[0].children) shape.geometry.rotateX(face.pitch * 0.6).rotateY(face.yaw * 0.8);
  g.add(...look.children);
  return g;
}

/** Two arcs where the eyes are: shut (`up` false) or laughing. */
function lids(at, w, up, skull, parent) {
  const g = new Group();
  for (const s of [1, -1]) {
    const dy = up ? 0.022 : -0.018;
    const points = [[-w, 0], [0, dy], [w, 0]].map(([dx, up_]) => {
      const x = s * at[0] + dx;
      return [x, at[1] + up_, onFace(skull, x, at[1] + up_).z + 0.008];
    });
    g.add(solid([], [rope(points, 0.01, INK, 8)]));
  }
  parent.add(g);
  return g;
}

/** A brow that only shows when the face says something with it: at rest it would make a friendly face stern. */
function brow(s, at, w, colour, skull, parent) {
  const face = onFace(skull, s * at[0], at[1]);
  const g = solid([], [rope([[-w, -0.006, 0], [0, 0.008, 0.005], [w, -0.006, 0]], 0.009, colour, 5)]);
  g.position.set(s * at[0], at[1], face.z + 0.006);
  g.rotation.y = face.yaw;
  g.userData = { y: at[1] };
  parent.add(g);
  return g;
}

/**
 * @typedef {Object} Animal
 * @property {import('./quad.js').Measures} measures how big it is and how it walks
 * @property {(torso: Group) => Group} trunk builds the body on `torso` and gives the round of its back
 * @property {number[]} neckAt where the neck starts
 * @property {(neck: Group) => void} neck builds the neck
 * @property {number[]} headAt where the head is on the neck
 * @property {(head: Group) => Group[]} head builds the head and gives the ears
 * @property {number[]} jawAt where the lower jaw hinges
 * @property {(jaw: Group) => Group | null} jaw builds the lower jaw and gives the tongue
 * @property {number[][]} skull the round shapes of the face, `[x, y, z, rx, ry, rz]` on the head
 * @property {{ at: number[], size: number[], iris?: string, brow: number[], browColour: string }} eyes
 *   where on the face, `[x, y]`, and how big
 * @property {number[]} tailAt where the tail starts
 * @property {((piece: Group, i: number) => number[])[]} tail each builds a piece and says where the next hangs on
 * @property {{ skin: any, long: number, along(x: number, y: number, z: number): number }} tailSkin the skin
 *   over all the pieces, how long one is, and how far down the tail a place is
 * @property {(front: boolean, s: number) => { top: any[], shank: any[], foot: any[], plain?: any[] }} leg the
 *   shapes of one leg: the top has no line of its own, the shank goes on below the middle of the thigh
 */

/** @param {Animal} a @param {(want: Record<string, number>, t: number, still: boolean) => void} [habit] */
export function animal(a, habit) {
  const m = a.measures;
  const group = new Group();
  const root = new Group();
  group.add(root);
  const body = placed(new Group(), m.rest[0], m.rest[1], m.rest[2]);
  root.add(body);
  const torso = part([0, 0, 0], [], [], body);
  const rear = part([0, m.hip[1], m.hip[2]], [], [], torso);
  torso.userData.follow = barrelFollows(torso, rear, m.hip[2]);
  const hump = a.trunk(torso);
  const neck = part(a.neckAt, [], [], torso);
  a.neck(neck);
  const head = part(a.headAt, [], [], neck);
  neck.userData.follow = neckFollows(torso, neck, head, a.headAt[1]);
  const ears = a.head(head);
  const jaw = part(a.jawAt, [], [], head);
  const tongue = a.jaw(jaw);
  const { at, size } = a.eyes;
  const eyes = [1, -1].map((s) => eye(s, a.eyes, a.skull, head));
  const shut = lids(at, size[0] * 1.15, false, a.skull, head);
  const glee = lids(at, size[0] * 1.15, true, a.skull, head);
  const brows = [1, -1].map((s) => brow(s, a.eyes.brow, size[0], a.eyes.browColour, a.skull, head));
  const tail = [];
  let on = body;
  let where = a.tailAt;
  for (const make of a.tail) {
    const piece = part(where, [], [], on);
    where = make(piece, tail.length);
    on = piece;
    tail.push(piece);
  }
  tail[0].userData.follow = tailFollows(tail, a.tailSkin.long, a.tailSkin.along);
  tail[0].add(solid([a.tailSkin.skin]));
  const legs = [0, 1, 2, 3].map((i) => {
    const front = i > 1;
    const s = i % 2 ? -1 : 1;
    const [upperLong, lowerLong] = front ? m.fore : m.hind;
    const shapes = a.leg(front, s);
    // Bound where it stands at rest, so that its top goes with the body without being pulled out of it.
    const [x, y, z] = front ? m.shoulder : m.hip;
    const upper = part([m.rest[0] + s * x, m.rest[1] + y, m.rest[2] + z], [], [], root);
    const knee = part([0, -upperLong, 0], [], [], upper);
    const lower = part([0, -upperLong, 0], [], [], upper);
    upper.userData.follow = legFollows(front ? torso : rear, upper, knee, lower, upperLong);
    upper.add(keepLine(solid(shapes.shank, shapes.top)));
    const foot = part([0, -lowerLong, 0], shapes.foot, shapes.plain ?? [], lower);
    return { upper, knee, lower, foot, s };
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
    rear: b(rear),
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
    legs: legs.map((l) => ({ upper: b(l.upper), knee: b(l.knee), lower: b(l.lower), foot: b(l.foot), s: l.s })),
    spot,
    height: m.scale,
  }, m, habit);
  return figure;
}
