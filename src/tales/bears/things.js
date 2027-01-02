/**
 * @file The loose things of this tale: three bowls of porridge, the spoons, three chairs (the smallest falls
 * apart), the hammer and its nail, the big pot and its spoon. Sizes go with the bears: large, middle, small.
 */

import { Group } from 'three';
import { bake, show } from '../../render/figures/bake.js';
import { ball, block, finely, flat, loop, placed, plank, rod, rope, solid } from '../../render/figures/shapes.js';

/** How wide each bowl is, large, middle and small. */
const BOWL = Object.freeze({ b1: 0.27, b2: 0.21, b3: 0.155 });
const GLAZE = Object.freeze({ b1: '#2f7d68', b2: '#d9566f', b3: '#4a82c4' });
/** How high the seat of each chair is, and how wide. */
export const SEAT = Object.freeze({ b1: 0.82, b2: 0.62, b3: 0.42 });
const WIDE = Object.freeze({ b1: 0.92, b2: 0.74, b3: 0.56 });
const PORRIDGE = '#f1dca6';
const DOTS = Object.freeze({ b1: 3, b2: 2, b3: 1 });
const WOOD = { b1: '#8d5a35', b2: '#a86f45', b3: '#c78a52' };

/** The loose parts of a bowl, before they are made into one picture. @param {'b1'|'b2'|'b3'} who */
export function bowlParts(who) {
  const r = BOWL[who];
  const h = r * 0.72;
  const g = new Group();
  g.add(solid(
    [
      ball([0, h, 0], [r, h, r], GLAZE[who], (v, u) => {
        if (u.y > 0) v.y = 0;
        if (u.y < -0.85) v.y = -h * 0.9;
      }, null, finely([22, 14])),
      loop([0, h, 0], r * 0.97, r * 0.09, GLAZE[who], { rot: [Math.PI / 2, 0, 0], seg: [6, 24] }),
    ],
    // A band of white dots tells them apart by more than colour: the large has three, the middle two, the small one.
    Array.from({ length: DOTS[who] }, (_, i) => flat([(i - (DOTS[who] - 1) / 2) * r * 0.34, h * 0.5, r * 0.89], [r * 0.09, r * 0.09, r * 0.03], '#fff6e4')),
  ));
  const fill = placed(solid([], [ball([0, 0, 0], [r * 0.9, r * 0.17, r * 0.9], PORRIDGE), flat([r * 0.25, r * 0.16, r * 0.2], [r * 0.16, r * 0.03, r * 0.16], '#e2a43b')]), 0, h - r * 0.08, 0);
  g.add(fill);
  return { g, fill, h, r };
}

/** How much porridge is left in a baked bowl, 0 to 1. */
export function fillTo(porridge, h, r, k) {
  show(porridge, k > 0.02);
  if (k <= 0.02) return;
  porridge.position.y = h - r * 0.08 - (1 - k) * h * 0.55;
  porridge.scale.set(0.45 + 0.55 * k, 1, 0.45 + 0.55 * k);
}

/** A bowl in its owner's colour, with porridge that can be eaten away. @param {'b1'|'b2'|'b3'} who */
export function bowl(who) {
  const { g, fill, h, r } = bowlParts(who);
  // One picture for bowl and porridge: each of them apart would cost four times as much to draw.
  const made = bake(g);
  const porridge = made.bone(fill);
  made.object.userData = { high: h, r, left: (k) => fillTo(porridge, h, r, k) };
  return made.object;
}

/** A wooden spoon, its bowl at `[0, 0, 0]` and its handle up and to the right. */
export function spoon(long = 0.42, colour = '#c78a52') {
  const g = new Group();
  g.add(solid([
    ball([0, 0, 0], [0.085, 0.035, 0.07], colour),
    rope([[0.05, 0.01, 0], [long * 0.55, long * 0.42, 0], [long * 0.8, long * 0.68, 0]], 0.024, colour, 10),
    ball([long * 0.8, long * 0.68, 0], 0.033, colour),
  ]));
  const food = solid([], [ball([0, 0.026, 0], [0.06, 0.022, 0.05], PORRIDGE)]);
  g.add(food);
  g.userData = { food };
  return g;
}

