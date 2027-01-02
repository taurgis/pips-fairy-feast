/**
 * @file The small things of this tale that somebody holds, lays down or carries: pebbles and the moon, bread
 * and crumbs, the pan and its pancakes, the bone, the old woman's ruler, pearls, the porridge pan, a cloth and the
 * pumpkin. All of one colour each, so that they are cheap, and each can be told by its shape.
 */

import { AdditiveBlending, CircleGeometry, Color, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, SRGBColorSpace } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ball, block, flat, loop, rod, rope, solid } from '../../render/figures/shapes.js';

/** A soft round light: what glows in the moonshine. */
function halo(radius, colour) {
  // Three discs in one drawing; light that is added makes a weaker colour the same as a thinner one. Weaker
  // as the screen sees it, not as the light is counted.
  const shown = new Color(colour).getRGB(new Color(), SRGBColorSpace);
  const discs = [[1, 0.16], [0.62, 0.22], [0.36, 0.34]].map(([r, strength]) => {
    const disc = new CircleGeometry(radius * r, 24).toNonIndexed();
    const tone = new Color().setRGB(shown.r * strength, shown.g * strength, shown.b * strength, SRGBColorSpace);
    disc.setAttribute('color', new Float32BufferAttribute(Array.from({ length: disc.attributes.position.count }, () => [tone.r, tone.g, tone.b]).flat(), 3));
    return disc;
  });
  return new Mesh(mergeGeometries(discs), new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false }));
}

/** A white pebble, with its light, which is off. Its origin is on the ground. */
export function pebble() {
  const group = new Group();
  const stone = solid([ball([0, 0.06, 0], [0.13, 0.075, 0.11], '#f7f4ea')], [flat([-0.04, 0.115, 0.05], [0.04, 0.012, 0.02], '#ffffff')]);
  const glow = halo(0.42, '#dfeaff');
  glow.position.set(0, 0.1, 0.08);
  glow.visible = false;
  group.add(stone, glow);
  return {
    group,
    stone,
    /** How bright it shines, 0 to 1. */
    shine(k) {
      glow.visible = k > 0.02;
      glow.scale.setScalar(k);
      stone.scale.setScalar(1 + k * 0.25);
    },
  };
}

/** The moon, with a face of nothing but craters. */
export function moon() {
  const group = new Group();
  const face = solid([], [
    flat([0, 0, 0], [0.55, 0.55, 0.06], '#fff4c4'),
    flat([-0.18, 0.14, 0.06], [0.12, 0.12, 0.01], '#f2dfa0'),
    flat([0.2, -0.1, 0.06], [0.09, 0.09, 0.01], '#f2dfa0'),
    flat([-0.04, -0.24, 0.06], [0.06, 0.06, 0.01], '#f2dfa0'),
  ]);
  const light = halo(1.5, '#fff1b8');
  light.position.z = -0.05;
  group.add(light, face);
  group.visible = false;
  return group;
}

/** A bite out of one shoulder of the bread: what lies inside it is pushed back to its edge. */
function bitten(v) {
  const dx = v.x - 0.14;
  const dy = v.y - 0.09;
  const far = Math.hypot(dx, dy);
  if (far < 0.08) {
    v.x = 0.14 + (dx / far) * 0.08;
    v.y = 0.09 + (dy / far) * 0.08;
  }
}

/** The last heel of bread: a brown crust round the pale inside, cut towards +z, with a bite out of it. */
export function bread() {
  return solid([
    ball([0, 0, 0], [0.17, 0.125, 0.12], '#a05a24', (v) => {
      if (v.z > 0.03) v.z = 0.03;
      bitten(v);
    }),
    ball([0, -0.005, 0.03], [0.138, 0.098, 0.022], '#f6e0ae', bitten),
  ]);
}

/** A crumb, pale and uneven. */
export function crumb() {
  return solid([ball([0, 0.026, 0], [0.04, 0.03, 0.034], '#f8e4b6'), ball([0.032, 0.016, 0.018], 0.019, '#edcd8e')]);
}

/** A dry crust, which is all she gets. */
export function crust() {
  return solid([ball([0, 0.04, 0], [0.16, 0.045, 0.07], '#b7793c'), ball([0, 0.075, 0], [0.13, 0.02, 0.05], '#d9a869')]);
}

/** A pan with a long handle, held by the end of the handle towards +z. Its origin is its bottom. */
export function pan() {
  return solid([
    rod([0, 0.04, 0], 0.34, 0.07, '#3a4147', { top: 0.38, sides: 20 }),
    loop([0, 0.08, 0], 0.37, 0.03, '#59636b', { rot: [Math.PI / 2, 0, 0] }),
    rod([0, 0.07, 0.6], 0.04, 0.5, '#3a4147', { axis: 'z' }),
    rod([0, 0.07, 0.82], 0.055, 0.16, '#8a5a32', { axis: 'z' }),
  ]);
}

/** A pancake, about its own middle, golden with darker spots on both sides. */
export function pancake() {
  const spots = [[-0.12, 0.08], [0.1, -0.1], [0.13, 0.12], [-0.05, -0.14], [0.02, 0.02]];
  return solid(
    [rod([0, 0, 0], 0.29, 0.05, '#eeb04e', { sides: 20 }), loop([0, 0, 0], 0.28, 0.032, '#c77f30', { rot: [Math.PI / 2, 0, 0] })],
    spots.flatMap(([x, z], i) => [1, -1].map((s) => flat([x, s * 0.028, z], [0.05 + (i % 2) * 0.02, 0.006, 0.045], '#b86a2a'))),
  );
}

