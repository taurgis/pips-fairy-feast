/** @file Grandmother's room: the bed, the lamp, the window with the night, and the wardrobe. */

import {
  AdditiveBlending, CanvasTexture, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, SphereGeometry, Sprite, SpriteMaterial,
} from 'three';
import { bake } from '../../../render/figures/bake.js';
import { ball, block, ease, loop, placed, rod, solid, sparing } from '../../../render/figures/shapes.js';
import { drape, quilt } from '../../../render/room/quilt.js';
import { createRoom } from '../../../render/room/room.js';
import { RUG } from '../rug-bump.js';
import { DAY, EVENING, outside, wash } from './outside.js';
import { backdrop, still } from './parts.js';

const BACK = -3.2;
/** Where the bed stands, and where its quilt begins at the pillow. */
const [BED_X, FROM] = [-2.7, -1.79];
/** The door to outside, at the right. */
export const DOOR = 5.8;

/** @param {import('three').PointLight} light the lamp's light, which is in the scene all the time */
export function room(light) {
  const g = new Group();
  const h = [];
  const painted = createRoom({
    back: BACK,
    lamp: [-0.75, 1.4, -2.3],
    hung: [
      ['child', -4.72, 2.75, 0.92],
      ['mill', -2.05, 3.3, 0.98],
      ['clock', -0.72, 2.72, 0.66],
      ['shelf', -7.1, 2.5, 1.9],
      ['posy', -2.7, 0.64, 0.62, 0.3],
      ['herbs', 8.3, 3, 2.3],
    ],
    laid: [
      ['under', -2.7, -1.35, 4.1, 4.2],
      ['under', 3.75, -2.2, 3.5, 2.5],
      ['under', -0.75, -2.35, 1.3, 0.9],
      ['rug', RUG.x, RUG.z, RUG.wide, RUG.deep],
      ['sun', 0.5, -1.35, 2.7, 2.1],
    ],
  });
  g.add(painted.group);
  // The rail of the wall stops at the frame of the front door.
  const strip = [[-14, DOOR - 0.76], [DOOR + 0.76, 14]].flatMap(([from, to]) => [
    block([(from + to) / 2, 1.27, -3.13], [to - from, 0.1, 0.16], '#a8703f', 0.03),
    block([(from + to) / 2, 1.2, -3.15], [to - from, 0.05, 0.1], '#8d5630', 0.02),
  ]);
  for (const x of [-5.7, 0.05, 7.1]) strip.push(block([x, 4, -3.12], [0.3, 8, 0.18], '#a8703f', 0.04));
  // Window
  const sky = {
    day: backdrop(1.9, 1.75, DAY, -3.12, 1.75),
    night: backdrop(1.9, 1.75, ['#16264f', '#27407a', '#4d5f9c'], -3.115, 1.75),
  };
  const pane = new Group();
  pane.position.x = 1.2;
  g.add(pane);
  for (const s of Object.values(sky)) {
    s.renderOrder = -2;
    pane.add(s);
  }
  const stars = new Group();
  pane.add(stars);
  const where = [
    [-0.6, 3.15, 0.045],
    [-0.25, 2.6, 0.03],
    [-0.72, 2.35, 0.03],
    [0.1, 3.2, 0.032],
    [0.3, 2.25, 0.03],
    [0.75, 2.6, 0.04],
    [0.72, 3.25, 0.028],
  ];
  // One picture for all of them, so that they can come out one by one and twinkle.
  const twinkle = new InstancedMesh(new SphereGeometry(1, 8, 6), new MeshBasicMaterial({ color: '#fff6cf', toneMapped: false }), where.length);
  twinkle.frustumCulled = false;
  stars.add(twinkle);
  const spot = new Matrix4();
  // In their places from the start: a star left unplaced is a ball as tall as the room.
  where.forEach(([x, y, r], i) => twinkle.setMatrixAt(i, spot.makeScale(r, r, r).setPosition(x, y, -3.08)));
  /** How many are out, the moon last, and whether they are coming. */
  let shown = where.length + 1;
  let rising = false;
  const moon = new Mesh(
    new SphereGeometry(0.21, 20, 14),
    new MeshBasicMaterial({ color: '#fff1b8', toneMapped: false }),
  );
  moon.position.set(0.35, 2.9, -3.08);
  stars.add(moon);
  const win = [
    block([0, 3.55, -3.02], [2.15, 0.16, 0.16], '#fff6e4', 0.04),
    block([0, 1.7, -2.98], [2.3, 0.16, 0.3], '#fff6e4', 0.04),
  ];
  for (const x of [-1, 0, 1]) win.push(block([x, 2.62, -3.02], [x ? 0.16 : 0.08, 1.9, 0.12], '#fff6e4', 0.03));
  win.push(block([0, 2.62, -3.02], [2, 0.08, 0.1], '#fff6e4', 0.02));
  for (const s of [1, -1]) {
    for (const k of [0, 1, 2])
      win.push(
        block(
          [s * (0.95 + k * 0.19), 2.72, -2.88 + (k % 2) * 0.04],
          [0.23, 2.15, 0.15],
          k % 2 ? '#d95a70' : '#ee7488',
          0.1,
        ),
      );
    win.push(block([s * 1.14, 2.5, -2.8], [0.64, 0.11, 0.16], '#ffd98a', 0.05));
  }
  win.push(rod([0, 3.82, -2.9], 0.035, 2.9, '#a8703f', { axis: 'x' }));
  for (const shape of win) h.push(shape.translate(pane.position.x, 0, 0));
  // Bed, with its head to the wall
  const frameOf = [];
  frameOf.push(
    block([-2.7, 1.15, -2.85], [2.6, 2.1, 0.2], '#a5683a', 0.3),
    block([-2.7, 1.2, -2.73], [2.15, 1.55, 0.1], '#bd7d48', 0.2),
    ball([-2.7, 2.22, -2.82], [0.15, 0.15, 0.12], '#8d5630'),
  );
  frameOf.push(
    block([-2.7, 0.42, -1.3], [2.5, 0.5, 2.9], '#a5683a', 0.08),
    block([-2.7, 0.76, -1.35], [2.36, 0.36, 2.8], '#fff8ea', 0.15),
    block([-2.7, 0.62, 0.17], [2.6, 0.95, 0.18], '#a5683a', 0.2),
    block([-2.7, 0.64, 0.22], [2.1, 0.66, 0.14], '#bd7d48', 0.1),
  );
  for (const x of [-3.92, -1.48])
    frameOf.push(rod([x, 0.62, 0.17], 0.09, 1.24, '#8d5630'), ball([x, 1.28, 0.17], 0.125, '#8d5630'));
  frameOf.push(ball([-2.7, 1.25, -2.45], [0.95, 0.5, 0.26], '#ffffff', null, [-0.25, 0, 0], [30, 20]));
  const bed = still(frameOf);
  const blanket = solid([], [quilt(BED_X, FROM, 0.07)]);
  const cloth = /** @type {import('three').Mesh} */ (blanket.children[0]).geometry;
  const flatly = Float32Array.from(cloth.attributes.position.array);
  bed.add(blanket);
  g.add(bed);
  // A little table with a lamp
  h.push(
    rod([-0.75, 0.86, -2.45], 0.42, 0.09, '#a5683a', { sides: 26 }),
    rod([-0.75, 0.42, -2.45], 0.07, 0.84, '#8d5630'),
    rod([-0.75, 0.05, -2.45], 0.26, 0.08, '#8d5630', { sides: 22 }),
  );
  h.push(rod([-0.75, 1.02, -2.45], 0.05, 0.28, '#d9a550'), rod([-0.75, 0.93, -2.45], 0.13, 0.05, '#d9a550'));
  h.push(rod([-0.75, 1.33, -2.45], 0.27, 0.4, '#ffe3a3', { top: 0.15, sides: 22 }));
  const dot = document.createElement('canvas');
  dot.width = 128;
  dot.height = 128;
  const ink = dot.getContext('2d');
  const fade = ink.createRadialGradient(64, 64, 4, 64, 64, 64);
  fade.addColorStop(0, 'rgba(255,214,130,1)');
  fade.addColorStop(0.35, 'rgba(255,196,100,0.4)');
  fade.addColorStop(1, 'rgba(255,180,80,0)');
  ink.fillStyle = fade;
  ink.fillRect(0, 0, 128, 128);
  const glow = new Sprite(
    new SpriteMaterial({
      map: new CanvasTexture(dot),
      transparent: true,
      opacity: 0,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
  );
  glow.position.set(-0.75, 1.35, -2.1);
  glow.scale.setScalar(3.6);
  g.add(glow);
  // Well above and before the lamp: close by, it burned a yellow patch on whoever stood there.
  light.position.set(-0.75, 3, -0.2);
  // Wardrobe: the case, and two doors that open
  h.push(
    block([3.75, 1.65, -2.95], [2.1, 3.3, 0.16], '#6d4128', 0.05),
    block([2.74, 1.65, -2.4], [0.12, 3.3, 1.2], '#a5683a', 0.04),
    block([4.76, 1.65, -2.4], [0.12, 3.3, 1.2], '#a5683a', 0.04),
    block([3.75, 3.36, -2.4], [2.36, 0.2, 1.36], '#8d5630', 0.08),
    block([3.75, 0.08, -2.4], [2.2, 0.16, 1.26], '#8d5630', 0.05),
    // On top of it her hat box and folded blankets.
    rod([3.2, 3.68, -2.45], 0.42, 0.44, '#f3cf8a', { sides: 26 }),
    rod([3.2, 3.92, -2.45], 0.46, 0.13, '#e8687c', { sides: 26 }),
    loop([3.2, 3.62, -2.45], 0.425, 0.03, '#e8687c', { rot: [Math.PI / 2, 0, 0] }),
    ball([3.2, 4.02, -2.45], [0.13, 0.07, 0.09], '#fff3df'),
    block([4.25, 3.54, -2.4], [0.85, 0.15, 0.7], '#7fc4bd', 0.07),
    block([4.23, 3.68, -2.4], [0.8, 0.15, 0.68], '#fff3df', 0.07),
    block([4.26, 3.82, -2.4], [0.78, 0.15, 0.66], '#b58be8', 0.07),
  );
  h.push(rod([3.75, 2.95, -2.5], 0.035, 1.95, '#d9a550', { axis: 'x' }));
  for (const [x, c] of [
    [3.05, '#9a6fb0'],
    [4.5, '#3f8f8a'],
  ])
    h.push(ball([x, 2.2, -2.55], [0.2, 0.72, 0.22], c));
  const leaves = new Group();
  const doors = [1, -1].map((s) => {
    const d = placed(
      solid([
        block([s * 0.5, 0, 0], [0.98, 3.1, 0.12], '#b87642', 0.05),
        block([s * 0.5, 0.72, 0.05], [0.66, 1.15, 0.08], '#cf8d56', 0.05),
        block([s * 0.5, -0.72, 0.05], [0.66, 1.15, 0.08], '#cf8d56', 0.05),
        ball([s * 0.88, 0, 0.12], 0.06, '#ffd24d'),
      ]),
      3.75 - s * 1,
      1.7,
      -1.78,
    );
    d.userData.s = s;
    leaves.add(d);
    return d;
  });
  // The door to outside, at the far end from the bed: everybody comes in and goes out by it.
  h.push(
    block([DOOR - 0.68, 1.45, -3.02], [0.16, 2.9, 0.16], '#8d5630', 0.04),
    block([DOOR + 0.68, 1.45, -3.02], [0.16, 2.9, 0.16], '#8d5630', 0.04),
    block([DOOR, 2.92, -3.02], [1.52, 0.18, 0.18], '#8d5630', 0.05),
    block([DOOR, 0.03, -2.86], [1.5, 0.06, 0.5], '#a9aca0', 0.02),
  );
  const outdoors = outside();
  outdoors.position.x = DOOR;
  g.add(outdoors);
  const way = new Group();
  way.add(solid([
    block([0.6, 1.43, 0], [1.19, 2.8, 0.09], '#b87642', 0.04),
    block([0.6, 2.05, 0.04], [0.78, 0.9, 0.07], '#cf8d56', 0.04),
    block([0.6, 0.75, 0.04], [0.78, 0.9, 0.07], '#cf8d56', 0.04),
    ball([1.04, 1.35, 0.09], 0.06, '#ffd24d'),
  ]));
  way.position.set(DOOR - 0.6, 0, -2.97);
  // The clock's pendulum, which swings below it.
  const beat = new Group();
  beat.position.set(-0.72, 2.3, -3.05);
  beat.add(solid([rod([0, -0.16, 0], 0.012, 0.32, '#8d5630')], [ball([0, -0.33, 0], [0.07, 0.07, 0.03], '#d9a550')]));
  // Everything that swings is one picture: the wardrobe, the door to outside and the pendulum.
  leaves.add(way, beat);
  const tree = bake(leaves);
  g.add(tree.object);
  const swung = doors.map(tree.bone);
  for (const bone of swung) {
    const x = bone.userData.s * 0.5;
    bone.add(placed(painted.decal('posy', 0.56, [[x, 0.72], [x, -0.72]]), 0, 0, 0.1));
  }
  const leaf = tree.bone(way);
  const pendulum = tree.bone(beat);
  g.add(still([...strip, ...h]));
  const armchair = [
    block([0, 0.3, 0], [1.25, 0.5, 1], '#3f8f8a', 0.14),
    block([0, 1.1, -0.48], [1.25, 1.7, 0.26], '#3f8f8a', 0.2),
    block([0.62, 0.62, 0.02], [0.24, 0.42, 1.02], '#4aa39d', 0.11),
    block([-0.62, 0.62, 0.02], [0.24, 0.42, 1.02], '#4aa39d', 0.11),
    ...[
      [0.5, 0.38],
      [-0.5, 0.38],
    ].map(([x, z]) => rod([x, 0.03, z], 0.06, 0.1, '#6d4128')),
  ];
  // The lightest quality has no draw call to spare for the chair's outline.
  const chair = sparing() ? solid([], armchair) : solid(armchair);
  chair.position.set(2.93, 0, -0.75);
  chair.rotation.y = -0.4;
  chair.visible = false;
  g.add(chair);
  let open = 0;
  let want = 0;
  let night = 0;
  let dark = 0;
  let rattle = 0;
  let knocked = 0;
  let glowTo = 1;
  let glowNow = 1;
  let way0 = 0;
  let wayTo = 0;
  /** How the quilt lies, and how it was drawn last. */
  const lie = { hold: 0, holdTo: 0, bumps: [], stamp: '' };
  let sag = 0;
  let give = 0;
  return {
    group: g,
    load: painted.load,
    chair,
    door(v, now) {
      want = v;
      if (now) open = v;
    },
    get open() {
      return open;
    },
    rattle() {
      rattle = 1;
    },
    /** A knock on the door to outside: it shakes. */
    knock() {
      knocked = 1;
    },
    /** The door to outside: open (1) or shut (0). */
    entry(v, now) {
      wayTo = v;
      if (now) way0 = v;
    },
    /** Who lies under the quilt: each x, z, how wide, how long, how high; and whether it is pulled up. */
    cover(bumps, hold = 0, now = false) {
      lie.bumps = bumps;
      lie.holdTo = hold;
      if (now) lie.hold = hold;
    },
    /** A heavy landing: the mattress gives and springs back. `keep`: how far it stays down. */
    dip(much = 1, keep = 0) {
      give = much;
      sag = keep;
    },
    /** How far the bed is down now, in units: what lies on it goes down as far. */
    get down() {
      return (1 - bed.scale.y) * 1.05;
    },
    /** A pink sky behind the window, before it grows dark. @param {boolean} on */
    evening(on) {
      wash(sky.day.geometry, on ? EVENING : DAY);
    },
    /** All the stars and the moon (1), none (0), or one after another ('rise'). @param {0 | 1 | 'rise'} v */
    stars(v) {
      rising = v === 'rise';
      shown = v === 1 ? where.length + 1 : 0;
    },
    dim(v) {
      glowTo = v;
      if (v === 1) glowNow = 1;
    },
    night(v, now) {
      dark = v;
      if (now) night = v;
    },
    get dark() {
      return night;
    },
    update(t, calm, dt = 0.016) {
      open += (want - open) * (1 - Math.exp(-dt * 2.6));
      night += (dark - night) * (1 - Math.exp(-dt * 1.1));
      rattle = Math.max(0, rattle - dt / 0.9);
      const shake = calm ? 0 : Math.sin(t * 34) * 0.035 * rattle;
      swung.forEach((d) => {
        d.rotation.y = -d.userData.s * (ease(open) * 1.95 + Math.abs(shake));
      });
      way0 += (wayTo - way0) * (1 - Math.exp(-dt * 3));
      knocked = Math.max(0, knocked - dt / 0.7);
      leaf.rotation.y = -ease(way0) * 1.9 - (calm ? 0 : Math.abs(Math.sin(t * 30)) * 0.05 * knocked);
      // Behind a shut door there is nothing to see.
      outdoors.visible = way0 > 0.01;
      pendulum.rotation.z = calm ? 0 : Math.sin(t * Math.PI) * 0.22;
      // The mattress: down with the weight and back up, a little less each time.
      give = Math.max(0, give - dt * 0.9);
      bed.scale.y = 1 - sag * 0.1 - (calm ? 0 : give * give * 0.09 * Math.cos((1 - give) * 17));
      lie.hold += (lie.holdTo - lie.hold) * (1 - Math.exp(-dt * 4));
      const breath = calm ? 0 : Math.sin(t * 1.5) * 0.014;
      const stamp = `${lie.hold.toFixed(3)} ${lie.bumps.map((one) => one.join()).join(';')} ${breath.toFixed(3)}`;
      if (stamp !== lie.stamp) {
        lie.stamp = stamp;
        drape(cloth, flatly, BED_X, FROM, { hold: lie.hold, bumps: lie.bumps.map(([x, z, rx, rz, high]) => [x, z, rx, rz, high + breath]) });
      }
      sky.night.visible = night > 0.02;
      sky.night.material.transparent = true;
      sky.night.material.opacity = night;
      stars.visible = night > 0.4;
      if (rising) shown = Math.min(where.length + 1, shown + dt * 4);
      if (stars.visible) {
        where.forEach(([x, y, r], i) => {
          const size = r * Math.min(1, Math.max(0, shown - i)) * (calm ? 1 : 0.85 + Math.sin(t * 1.7 + i * 2.3) * 0.2);
          twinkle.setMatrixAt(i, spot.makeScale(size, size, size).setPosition(x, y, -3.08));
        });
        twinkle.instanceMatrix.needsUpdate = true;
        const up = Math.min(1, Math.max(0, shown - where.length));
        moon.visible = up > 0;
        moon.scale.set(up, up, up * 0.1);
      }
      glowNow += (glowTo - glowNow) * (1 - Math.exp(-dt * 0.7));
      painted.light(night, glowNow * night);
      light.intensity = glowNow * night * 11 * (calm ? 1 : 1 + Math.sin(t * 5) * 0.02);
      glow.material.opacity = glowNow * night * 0.62;
    },
  };
}
