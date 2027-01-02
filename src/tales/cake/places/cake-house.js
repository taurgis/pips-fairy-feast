/**
 * @file The house of cake: walls of gingerbread, a roof of biscuits under icing, windows of sugar. Its door
 * opens. A corner of the roof, a shutter and the knob of toffee can be pulled off, one piece each, and two
 * sweets picked off the wall. The same house as in the wood, built large enough to stand before.
 */

import { Color, Group } from 'three';
import { soft } from 'pips-engine/look/geo.js';
import { onRoof, shaped, shingles } from '../../../render/wood/houses/roofs.js';
import { ball, flat, placed, plank as block, rod, rope, solid } from '../../../render/figures/shapes.js';
import { reseed } from '../../../render/scenery.js';

const SWEETS = ['#ff7d92', '#ffd24d', '#7fd0c4', '#b58be8'];
const ICING = '#fff6f2';
const GINGER = '#c07a42';
/** How wide, how high the walls, and where the front is. */
export const HOUSE = Object.freeze({ wide: 3.5, wall: 2.5, front: 0.85, door: -0.8, window: 0.8 });
/** How large it stands: the old woman fits through the door with her hat on, with one small nod. */
export const LARGE = 1.36;
const ROOF = 2.45;
const DEEP = 2.2;

/** How far in the room behind the door goes: whoever stands in it comes out of it, and not through a picture. */
const RECESS = 1.15;
/** One shade for the whole front, however the wall is cut up round the doorway. */
const FRONT = (() => {
  const { dark, light } = soft(GINGER);
  return (x, y, z, nx, ny, nz, out) => out.copy(dark).lerp(light, Math.min(1, Math.max(0, 0.55 * (y / HOUSE.wall) + 0.45 * (ny * 0.5 + 0.5))));
})();

/** A round sweet with a white swirl. */
const sweet = (x, y, z, r, tone) => [
  ball([x, y, z], [r, r, r * 0.55], tone),
  rod([x, y, z + r * 0.52], r * 0.42, 0.02, ICING, { axis: 'z', sides: 10 }),
  rod([x, y, z + r * 0.56], r * 0.18, 0.02, tone, { axis: 'z', sides: 8 }),
];

/** A stick of sugar in two colours: a candy cane up a corner. */
const cane = (x, z, high) =>
  Array.from({ length: 9 }, (_, i) =>
    rod([x, 0.14 + (i * (high - 0.14)) / 8.6, z], 0.1, high / 8.6 + 0.01, i % 2 ? '#ffffff' : '#e2455a', { sides: 10 }),
  );

function walls() {
  const { wide, wall, front } = HOUSE;
  const { door: way } = HOUSE;
  const half = wide / 2;
  const before = front - RECESS / 2;
  /** The wall beside the doorway, from `x0` to `x1`. */
  const pier = (x0, x1) => block([(x0 + x1) / 2, wall / 2, before], [x1 - x0, wall, RECESS], FRONT, 0.07);
  const inked = [
    block([0, wall / 2, front - (1.9 + RECESS) / 2 + 0.03], [wide, wall, 1.9 - RECESS + 0.06], GINGER, 0.16),
    pier(-half, way - 0.5),
    pier(way + 0.5, half),
    block([way, (2.14 + wall) / 2, before], [1.16, wall - 2.14, RECESS], FRONT, 0.02),
    // The boards of the floor inside.
    block([way, 0.03, before], [1.04, 0.06, RECESS], '#c98a50', 0.01),
  ];
  // Gables under the roof.
  inked.push(...shaped([1, -1].map((s) => block([s * (wide / 2 - 0.2), ROOF + 0.14, front - 0.95], [0.28, 0.8, 0.9], GINGER, 0.06)), wide, ROOF));
  // Seams of icing round the walls, and sweets set in it.
  for (let i = 0; i < 22; i += 1) {
    const x = -wide / 2 + 0.1 + i * 0.157;
    // Not across the doorway.
    if (Math.abs(x - HOUSE.door) > 0.66) inked.push(ball([x, 0.09, front + 0.02], [0.1, 0.085, 0.06], ICING, null, null, [8, 6]));
  }
  // The two low ones on the right are apart: they can be picked off (morsel()).
  for (const [x, y, r, k] of [[1.45, 1.95, 0.1, 0], [-0.05, 1.9, 0.09, 1], [-0.02, 0.55, 0.08, 2], [-1.45, 1.35, 0.07, 1]]) {
    inked.push(...sweet(x, y, front + 0.01, r, SWEETS[k]));
  }
  for (const s of [-1, 1]) inked.push(...cane(s * (wide / 2 - 0.02), front, wall - 0.3));
  return inked;
}