/** The loose parts of a chair, before they are made into one picture. @param {'b1'|'b2'|'b3'} who */
export function chairParts(who) {
  const [h, w] = [SEAT[who], WIDE[who]];
  const wood = WOOD[who];
  const t = who === 'b1' ? 0.1 : who === 'b2' ? 0.085 : 0.07;
  const g = new Group();
  const part = (name, shapes, x, y, z) => {
    const one = placed(solid(shapes), x, y, z);
    one.name = name;
    g.add(one);
    return one;
  };
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz], i) => part(`leg${i}`, [plank([0, -h / 2, 0], [t, h, t], wood, t * 0.3)], sx * (w / 2 - t / 2), h, sz * (w * 0.36)));
  const seat = part('seat', [
    plank([0, 0, 0], [w + 0.04, t * 0.9, w * 0.86], wood, 0.035),
    ball([0, t * 0.5, 0], [w * 0.4, t * 0.35, w * 0.33], GLAZE[who]),
  ], 0, h, 0);
  const back = part('back', [
    plank([-(w / 2 - t / 2), h * 0.45, 0], [t, h * 0.9, t], wood, t * 0.3),
    plank([w / 2 - t / 2, h * 0.45, 0], [t, h * 0.9, t], wood, t * 0.3),
    plank([0, h * 0.82, 0], [w - t, t * 1.5, t * 0.7], wood, 0.03),
    plank([0, h * 0.52, 0], [w - t, t * 1.1, t * 0.7], wood, 0.03),
    // A heart in the top rail, or one knob each.
    flat([0, h * 0.82, t * 0.45], [t * 0.45, t * 0.45, 0.012], '#fff0d6'),
  ], 0, h, -w * 0.36);
  return { g, legs, seat, back, h, w };
}

/** A chair for one of them. The smallest is made of loose parts, so that it can come to pieces. */
export function chair(who) {
  const { g, legs, seat, back, h, w } = chairParts(who);
  // One picture that can still fall apart: every part is a bone of it.
  const made = bake(g);
  made.object.userData = { legs: legs.map((leg) => made.bone(leg)), seat: made.bone(seat), back: made.bone(back), h, w };
  return made.object;
}

/** Porridge above her lip, after she has drunk from the bowl. */
export function moustache() {
  return solid([], [-1, 1].map((s) => ball([s * 0.04, -0.003, 0], [0.048, 0.022, 0.022], '#fff1d2', null, [0, 0, -s * 0.3])));
}

/** A patch of new, pale wood on the mended chair. */
export function patch(w) {
  return solid([plank([0, 0, 0], [w * 0.34, 0.02, w * 0.28], '#f0cf9c', 0.008)], [flat([-w * 0.12, 0.014, 0.05], [0.015, 0.006, 0.015], '#7d8592'), flat([w * 0.12, 0.014, -0.05], [0.015, 0.006, 0.015], '#7d8592')]);
}

/** Pip's hammer, its head up, held at the foot of the grip. */
export function hammer() {
  const g = new Group();
  g.add(solid([
    rod([0, 0.26, 0], 0.035, 0.52, '#c78a52'),
    rod([0, 0.06, 0], 0.048, 0.18, '#d5364f'),
    block([0, 0.55, 0], [0.34, 0.15, 0.15], '#8f98a6', 0.03),
  ]));
  return g;
}

/** A nail that sticks up, its head on top; its foot is at `[0, 0, 0]`. */
export function nail() {
  return solid([rod([0, 0.11, 0], 0.016, 0.22, '#7d8592'), rod([0, 0.225, 0], 0.04, 0.02, '#8f98a6')]);
}

/** The screw that rolls away from the creaking chair. */
export function screw() {
  return solid([rod([0, 0, 0], 0.022, 0.13, '#8f98a6', { axis: 'x' }), rod([-0.07, 0, 0], 0.042, 0.025, '#aab2bf', { axis: 'x' })]);
}

