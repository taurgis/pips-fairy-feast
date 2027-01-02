/**
 * @file People with a body of one piece (the trial of docs/research/figures.md). It takes what `person()` of
 * people.js takes, and gives the same joints, so that a tale can use either. The shapes are in `body.js` and
 * `face.js`, what goes along with the joints is in `body-move.js`, and how they move is still `move.js`.
 */

import { Color, Group } from 'three';
import { bake } from './bake.js';
import { apronCut, bowShape, BUILD, capeCut, hand, leg, sash, shoe, skeleton, skirtCut, sleeve, trunkRings } from './body.js';
import { braidShape, bunShape, details, features, front, HAIR, skull } from './face.js';
import { flesh } from './body-move.js';
import { loft } from './loft.js';
import { move } from './move.js';
import { hangs, HOOD_Y, HOOD_Z, hoodShapes } from './people-extras.js';
import { BONE } from './pose.js';
import { laid, loop, placed, rope, shadow, solid, sparing } from './shapes.js';

const R = 0.4;
/** Skin keeps a warm, light side in the shade. */
const glow = (hex) => ({ dark: new Color(hex).lerp(new Color('#f0a482'), 0.26), light: new Color(hex).lerp(new Color('#ffffff'), 0.22) });

/**
 * @param {object} o as for `person()` of people.js, and besides:
 *   `build` of BUILD, `face` for `features`, `style` of HAIR, `cut` of the skirt, `sleeves`, `coat` (how far
 *   down a coat goes), `cuff`, `collar`, `tail` (what the dress has below in place of a skirt)
 */
