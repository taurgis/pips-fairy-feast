/** @file The head of a person of one piece: face, hair with what hangs loose from it, glasses, hood and cap. */

import { Color, Group } from 'three';
import { braidShape, bunShape, details, features, front, HAIR, skull } from './face.js';
import { hangs, HOOD_Y, HOOD_Z, hoodShapes } from './people-extras.js';
import { loop, placed, rope, solid, sparing } from './shapes.js';

const R = 0.4;
const FRAME = '#8c6a3f';

/** Braids that swing, each with a bone of its own for its end. */
function braidsOn(head, hair, bow) {
  return [1, -1].map((s) => {
    const b = placed(new Group(), s * 0.315, 0.17, 0.17);
    const tip = placed(new Group(), s * 0.02, -0.17, 0);
    b.add(tip);
    b.userData.follow = (_x, y) => {
      const k = Math.max(0, Math.min(1, (-0.06 - y) / 0.2));
      return [[b, 1 - k], [tip, k]];
    };
    b.add(solid(braidShape(hair, bow, s)));
    head.add(b);
    return { object: b, long: 1, tip };
  });
}

const glassesShapes = () => [
  ...[1, -1].map((s) => loop([s * 0.148, 0.38, front(0.148, 0.38) + 0.032], 0.108, 0.0105, FRAME, { rot: [0, s * 0.3, 0] })),
  rope([[-0.045, 0.395, 0.41], [0, 0.41, 0.415], [0.045, 0.395, 0.41]], 0.0105, FRAME, 4),
];

/**
 * Builds the head into `head`.
 * @param {Group} head
 * @param {any} o the options of `person()`, with `skin` ready to paint and `skinHex`
 */
export function headOf(head, { skin, skinHex, hair, face, style, braids, bow, bun, glasses, wear, hood, cap }) {
  const { eyes, pupils, shut, glee, brows, mouth, smile, lines } = features(head, { brow: hair ?? '#6b3f2a', ...face });
  const { inked, plain } = details(skin, { ears: !hood, ...face });
  const [crown, ...locks] = hair ? (typeof style === 'function' ? style : HAIR[style])(hair) : [];
  // Its chin is warmer than the rest and not darker: the light falls from above, and the face must not go grey there.
  inked.push(skull({ dark: new Color(skinHex).lerp(new Color('#ffdcbc'), 0.7), light: skin.light }, face), ...(crown ? [crown] : []));
  (sparing() ? plain : inked).push(...locks);
  const hanging = braids ? braidsOn(head, hair, bow) : [];
  const loose = hanging.map(({ object, long }) => ({ object, long }));
  const tips = hanging.map((braid) => braid.tip);
  if (bun) {
    const b = placed(solid(bunShape(hair)), 0, 0.73, -0.13);
    head.add(b);
    loose.push({ object: b, long: -0.5 });
  }
  if (glasses) plain.push(...glassesShapes());
  head.add(solid([...inked, ...(wear?.head ?? [])], [...plain, ...lines, ...(wear?.trim ?? [])]));
  loose.push(...hangs(head, wear?.hang ?? []));
  let hooded = null;
  if (hood) {
    hooded = placed(solid(hoodShapes(hood, R)), 0, HOOD_Y, HOOD_Z);
    head.add(hooded);
  }
  const capped = cap ? solid(cap) : null;
  if (capped) head.add(capped);
  return { eyes, pupils, shut, glee, brows, mouth, smile, loose, tips, hooded, capped };
}