/** A plate, its top at its origin. */
export function plate() {
  return solid([rod([0, -0.02, 0], 0.38, 0.04, '#dfeaf0', { top: 0.42, sides: 22 }), loop([0, 0, 0], 0.4, 0.022, '#7fa8c9', { rot: [Math.PI / 2, 0, 0] })]);
}

/**
 * Syrup off the pancake on her hat: a run from its edge over the brim, and a thick drop that hangs from the
 * brim. Its origin is where the drop hangs; `userData.run` starts at its own top, so that it grows downward.
 */
export function syrup() {
  const g = new Group();
  const top = [-0.02, 0.4, -0.2];
  const run = solid([rope([[0, 0, 0], [0.005, -0.28, 0.06], [0.01, -0.37, 0.14], [0.02, -0.4, 0.2]], () => 0.022, '#c9761f', 10)]);
  run.position.set(top[0], top[1], top[2]);
  const drop = solid([ball([0, -0.05, 0], [0.04, 0.06, 0.04], '#c9761f'), ball([0, 0, 0], [0.02, 0.045, 0.02], '#d98a2a')]);
  g.add(run, drop);
  g.userData.run = run;
  g.userData.drop = drop;
  return g;
}

/** A little bone, lying along x. */
export function bone() {
  return solid([
    rod([0, 0, 0], 0.035, 0.34, '#f8f1dd', { axis: 'x' }),
    ...[-0.18, 0.18].flatMap((x) => [-0.035, 0.035].map((y) => ball([x, y, 0], 0.05, '#f8f1dd'))),
  ]);
}

/** A yellow ruler with its marks. Its origin is one end; it lies along x. */
export function ruler() {
  return solid(
    [block([0.3, 0, 0], [0.62, 0.11, 0.025], '#f2c23a', 0.008)],
    Array.from({ length: 9 }, (_, i) => flat([0.06 + i * 0.06, 0.028, 0.014], [0.006, i % 2 ? 0.02 : 0.032, 0.002], '#5a4420')),
  );
}

export function pearl(size = 1) {
  return solid([ball([0, 0, 0], 0.075 * size, '#fdf8ee')], [flat([-0.025 * size, 0.03 * size, 0.07 * size], [0.018 * size, 0.018 * size, 0.008 * size], '#ffffff')]);
}

/** Pip's pan of porridge, as he brought it from the third tale. */
export function porridge() {
  return solid([
    rod([0, 0.11, 0], 0.17, 0.22, '#3d5a63', { top: 0.2, sides: 18 }),
    ball([0, 0.22, 0], [0.18, 0.04, 0.18], '#fff3df'),
    rod([0, 0.18, 0.28], 0.032, 0.22, '#3d5a63', { axis: 'z' }),
  ]);
}

/** A kitchen cloth, held out to catch what falls: white with a wide blue hem, its four corners up. The handkerchief is the wolf's. */
export function cloth() {
  const bowl = (high, colour, wide) => ball([0, high, 0], [wide, 0.1, wide], colour, (v, u) => {
    // Hollow, and highest at the corners.
    const corner = Math.abs(Math.sin(2 * Math.atan2(u.z, u.x)));
    const out = Math.hypot(u.x, u.z);
    v.multiplyScalar(1 + 0.2 * corner * out);
    v.y = high + (out ** 3) * (0.1 + 0.1 * corner) + (u.y < 0 ? -0.012 : 0);
  }, null, [32, 12]);
  return solid([bowl(0.02, '#4f86b5', 0.3)], [bowl(0.033, '#fffdf4', 0.235)]);
}

/** A thick pile of one kind of blanket of leaves: many leaves in one mound, its foot at the origin. */
export function heap() {
  const colours = ['#d9822f', '#c4512f', '#e3ae3c', '#8fae3e', '#b86a2a'];
  const leaves = [];
  for (let i = 0; i < 96; i += 1) {
    // As many to every patch of a low dome, so that the foot is as thick as the top.
    const up = Math.asin(((i + 0.5) / 96) * Math.sin(1.45)) / 1.45;
    const a = i * 2.4;
    const y = Math.sin(up * 1.45) * 0.72;
    const r = Math.cos(up * 1.45) * 0.62 + 0.06;
    // Every leaf lies a little differently, or they look like tiles.
    const odd = Math.sin(i * 7.3);
    leaves.push(ball([Math.sin(a) * r * (1 + odd * 0.07), 0.05 + y + Math.sin(i * 3.1) * 0.03, Math.cos(a) * r * 0.75], [0.16 + odd * 0.03, 0.04, 0.1], colours[(i * 7) % 5], null, [Math.cos(a) * 0.6 + odd * 0.4, a + Math.sin(i * 5.7), -Math.sin(a) * 0.6], [8, 4]));
  }
  // What shows between them is leaves too.
  return solid([ball([0, 0.23, 0], [0.42, 0.22, 0.28], '#c4742a'), ...leaves]);
}
