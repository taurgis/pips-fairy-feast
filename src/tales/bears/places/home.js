/**
 * @file The house of the bears from inside, cut open like a doll's house: below the table, the three chairs,
 * the hearth with the great pot and the door; above, the three beds under the roof and a round window.
 */

import { Group, Mesh, MeshBasicMaterial } from 'three';
import { createRoom } from '../../../render/room/room.js';
import { ball, block, finely, flat, loop, plank, rod, solid } from '../../../render/figures/shapes.js';
import { createLand } from '../../../render/land/land.js';
import { reseed, rnd, still } from '../../../render/scenery.js';
import { drawing } from './drawing.js';

/** The kitchen: how far it reaches, how high its ceiling, and where the attic floor lies. */
export const ROOM = Object.freeze({ left: -4.4, right: 4.4, back: -1.7, ceiling: 3.05, up: 3.2 });
/** The table, its top, and where the three bowls stand on it. */
const TABLE = Object.freeze({ x: -1.25, z: -0.45, top: 0.76 });
export const BOWLS = Object.freeze({ b1: [-2.05, 0.77, -0.35], b2: [-1.25, 0.77, -0.35], b3: [-0.55, 0.77, -0.35] });
/** Where the chairs stand. */
export const CHAIRS = Object.freeze({ b1: [0.9, -0.55], b2: [1.95, -0.5], b3: [2.95, -0.4] });
const HEARTH = Object.freeze([-3.5, -1.3]);
export const DOORWAY = Object.freeze([3.75, -1.62]);
/**
 * The beds: their middle, how high the mattress lies and how long they are. The little one's blanket bulges
 * nearer the foot (`over`, `wide`: parts of its length), so that who lies in it has her face free.
 */
export const BEDS = Object.freeze({
  b1: Object.freeze({ x: -2.6, high: 0.92, long: 2.05, blanket: '#3f8f8a', over: 0.1, wide: 0.42, thick: 1.65 }),
  b2: Object.freeze({ x: 0.05, high: 0.22, long: 1.75, blanket: '#c9455a' }),
  b3: Object.freeze({ x: 2.3, high: 0.42, long: 1.45, blanket: '#e2a43b', over: 0.2, wide: 0.31 }),
});
export const ATTIC_WINDOW = Object.freeze([3.75, 4.2, -1.6]);

const BEAM = '#8d5a35';

/** Outer walls of round logs, the floors and the beams, and the roof above the attic. */
function shell() {
  const { left, right, ceiling, back, up } = ROOM;
  const mid = (left + right) / 2;
  const width = right - left;
  const list = [
    // The floor comes well forward: in an upright picture, and low in the keyhole, no grass shows indoors.
    block([mid, -0.07, 0.9], [width + 0.2, 0.12, 5.2], '#7a4d2e', 0.02),
    block([mid, ceiling + 0.08, -0.6], [width + 0.3, 0.16, 2.3], BEAM, 0.04),
    block([mid, ceiling / 2, back - 0.09], [width, ceiling, 0.1], '#a87447', 0.02),
  ];
  // The ends of the logs, sticking out at the sides.
  for (const x of [left - 0.05, right + 0.05]) {
    for (let y = 0.14; y < up + 1.9; y += 0.27) list.push(rod([x, y, -0.55], 0.135, 2.2, ['#b98656', '#ad7a4b', '#c4935f'][Math.round(y * 10) % 3], { axis: 'z', sides: 10 }));
    for (let y = 0.14; y < up + 1.9; y += 0.27) list.push(rod([x, y, 0.56], 0.095, 0.04, '#e3bd87', { axis: 'z', sides: 10 }));
  }
  // The rafters of the roof, meeting over the middle.
  const top = up + 2.95;
  const eave = up + 1.85;
  for (const s of [-1, 1]) {
    const x = mid + s * (width / 4);
    const long = Math.hypot(width / 2 + 0.25, top - eave);
    const lean = -s * Math.atan2(top - eave, width / 2);
    list.push(block([x, (top + eave) / 2 + 0.14, -0.3], [long, 0.24, 0.6], '#357863', 0.07, [0, 0, lean]));
    list.push(block([x, (top + eave) / 2 - 0.06, -0.1], [long, 0.12, 0.3], BEAM, 0.04, [0, 0, lean]));
  }
  list.push(ball([mid, top + 0.2, -0.3], [0.2, 0.2, 0.34], '#2f6d5a'));
  return list;
}