function roof() {
  const inked = shingles(4.2, ROOF, DEEP, ['#a9653a', '#bb7443', '#96552f', '#c98350'], { rows: 5, across: 10, thick: 0.08, round: 0.1, askew: 0.05, ridge: ICING, gap: 0.035 });
  // Icing that runs over the eaves.
  const edge = Array.from({ length: 25 }, (_, i) => {
    const [x, y, z] = onRoof(ROOF, DEEP, -2.02 + i * 0.168, 0.97, 0.13);
    return [x * 1.04, y - (i % 2 ? 0.035 : 0), z];
  });
  inked.push(rope(edge, 0.085, ICING, 60));
  for (let i = 0; i < 17; i += 1) {
    const x = -1.95 + i * 0.244;
    const [, y, z] = onRoof(ROOF, DEEP, x, 0.99, 0.11);
    const long = [0.1, 0.19, 0.13, 0.23][i % 4] * (Math.abs(x - HOUSE.door) < 0.55 ? 0.45 : 1);
    inked.push(...shaped([ball([x, y, z], [0.15, 0.09, 0.11], ICING), ball([x, y - long * 0.7, z], [0.07, long, 0.055], ICING, null, null, [8, 6])], 4.2, ROOF));
  }
  for (let i = 0; i < 13; i += 1) inked.push(...shaped([ball([-1.9 + i * 0.317, ROOF + 0.85, 0.02], [0.2, 0.13, 0.17], ICING, null, null, [9, 6])], 4.2, ROOF));
  for (let row = 0; row < 3; row += 1) {
    for (let i = 0; i < 7 - (row % 2); i += 1) {
      const at = onRoof(ROOF, DEEP, -1.6 + i * 0.53 + (row % 2) * 0.26, 0.22 + row * 0.25, 0.19);
      inked.push(...shaped([ball(at, [0.12, 0.09, 0.12], SWEETS[(i + row * 2) % 4], null, null, [9, 7])], 4.2, ROOF));
    }
  }
  inked.push(rod([1.05, 3.45, -0.5], 0.18, 0.8, '#ffffff'), ...[0, 1, 2].map((i) => rod([1.05, 3.2 + i * 0.22, -0.5], 0.19, 0.09, '#e2455a')), ball([1.05, 3.9, -0.5], [0.2, 0.1, 0.2], ICING));
  return inked;
}

/** A window of sugar: clear panes between bars of icing. */
function sugarWindow(x, y, w, h) {
  const z = HOUSE.front;
  const inked = [block([x, y, z + 0.01], [w + 0.2, h + 0.2, 0.09], ICING, 0.09), block([x, y - h / 2 - 0.13, z + 0.09], [w + 0.34, 0.11, 0.2], ICING, 0.05)];
  const plain = [
    block([x, y, z + 0.052], [w, h, 0.03], '#ffd98c', 0.01),
    block([x, y, z + 0.072], [0.05, h, 0.015], ICING, 0.005),
    block([x, y, z + 0.072], [w, 0.05, 0.015], ICING, 0.005),
    ...[[-0.3, 0.28], [0.24, -0.2]].map(([u, v]) => block([x + u * w, y + v * h, z + 0.072], [w * 0.2, 0.025, 0.01], '#ffffff', 0.004, [0, 0, 0.75])),
  ];
  return { inked, plain };
}

/** The door, about its hinge at the left, with its knob apart. */
function door() {
  const g = new Group();
  const w = 0.98;
  const inked = [block([w / 2, 1.06, 0], [w, 2.1, 0.1], '#8a4a26', 0.2)];
  for (const x of [0.24, 0.49, 0.74]) inked.push(block([x, 0.95, 0.055], [0.03, 1.7, 0.02], '#6e3a1e', 0.008));
  inked.push(...sweet(w / 2, 1.55, 0.06, 0.15, '#7fd0c4'), ...[0.34, 1.12].map((y) => block([w / 2, y, 0.07], [w - 0.14, 0.07, 0.03], ICING, 0.02)));
  g.add(solid(inked));
  const knob = new Group();
  knob.position.set(w - 0.17, 0.98, 0.1);
  knob.add(solid([ball([0, 0, 0.03], [0.095, 0.095, 0.075], '#e59a2c'), flat([-0.03, 0.035, 0.105], [0.022, 0.015, 0.008], '#fff0c0')]));
  g.add(knob);
  g.position.set(HOUSE.door - w / 2, 0.06, HOUSE.front + 0.05);
  return { object: g, knob };
}

/** A shutter of biscuit, about its own middle; a mouthful of it can be bitten off at the top. */
function shutter(x, s) {
  const g = new Group();
  g.add(
    solid([
      block([0, -0.09, 0], [0.34, 0.64, 0.07], '#d99a55', 0.06),
      block([-0.1, 0.25, 0], [0.14, 0.32, 0.07], '#d99a55', 0.05),
      ...[[-0.06, 0.12], [0.06, -0.04], [-0.05, -0.23]].map(([u, v]) => flat([u, v, 0.045], [0.035, 0.035, 0.015], '#7a4024')),
    ]),
  );
  const bite = new Group();
  bite.add(
    solid([
      block([0.065, 0.31, 0], [0.22, 0.2, 0.072], '#d99a55', 0.05),
      rope([[-0.1, 0.34, 0.05], [0, 0.38, 0.05], [0.1, 0.34, 0.05]], 0.018, ICING, 5),
    ]),
  );
  g.add(bite);
  // The marks of teeth, inside the shutter until the mouthful is gone.
  g.add(solid([], [[-0.025, 0.31], [-0.015, 0.24], [0.04, 0.22], [0.11, 0.22]].map(([u, v]) => flat([u, v, 0], [0.045, 0.045, 0.03], '#f3c98a'))));
  g.userData.bite = bite;
  return placed(g, x + s * 0.58, 1.38, HOUSE.front + 0.08);
}

