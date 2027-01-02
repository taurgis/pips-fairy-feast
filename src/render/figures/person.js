/**
 * @file People with a body of one piece (docs/research/figures.md). `person()` takes what `person()` of people.js
 * takes, and gives the same joints, so that a tale can use either. The shapes are in `body.js` and `face.js`,
 * the clothes of the trunk in `trunk.js`, the head in `head.js`, what goes along with the joints is in
 * `body-move.js`, and how they move is still `move.js`.
 */

import { Color, Group } from 'three';
import { bake } from './bake.js';
import { BUILD, hand, leg, shoe, skeleton, sleeve } from './body.js';
import { flesh } from './body-move.js';
import { headOf } from './head.js';
import { move } from './move.js';
import { BONE } from './pose.js';
import { placed, shadow, solid } from './shapes.js';
import { clothe } from './trunk.js';

/** Skin keeps a warm, light side in the shade. */
const glow = (hex) => ({ dark: new Color(hex).lerp(new Color('#f0a482'), 0.26), light: new Color(hex).lerp(new Color('#ffffff'), 0.22) });

const legsOn = (body) => [1, -1].map((s) => {
  const thigh = placed(new Group(), BONE.side * s, 0, 0);
  const shin = placed(new Group(), 0, -BONE.thigh, 0);
  const foot = placed(new Group(), 0, -BONE.shin, 0);
  body.add(thigh);
  thigh.add(shin);
  shin.add(foot);
  return { thigh, shin, foot, s };
});

const armsOn = (torso) => [1, -1].map((s) => {
  const upper = placed(new Group(), 0.25 * s, 0.665, 0.03);
  const fore = placed(new Group(), 0, -BONE.upper, 0);
  const held = placed(new Group(), 0, -BONE.fore - 0.05, 0.02);
  torso.add(upper);
  upper.add(fore);
  fore.add(held);
  return { upper, fore, hand: held, s };
});

/** What `move()` and `flesh()` work with: after the baking every part is a bone. */
function joints(b, { body, torso, head, legs, arms, more, clothes, face, spot, height, manner, wide, brief }) {
  const { skirt, cloak, train } = clothes;
  const { eyes, pupils, shut, glee, brows, mouth, smile, loose, tips, hooded, capped } = face;
  return {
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
      wide, brief,
    }),
    spot, height, manner,
  };
}

/**
 * @param {object} o as for `person()` of people.js, and besides:
 *   `build` a name of BUILD or a shape like its entries, `face` for `features`, `style` of HAIR or a function like its entries, `cut` of the skirt, `sleeves`, `coat` (how far
 *   down a coat goes), `cuff`, `collar`, `tail` (what the dress has below in place of a skirt)
 */
export function person({
  height = 1, skin: skinHex = '#ffdcbf', dress, apron, cape, hair, hood, bun, braids, bow = '#19b8d0', glasses, shoes = '#6b3f2a', gown = false,
  shawl, manner = {}, socks, short, wear, also, cap, headSize = 1, chin = 0, bigger = 1.1, boots = false,
  build = 'child', face = {}, style = 'swept', cut = {}, puff = 0, cuff = null, collar = null, sleeveColour, belt = null, tie = null,
}) {
  const skin = glow(skinHex);
  const sock = socks ?? (gown ? skin : '#fff3df');
  const group = new Group();
  const body = new Group();
  group.add(body);
  const torso = new Group();
  const head = new Group();
  head.position.y = 0.885 - chin;
  body.add(torso);
  const legs = legsOn(body);
  const arms = armsOn(torso);
  torso.add(head);
  const more = skeleton(body, torso, legs, arms, head);

  // Legs and shoes
  for (const { thigh, foot } of legs) {
    thigh.add(solid(leg(sock, { loose: short ? 0.16 : 0 })));
    foot.add(solid(shoe(shoes, { high: boots ? 0.13 : 0, sock: !boots && !short && !gown ? sock : null })));
  }
  const clothes = clothe(torso, more, { shape: typeof build === 'object' ? build : BUILD[build], skin, sock, dress, short, gown, collar, belt, tie, apron, shawl, cape, cut, wear });
  for (const { upper, fore, s } of arms) {
    upper.add(solid(sleeve(s, sleeveColour ?? cape ?? dress, { puff, cuff })));
    fore.add(solid(hand(s, skin, bigger)));
  }
  const features = headOf(head, { skin, skinHex, hair, face, style, braids, bow, bun, glasses, wear, hood, cap });

  const spot = shadow(0.5, 0.42);
  group.add(spot);
  group.scale.setScalar(height);
  const { skirt, fall } = clothes;
  // What a tale hangs on goes on before the baking, so that it costs no drawing of its own.
  const extra = also?.({ torso, skirt, head, arms, legs, eyes: features.eyes, fall, pelvis: more.pelvis }) ?? {};
  const tree = bake(body);
  group.remove(body);
  group.add(tree.object);
  const b = tree.bone;
  b(head).scale.setScalar(headSize);
  const wide = !short && fall.rings[5].rx > 0.45;
  const brief = fall.rings[fall.rings.length - 1].y > -0.12; // a short skirt or a coat, which ends above the knee
  const figure = move({ group, ...joints(b, { body, torso, head, legs, arms, more, clothes, face: features, spot, height, manner, wide, brief }) });
  return Object.assign(figure, Object.fromEntries(Object.entries(extra).map(([name, part]) => [name, b(part)])));
}