/** The hearth of round stones with a mantel, the fire under the pot. */
function hearth() {
  const [x, z] = HEARTH;
  const list = [
    block([x, 0.65, z - 0.3], [1.5, 1.3, 0.14], '#2b1c17', 0.03),
    block([x, 1.42, z - 0.1], [1.75, 0.16, 0.55], BEAM, 0.04),
    block([x, 2.1, z - 0.3], [0.95, 1.3, 0.3], '#a9a39a', 0.05),
    block([x, 0.03, z + 0.1], [1.7, 0.1, 0.8], '#b9b2a8', 0.04),
  ];
  for (const s of [-1, 1]) for (let i = 0; i < 4; i += 1) list.push(ball([x + s * 0.74, 0.18 + i * 0.32, z - 0.12], [0.19, 0.17, 0.2], ['#a9a39a', '#b9b2a8', '#979ea9', '#aeb4bd'][(i + (s > 0 ? 1 : 0)) % 4]));
  for (const [dx, tilt] of [[-0.16, 0.25], [0.16, -0.25]]) list.push(rod([x + dx, 0.13, z - 0.02], 0.065, 0.55, '#6b4428', { rot: [0, 0, Math.PI / 2 + tilt], sides: 8 }));
  // The honey pot of the bears, on the shelf over the fire.
  list.push(ball([x + 0.5, 1.68, z - 0.05], [0.2, 0.19, 0.17], '#e0a13a'), rod([x + 0.5, 1.87, z - 0.05], 0.12, 0.07, '#8a5434', { sides: 12 }), ball([x + 0.57, 1.79, z + 0.1], [0.035, 0.07, 0.02], '#ffd24d'));
  return list;
}

function flames() {
  const [x, z] = HEARTH;
  const g = new Group();
  const each = [[-0.2, 0.14, '#ff8a3d'], [0.03, 0.2, '#ffc24a'], [0.22, 0.13, '#ff8a3d']].map(([dx, r, colour]) => {
    const f = solid([], [ball([0, r * 1.2, 0], [r * 0.62, r * 1.5, r * 0.4], colour, (v, u) => {
      if (u.y > 0) v.x *= 1 - u.y * 0.8;
    })]);
    f.position.set(x + dx, 0.14, z + 0.02);
    g.add(f);
    return f;
  });
  return {
    group: g,
    update(t, calm) {
      each.forEach((f, i) => {
        const k = calm ? 0 : Math.sin(t * 7 + i * 2.3) * 0.18;
        f.scale.set(1 - k * 0.3, 1 + k, 1);
      });
    },
  };
}

/** The table with its cloth of squares hanging in front. */
function table() {
  const { x, z, top } = TABLE;
  const w = 2.45;
  const list = [
    plank([x, top - 0.04, z], [w, 0.08, 0.9], '#a86f45', 0.03),
    ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz]) => plank([x + sx * (w / 2 - 0.14), (top - 0.08) / 2, z + sz * 0.32], [0.12, top - 0.08, 0.12], '#8d5a35', 0.03)),
    block([x, top + 0.008, z], [w - 0.35, 0.016, 0.92], '#fff6e4', 0.006),
  ];
  const squares = [];
  for (let i = 0; i < 9; i += 1) squares.push(flat([x - 0.96 + i * 0.24, top - 0.05, z + 0.462], [0.085, 0.085, 0.006], i % 2 ? '#e8687c' : '#f2a0ab', [0, 0, Math.PI / 4]));
  return [list, squares];
}

/** A door of planks in the back wall, that swings in from its left side. */
function door() {
  const [x, z] = DOORWAY;
  const leaf = solid([
    plank([0.5, 0.95, 0], [1.0, 1.9, 0.09], '#6fb7dd', 0.03),
    plank([0.5, 0.35, 0.055], [0.86, 0.13, 0.03], '#4a92bb', 0.015),
    plank([0.5, 1.5, 0.055], [0.86, 0.13, 0.03], '#4a92bb', 0.015),
    ball([0.84, 0.92, 0.09], 0.055, '#ffd24d'),
  ]);
  const hinge = new Group();
  hinge.position.set(x - 0.5, 0, z + 0.04);
  hinge.add(leaf);
  return hinge;
}