/** The big pot of porridge, its rim at `y`, and the spoon that stands in it. */
export function pot() {
  const g = new Group();
  const iron = '#4d5660';
  g.add(solid([
    ball([0, 0.34, 0], [0.55, 0.36, 0.55], iron, (v, u) => {
      if (u.y > 0.35) v.y = 0.36 * 0.35;
    }, null, finely([28, 16])),
    loop([0, 0.47, 0], 0.52, 0.05, '#6b7480', { rot: [Math.PI / 2, 0, 0], seg: [6, 30] }),
    ...[-1, 1].map((s) => loop([s * 0.57, 0.36, 0], 0.1, 0.022, iron, { seg: [5, 14] })),
    ...[-1, 0, 1].map((s) => ball([s * 0.3, 0.04, 0.15 - Math.abs(s) * 0.1], [0.07, 0.08, 0.07], iron)),
  ]));
  const porridge = placed(solid([], [ball([0, 0, 0], [0.49, 0.05, 0.49], PORRIDGE, null, null, finely([28, 10]))]), 0, 0.46, 0);
  const swirl = new Group();
  for (let i = 0; i < 3; i += 1) swirl.add(solid([], [rope(Array.from({ length: 9 }, (_, k) => {
    const a = i * 2.1 + k * 0.22;
    const r = 0.14 + i * 0.11 + k * 0.006;
    return [Math.cos(a) * r, 0.05, Math.sin(a) * r];
  }), 0.014, '#d9bc7c', 10)]));
  porridge.add(swirl);
  g.add(porridge);
  const made = bake(g);
  made.object.userData = { porridge: made.bone(porridge), swirl: made.bone(swirl) };
  return made.object;
}

/** A large wooden spoon for the pot, standing up, its bowl at `[0, 0, 0]`. */
export function ladle() {
  const g = new Group();
  g.add(solid([ball([0, 0, 0], [0.12, 0.06, 0.07], '#c78a52'), rod([0, 0.42, 0], 0.04, 0.8, '#c78a52'), ball([0, 0.84, 0], 0.062, '#a86f45')]));
  return g;
}

/** The pan that Pip gets, as it hangs on him afterwards (render/wood/items.js); its middle is at `[0, 0, 0]`. */
export function pan() {
  return solid([
    rod([0, 0, 0], 0.1, 0.12, '#3d5a63', { top: 0.11 }),
    ball([0, 0.06, 0], [0.095, 0.025, 0.095], '#fff3df'),
    rod([0, 0.03, 0.16], 0.02, 0.16, '#3d5a63', { axis: 'z' }),
  ]);
}

/** A slipper seen from the side, with a fur edge, and the moth that looks back through the keyhole. */
export function slipper() {
  const g = new Group();
  const sole = solid([
    block([0.03, 0.035, 0], [0.74, 0.07, 0.3], '#fff3dc', 0.035),
    ball([0.17, 0.12, 0], [0.24, 0.14, 0.155], '#4a82c4'),
    ball([-0.08, 0.09, 0], [0.24, 0.07, 0.15], '#4a82c4'),
    ball([-0.25, 0.13, 0], [0.09, 0.1, 0.15], '#4a82c4'),
    // The dark of the inside, and fur round the opening.
    ball([-0.12, 0.15, 0], [0.15, 0.03, 0.11], '#22395f'),
    loop([-0.12, 0.165, 0], 0.135, 0.04, '#fffdf6', { rot: [Math.PI / 2, 0, 0], seg: [6, 18] }),
  ]);
  g.add(sole);
  g.userData = { sole };
  return g;
}

export function moth() {
  const g = new Group();
  const wings = [1, -1].map((s) => {
    const wing = solid([ball([s * 0.16, 0.04, 0], [0.16, 0.12, 0.02], '#e8dcc2', null, [0, 0, s * 0.35])], [flat([s * 0.18, 0.06, 0.02], [0.04, 0.04, 0.008], '#a9876a')]);
    g.add(wing);
    return wing;
  });
  g.add(solid([ball([0, 0, 0.01], [0.055, 0.13, 0.05], '#8a7058'), ball([0, 0.15, 0.02], 0.07, '#8a7058')], [
    ...[-1, 1].flatMap((s) => [flat([s * 0.038, 0.165, 0.08], [0.028, 0.034, 0.012], '#ffffff'), flat([s * 0.038, 0.163, 0.093], [0.012, 0.015, 0.008], '#1d3b40'), rope([[s * 0.02, 0.2, 0.02], [s * 0.07, 0.29, 0.02], [s * 0.11, 0.3, 0.02]], 0.008, '#8a7058', 6)]),
  ]));
  g.userData = { wings };
  return g;
}