export function person({
  height = 1, skin: skinHex = '#ffdcbf', dress, apron, cape, hair, hood, bun, braids, bow = '#19b8d0', glasses, shoes = '#6b3f2a', gown = false,
  shawl, manner = {}, socks, short, wear, also, cap, headSize = 1, chin = 0, bigger = 1.1, boots = false,
  build = 'child', face = {}, style = 'swept', cut = {}, puff = 0, cuff = null, collar = null, sleeveColour, belt = null, tie = null,
}) {
  const skin = glow(skinHex);
  const sock = socks ?? (gown ? skin : '#fff3df');
  const shape = BUILD[build];
  const group = new Group();
  const body = new Group();
  group.add(body);
  const torso = new Group();
  const head = new Group();
  head.position.y = 0.885 - chin;
  body.add(torso);

  const legs = [1, -1].map((s) => {
    const thigh = placed(new Group(), BONE.side * s, 0, 0);
    const shin = placed(new Group(), 0, -BONE.thigh, 0);
    const foot = placed(new Group(), 0, -BONE.shin, 0);
    body.add(thigh);
    thigh.add(shin);
    shin.add(foot);
    return { thigh, shin, foot, s };
  });
  const arms = [1, -1].map((s) => {
    const upper = placed(new Group(), 0.25 * s, 0.665, 0.03);
    const fore = placed(new Group(), 0, -BONE.upper, 0);
    const held = placed(new Group(), 0, -BONE.fore - 0.05, 0.02);
    torso.add(upper);
    upper.add(fore);
    fore.add(held);
    return { upper, fore, hand: held, s };
  });
  torso.add(head);
  const more = skeleton(body, torso, legs, arms, head);

  // Legs and shoes
  for (const { thigh, foot } of legs) {
    thigh.add(solid(leg(sock, { loose: short ? 0.16 : 0 })));
    foot.add(solid(shoe(shoes, { high: boots ? 0.13 : 0, sock: !boots && !short && !gown ? sock : null })));
  }
  // Trunk, neck, and a coat or a skirt
  const rings = trunkRings(shape, short ? 0.24 : -0.02);
  const skirt = new Group();
  skirt.userData.follow = more.skirt;
  torso.add(skirt);
  torso.add(solid([
    loft(rings, dress, { around: 16, steps: 2, least: 9 }),
    loft([{ y: 0.94, rx: 0.07 }, { y: 0.86, rx: 0.074 }, { y: 0.79, rx: 0.08 }, { y: 0.74, rx: 0.09 }], skin, { around: 10, steps: 1, least: 7 }),
    ...(collar ? [loft([{ y: 0.772, rx: 0.088, rz: 0.088 }, { y: 0.79, rx: 0.108, rz: 0.106 }, { y: 0.758, rx: 0.15, rz: 0.136 }, { y: 0.74, rx: 0.145, rz: 0.128 }], collar, { around: 16, steps: 1, least: 9 })] : []),
    ...(wear?.torso ?? []),
  ], wear?.stitched));
  let fall = null;
  if (short) {
    // The seat of his trousers, and the coat that flares over it.
    more.pelvis.add(solid([loft([{ y: 0.2, rx: shape.hips * 0.96, rz: shape.hips * shape.deep }, { y: 0.06, rx: shape.hips * 1.0, rz: shape.hips * shape.deep * 1.02 }, { y: -0.03, rx: shape.hips * 0.9, rz: shape.hips * 0.7 }, { y: -0.07, rx: shape.hips * 0.5, rz: shape.hips * 0.4 }], sock, { around: 14, steps: 1, least: 8 })]));
    fall = skirtCut({ top: 0.36, hem: 0.1, waist: shape.waist + 0.004, wide: shape.hips * 1.22, deep: shape.deep + 0.04 + shape.belly * 2, belly: shape.belly, n: 6, fold: 0.018, bell: 0.2, ...cut });
  } else {
    fall = skirtCut({ top: 0.37, hem: gown ? -0.06 : -0.03, waist: shape.waist + 0.002, wide: gown ? 0.34 : 0.4, deep: shape.deep + 0.03, ...cut });
  }
  skirt.add(solid(fall.cloth(dress)));
  if (belt) torso.add(laid([sash(fall, shape, belt, short ? 0.34 : 0.375)]));
  if (tie) torso.add(laid(bowShape([0, 0.735, 0.15], tie)));
  if (apron) {
    const { low, high } = apronCut(fall, shape, rings, apron);
    skirt.add(laid(low));
    torso.add(laid(high));
  }
  if (shawl) {
    torso.add(solid([loft([{ y: 0.79, rx: 0.1, rz: 0.1 }, { y: 0.765, rx: 0.145, rz: 0.13 }, { y: 0.69, rx: 0.245, rz: 0.185 }, { y: 0.58, rx: 0.268, rz: 0.205 }, { y: 0.545, rx: 0.262, rz: 0.2 }, { y: 0.56, rx: 0.2, rz: 0.15 }], shawl, { around: 22, steps: 1, least: 12, fold: (a, k) => 1 + 0.03 * k * Math.cos(a * 8) })]));
  }
  let cloak = null;
  let train = null;
  if (cape) {
    cloak = placed(new Group(), 0, 0.735, -0.02);
    train = placed(new Group(), 0, -0.3, -0.22);
    cloak.add(train);
    cloak.userData.follow = (_x, y) => {
      const k = Math.max(0, Math.min(1, (-0.12 - y) / 0.42));
      const top = Math.max(0, Math.min(1, (y + 0.16) / 0.14));
      return [[torso, top], [cloak, (1 - top) * (1 - k)], [train, (1 - top) * k]];
    };
    cloak.add(solid(capeCut(cape)));
    torso.add(cloak);
  }
  // Arms
  for (const { upper, fore, s } of arms) {
    upper.add(solid(sleeve(s, sleeveColour ?? cape ?? dress, { puff, cuff })));
    fore.add(solid(hand(s, skin, bigger)));
  }

  // Head
  const { eyes, pupils, shut, glee, brows, mouth, smile, lines } = features(head, { brow: hair ?? '#6b3f2a', ...face });
  const { inked, plain } = details(skin, { ears: !hood, ...face });
  const [crown, ...locks] = hair ? HAIR[style](hair) : [];
  // Its chin is warmer than the rest and not darker: the light falls from above, and the face must not go grey there.
  inked.push(skull({ dark: new Color(skinHex).lerp(new Color('#ffdcbc'), 0.7), light: skin.light }, face), ...(crown ? [crown] : []));
  (sparing() ? plain : inked).push(...locks);
  const loose = [];
  const tips = [];
  if (braids) for (const s of [1, -1]) {
    const b = placed(new Group(), s * 0.315, 0.17, 0.17);
    const tip = placed(new Group(), s * 0.02, -0.17, 0);
    b.add(tip);
    b.userData.follow = (_x, y) => {
      const k = Math.max(0, Math.min(1, (-0.06 - y) / 0.2));
      return [[b, 1 - k], [tip, k]];
    };
    b.add(solid(braidShape(hair, bow, s)));
    head.add(b);
    loose.push({ object: b, long: 1 });
    tips.push(tip);
  }
  if (bun) {
    const b = placed(solid(bunShape(hair)), 0, 0.73, -0.13);
    head.add(b);
    loose.push({ object: b, long: -0.5 });
  }
  if (glasses) {
    for (const s of [1, -1]) plain.push(loop([s * 0.148, 0.38, front(0.148, 0.38) + 0.032], 0.108, 0.0105, '#8c6a3f', { rot: [0, s * 0.3, 0] }));
    plain.push(rope([[-0.045, 0.395, 0.41], [0, 0.41, 0.415], [0.045, 0.395, 0.41]], 0.0105, '#8c6a3f', 4));
  }
  head.add(solid([...inked, ...(wear?.head ?? [])], [...plain, ...lines, ...(wear?.trim ?? [])]));
  loose.push(...hangs(head, wear?.hang ?? []));
  let hooded = null;
  if (hood) {
    hooded = placed(solid(hoodShapes(hood, R)), 0, HOOD_Y, HOOD_Z);
    head.add(hooded);
  }
  const capped = cap ? solid(cap) : null;
  if (capped) head.add(capped);

  const spot = shadow(0.5, 0.42);
  group.add(spot);
  group.scale.setScalar(height);
  const extra = also?.({ torso, skirt, head, arms, legs, eyes, fall, pelvis: more.pelvis }) ?? {};
  const tree = bake(body);
  group.remove(body);
  group.add(tree.object);
  const b = tree.bone;
  b(head).scale.setScalar(headSize);
  const figure = move({
    group,
    body: b(body), torso: b(torso), skirt: b(skirt), cloak: cloak && b(cloak), head: b(head), cap: capped && b(capped), hood: hooded && b(hooded),
    arms: arms.map((a) => ({ upper: b(a.upper), fore: b(a.fore), hand: b(a.hand), s: a.s })),
    legs: legs.map((l) => ({ thigh: b(l.thigh), shin: b(l.shin), foot: b(l.foot), s: l.s })),
    eyes: eyes.map(b), shut: b(shut), glee: b(glee), brows: brows.map(b), mouth: b(mouth), smile: b(smile),
    loose: loose.map((l) => ({ object: b(l.object), long: l.long })),
    soft: flesh({
      pelvis: b(more.pelvis),
      drapes: more.drapes.map((d) => ({ s: d.s, upper: b(d.upper), lower: b(d.lower), back: b(d.back) })),
      limbs: more.limbs.map((l) => ({ s: l.s, yoke: b(l.yoke), bend: b(l.bend), wrist: b(l.wrist), fingers: b(l.fingers) })),
      shanks: more.shanks.map((l) => ({ knee: b(l.knee) })),
      pupils: pupils.map(b), tips: tips.map(b), train: train && b(train),
      wide: !short && fall.rings[5].rx > 0.45,
    }),
    spot, height, manner,
  });
  return Object.assign(figure, Object.fromEntries(Object.entries(extra).map(([name, part]) => [name, b(part)])));
}