function doorFrame() {
  const [x, z] = DOORWAY;
  return [
    block([x, 0.98, z - 0.05], [1.05, 1.98, 0.04], '#23402f', 0.01),
    block([x - 0.58, 1.0, z + 0.02], [0.14, 2.05, 0.12], BEAM, 0.03),
    block([x + 0.58, 1.0, z + 0.02], [0.14, 2.05, 0.12], BEAM, 0.03),
    block([x, 2.05, z + 0.02], [1.34, 0.16, 0.14], BEAM, 0.03),
  ];
}

/** What is seen through the door, painted flat behind it. */
function outOfDoors() {
  const [x, z] = DOORWAY;
  const at = z - 0.028;
  const sheet = (dx, y, w, h, colour, layer) => block([x + dx, y, at + layer * 0.004], [w, h, 0.004], colour, 0.001);
  const crown = (dx, y, r, colour, layer) => flat([x + dx, y, at + layer * 0.004], [r, r, 0.004], colour);
  const picture = [
    sheet(0, 1.35, 1, 1.1, '#bfe6f5', 0),
    sheet(0, 0.42, 1, 0.84, '#a9d67a', 1),
    crown(-0.26, 1.08, 0.23, '#7fbf5c', 2),
    crown(0.24, 1.0, 0.2, '#6aae55', 2),
    crown(0.05, 0.9, 0.16, '#8cc867', 3),
    sheet(0.02, 0.3, 0.26, 0.62, '#e7c891', 4),
    crown(-0.33, 0.62, 0.09, '#5f9e4a', 4),
    crown(0.34, 0.5, 0.1, '#5f9e4a', 4),
  ];
  const seen = solid([], picture);
  seen.traverse((part) => {
    if (part.isMesh) part.material = new MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  });
  return seen;
}

/** The stairs up to the attic, steep and narrow against the left wall: two strings with the treads between. */
function stairs() {
  const list = [];
  const [foot, head, rise] = [-0.1, -1.4, ROOM.up];
  const lean = Math.atan2(head - foot, rise);
  for (const x of [ROOM.left + 0.08, ROOM.left + 0.66]) list.push(block([x, rise / 2, (foot + head) / 2], [0.1, Math.hypot(rise, head - foot), 0.26], BEAM, 0.04, [lean, 0, 0]));
  for (let i = 1; i < 11; i += 1) list.push(plank([ROOM.left + 0.37, (rise * i) / 11, foot + ((head - foot) * i) / 11], [0.52, 0.08, 0.28], '#c48a58', 0.025));
  return list;
}

/** A bed of its size, its head to the left. */
function bed({ x, high, long, blanket }) {
  const half = long / 2;
  const list = [
    block([x, high - 0.14, -0.55], [long, 0.14, 0.95], '#a86f45', 0.05),
    block([x - half - 0.02, (high + 0.5) / 2, -0.55], [0.13, high + 0.5, 1.02], '#8d5a35', 0.05),
    block([x + half + 0.02, (high + 0.16) / 2, -0.55], [0.11, high + 0.16, 1.02], '#8d5a35', 0.04),
    block([x, high - 0.02, -0.55], [long - 0.12, 0.14, 0.88], '#fff8ea', 0.05),
    ball([x - half + 0.36, high + 0.1, -0.68], [0.3, 0.11, 0.24], '#fffdf4'),
    ball([x - half - 0.02, high + 0.52, -0.55], 0.09, blanket),
  ];
  return list;
}

/**
 * The frame of the round window, which stays in the wall, with the crowns of the trees outside to be seen in
 * it when the window stands open.
 */
function frame() {
  const [x, y, z] = ATTIC_WINDOW;
  const crowns = [[-0.17, -0.2, 0.17], [0.07, -0.25, 0.15], [0.24, -0.16, 0.11]];
  return [
    loop([x, y, z + 0.04], 0.45, 0.07, BEAM, { seg: [6, 30] }),
    ...crowns.map(([dx, dy, r], i) => flat([x + dx, y + dy, z + 0.02], [r, r, 0.006], i % 2 ? '#7fbf5c' : '#9bd070')),
  ];
}