/** The corner of the roof that comes off: a biscuit tile with icing and a sweet. */
function corner() {
  const g = new Group();
  g.add(
    solid([
      block([0, 0, 0], [0.52, 0.11, 0.46], '#c98350', 0.12),
      ball([0, 0.02, 0.24], [0.27, 0.06, 0.07], ICING),
      ball([0.02, 0.09, 0.02], [0.11, 0.075, 0.11], '#ff7d92'),
    ]),
  );
  const [x, y, z] = onRoof(ROOF, DEEP, 1.55, 0.95, 0.16);
  g.rotation.set(0.72, 0, -0.34);
  return placed(g, x, y, z);
}

/** A sweet at the height of a child's hand, and the hole it leaves in the gingerbread. */
function morsel(x, y, r, tone) {
  const piece = new Group();
  piece.add(solid(sweet(0, 0, 0, r, tone)));
  placed(piece, x, y, HOUSE.front + 0.01);
  const gap = solid([], [
    ball([0, 0, -0.004], [r, r, 0.018], '#6e3a1e'),
    ...[[-0.8, -0.9], [0.5, -1.15], [1.05, -0.5]].map(([u, v]) => ball([u * r, v * r, 0], 0.022, '#d99a55', null, null, [6, 5])),
  ]);
  placed(gap, x, y, HOUSE.front + 0.01);
  gap.visible = false;
  return { piece, gap };
}

export function cakeHouse() {
  reseed(31);
  const group = new Group();
  const left = sugarWindow(HOUSE.window, 1.38, 0.66, 0.66);
  // Inside: lamplight from below, and the dark shapes of a table and of jars on a shelf.
  const inside = HOUSE.front - RECESS + 0.063;
  const lit = (y, high, colour, z) => block([HOUSE.door, y, inside + z], [0.98, high, 0.012], colour, 0.005);
  const hole = [
    ...Array.from({ length: 14 }, (_, i) => lit(0.12 + i * 0.152, 0.157, `#${new Color('#ffd98a').lerp(new Color('#93512c'), (i / 13) ** 1.3).getHexString()}`, i * 0.0004)),
    block([HOUSE.door + 0.06, 0.62, inside + 0.012], [0.72, 0.07, 0.008], '#a35c2e', 0.004),
    ...[-0.2, 0.3].map((x) => block([HOUSE.door + x, 0.4, inside + 0.012], [0.06, 0.4, 0.008], '#8a4a26', 0.004)),
    ball([HOUSE.door + 0.02, 0.74, inside + 0.012], [0.11, 0.09, 0.006], '#a85a2c'),
    block([HOUSE.door + 0.08, 1.45, inside + 0.012], [0.66, 0.05, 0.008], '#7a3f22', 0.004),
    ...[-0.16, 0.06, 0.28].map((x, i) => block([HOUSE.door + x, 1.6, inside + 0.012], [0.16, 0.22 + (i % 2) * 0.06, 0.008], '#8f4c28', 0.06)),
  ];
  const frame = [
    ...[-1, 1].map((s) => block([HOUSE.door + s * 0.56, 1.09, HOUSE.front + 0.03], [0.14, 2.18, 0.12], ICING, 0.06)),
    block([HOUSE.door, 2.22, HOUSE.front + 0.04], [1.3, 0.16, 0.14], ICING, 0.07),
    block([HOUSE.door, 0.04, HOUSE.front + 0.2], [1.2, 0.1, 0.36], '#d8a266', 0.04),
  ];
  group.add(solid([...walls(), ...roof(), ...left.inked, ...frame], [...left.plain, ...hole]));
  const d = door();
  group.add(d.object);
  const shutters = [-1, 1].map((s) => shutter(HOUSE.window, s));
  const tile = corner();
  group.add(...shutters, tile);
  const morsels = { gretel: morsel(0.8, 0.54, 0.12, SWEETS[0]), hans: morsel(1.5, 0.5, 0.12, SWEETS[3]) };
  for (const { piece, gap } of Object.values(morsels)) group.add(piece, gap);
  // The crack it hangs by, and the crumbs it has dropped.
  const crack = [[1.3, 0.62], [1.38, 0.74], [1.33, 0.84], [1.42, 0.93]].map(([x, k]) => onRoof(ROOF, DEEP, x, k, 0.175));
  const crumbs = [[1.45, 1.6], [1.7, 1.75], [1.58, 1.95], [1.85, 1.5], [1.3, 1.85]].map(([x, z], i) => ball([x, 0.03, z], 0.045 - (i % 3) * 0.008, '#c98350'));
  group.add(solid(crumbs, [rope(crack, 0.016, '#4a2814', 12)]));
  group.scale.setScalar(LARGE);
  return { group, door: d.object, knob: d.knob, shutter: shutters[1], bite: shutters[1].userData.bite, shutters, tile, morsels };
}