/** The blanket that lies over who is in the bed, or flat on it. */
function cover({ x, high, long, blanket, over = 0.12, wide = 0.38, thick = 1 }) {
  const g = new Group();
  const flatly = solid([block([x + long * 0.12, high + 0.07, -0.54], [long * 0.62, 0.07, 0.98], blanket, 0.035)]);
  // A quilt, not an egg: flat on top with soft sides, higher over the shoulders than over the feet, its sheet
  // turned down by the sleeper's chin.
  const [mid, rx] = [x + long * over, long * wide];
  const round = (a) => Math.sign(a) * Math.abs(a) ** 0.55;
  const top = 0.39 * thick;
  const hump = solid([
    ball([mid, high + 0.07, -0.53], [rx, top, 0.56], blanket, (v, u) => {
      v.x = round(u.x) * rx;
      v.y = u.y < 0 ? u.y * 0.07 : round(u.y) * top * (1 - 0.3 * Math.max(0, u.x));
      v.z = round(u.z) * 0.56;
    }, null, finely([24, 14])),
    block([mid - rx + 0.07, high + 0.07 + 0.18 * thick, -0.53], [0.14, 0.12, 0.98], '#fff8ea', 0.055),
    ...[-0.45, 0.02, 0.5].map((k, i) => block([mid + rx * k, high + 0.18, 0.035], [0.11, 0.11, 0.012], i % 2 ? '#fff0d6' : '#ffffff', 0.004, [0, 0, Math.PI / 4])),
  ]);
  hump.visible = false;
  g.add(flatly, hump);
  return { group: g, hump, flatly };
}

export function home() {
  reseed(131);
  const { left, right, back, ceiling, up } = ROOM;
  const g = new Group();
  const kitchen = createRoom({
    paper: 'wall', open: true, scale: 0.7, back: back - 0.02, left, right, front: 3.5, tall: ceiling, lamp: [-2, 1.9, -0.7],
    hung: [['clock', 0.45, 2.0, 0.55], ['shelf', -1.6, 2.15, 1.35], ['posy', 1.8, 2.15, 0.75], ['herbs', -3.5, 2.55, 1.0]],
    laid: [['rug', 1.3, 0.25, 3.1, 1.6], ['sun', -0.4, 0.4, 1.8, 1.3]],
  });
  const attic = createRoom({
    // Under the roof: its wall goes up to a point, as the rafters do.
    paper: 'lime', open: true, scale: 0.7, back: back - 0.02, left, right, front: 0.6, tall: 1.85, gable: 1.08, lamp: [-1, 4.6, -0.8],
    hung: [['posy', -1.2, 1.55, 0.7]],
    laid: [['rug', 0.1, 0.25, 2.2, 0.9]],
  });
  attic.group.position.y = up;
  // Out of doors round the house, so that a cut-open house stands in a wood and not in the sky.
  const land = createLand({
    trees: [[-7.2, -3, 1.2, 'oak'], [7.4, -3, 1.15, 'lime'], [-9.8, -5, 1.1, 'fir'], [10, -5.2, 1.1, 'fir2'], [-4.5, -7, 1.1, 'beech'], [4.8, -7.2, 1.05]],
    bushes: [[-5.8, -1.2, 1.1], [5.9, -1.3, 1.1], [-7.6, 0.6, 0.9], [7.8, 0.4, 0.9]],
    more: [[-5.4, 0.9, 1, 'bells'], [5.6, 1.1, 1, 'rocks'], [-6.6, 2.2, 1, 'verge'], [6.6, 2.2, 1, 'verge']],
    free: [[0, 0.8, 6.8, 4.1]],
    // No grass through the floor of the kitchen.
    mown: [[(left + right) / 2, (back + 3.5) / 2, (right - left) / 2 + 0.08, (3.5 - back) / 2 + 0.08]],
  });
  const [tableList, squares] = table();
  const fire = flames();
  const leaf = door();
  g.add(land.group, kitchen.group, attic.group, still([...shell(), ...hearth(), ...tableList, ...doorFrame(), ...stairs(), ...frame()], squares), fire.group, leaf);
  // Through the open door: the sky, the wood and the path.
  g.add(outOfDoors());

  // The beds, on the attic floor.
  const above = new Group();
  above.position.y = up;
  const covers = Object.fromEntries(Object.entries(BEDS).map(([who, b]) => [who, cover(b)]));
  above.add(still(Object.values(BEDS).flatMap(bed)), ...Object.values(covers).map((c) => c.group));
  const picture = still(drawing());
  picture.position.set(1.2, 1.5, back + 0.02);
  above.add(picture);
  g.add(above);

  // The round window of the attic, with shutters that fly open.
  const [wx, wy, wz] = ATTIC_WINDOW;
  const sky = new Mesh(flat([wx, wy, wz + 0.012], [0.42, 0.42, 0.01], '#c4e8f2'), new MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
  const pane = solid([loop([0, 0, 0], 0.4, 0.045, '#a86f45', { seg: [6, 30] }), rod([0, 0, 0], 0.025, 0.8, '#a86f45', { sides: 8 }), rod([0, 0, 0], 0.025, 0.8, '#a86f45', { axis: 'x', sides: 8 })]);
  // It swings into the room on its left side.
  const hinge = new Group();
  hinge.position.set(wx - 0.44, wy, wz + 0.11);
  pane.position.x = 0.44;
  hinge.add(pane);
  g.add(sky, hinge);

  const stars = Array.from({ length: 30 }, () => ball([rnd(-10, 10), rnd(4.8, 10), -13], rnd(0.03, 0.07), '#fff6cf'));
  const night = still(stars);
  g.add(night);

  let open = 0;
  let want = 0;
  let ajar = 0;
  let dusk = false;
  return {
    group: g,
    covers,
    get isNight() {
      return dusk;
    },
    /** @param {boolean} on whether it is evening, with the lamp lit */
    night(on) {
      dusk = on;
      land.light(on ? 'night' : 'day');
      kitchen.light(on ? 0.8 : 0, on ? 0.95 : 0);
      attic.light(on ? 0.8 : 0, on ? 0.7 : 0);
      night.visible = on && attic.group.visible;
      sky.material.color.set(on ? '#3c4f86' : '#ffffff');
    },
    /** Opens the door or shuts it. @param {number} k 0 shut, 1 wide open @param {boolean} [at_once] */
    door(k, at_once = false) {
      want = k;
      if (at_once) {
        open = k;
        leaf.rotation.y = -k * 1.7;
      }
    },
    /**
     * The quilt drawn up over who lies in a bed.
     * @param {'b1'|'b2'|'b3'} who @param {number} k 0 at the foot, 1 up to the chin
     */
    quilt(who, k) {
      const { x, high, long } = BEDS[who];
      const { hump, flatly } = covers[who];
      const along = 0.22 + 0.78 * k * k * (3 - 2 * k);
      const tall = 0.45 + 0.55 * k;
      hump.visible = true;
      flatly.visible = k < 1;
      hump.scale.set(along, tall, 1);
      hump.position.set((x + long / 2) * (1 - along), (high + 0.07) * (1 - tall), 0);
    },
    /** Leaves the attic out while the story stays downstairs: less to draw. */
    attic(on) {
      attic.group.visible = on;
      above.visible = on;
      night.visible = on && dusk;
    },
    /** The window of the attic open or shut. */
    window(on) {
      ajar = on ? 1 : 0;
    },
    reset() {
      this.door(0, true);
      this.window(false);
      hinge.rotation.y = 0;
      this.attic(true);
      for (const c of Object.values(covers)) {
        c.hump.visible = false;
        c.flatly.visible = true;
        c.hump.scale.setScalar(1);
        c.hump.position.set(0, 0, 0);
      }
    },
    update(t, calm, dt) {
      land.update(t, calm);
      fire.update(t, calm);
      open += (want - open) * Math.min(1, dt * 3);
      leaf.rotation.y = -open * 1.7;
      hinge.rotation.y += (-ajar * 2.5 - hinge.rotation.y) * (calm ? 1 : Math.min(1, dt * 9));
    },
  };
}
