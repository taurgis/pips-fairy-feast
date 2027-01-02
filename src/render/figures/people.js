/**
 * @file People in the style of Pip. One builder, other clothes. Here are only the shapes and the joints;
 * how they move is in `move.js`.
 */

import { Color, Group } from 'three';
import { bake } from './bake.js';
import { move } from './move.js';
import { boot, hangs, HOOD_Y, HOOD_Z, hoodShapes } from './people-extras.js';
import { BONE } from './pose.js';
import { ball, flat, loop, placed, rope, shadow, solid } from './shapes.js';

const INK = '#1d3b40';
const bell = (flare) => (v, u) => {
  const k = (1 - u.y) / 2;
  const f = 0.42 + flare * k ** 0.8;
  v.x *= f;
  v.z *= f;
  // A straight hem, not an egg.
  if (v.y < -0.3) v.y = -0.3 - (-0.3 - v.y) * 0.18;
};
/** Skin keeps a warm, light side in the shade. */
export const glow = (hex) => ({
  dark: new Color(hex).lerp(new Color('#f0a482'), 0.26),
  light: new Color(hex).lerp(new Color('#ffffff'), 0.22),
});

const R = 0.4;
/** @param {object} o */
export function person({
  height = 1,
  skin: skinHex = '#ffdcbf',
  dress,
  apron,
  cape,
  hair,
  hood,
  bun,
  braids,
  bow = '#19b8d0',
  glasses,
  shoes = '#6b3f2a',
  gown = false,
  shawl,
  manner = {},
  socks,
  short,
  wear,
  also,
  cap,
  headSize = 1,
  boots = false,
}) {
  const skin = glow(skinHex);
  const sock = socks ?? (gown ? skin : '#fff3df');
  const group = new Group();
  const body = new Group();
  group.add(body);
  // Legs with a knee and a foot
  const legs = [1, -1].map((s) => {
    const thigh = placed(
      solid([ball([0, -BONE.thigh / 2, 0], [0.082, BONE.thigh / 2 + 0.05, 0.082], sock)]),
      BONE.side * s,
      0,
      0,
    );
    const shin = placed(
      solid([
        ball([0, -BONE.shin / 2, 0], [0.074, BONE.shin / 2 + 0.05, 0.076], sock),
        ...(boots ? boot(shoes) : []),
      ]),
      0,
      -BONE.thigh,
      0,
    );
    const foot = placed(
      solid([
        ball([0, 0.015, 0.05], [0.105, 0.085, 0.17], shoes, (v, u) => {
          if (u.y < -0.2) v.y = -0.03;
        }),
      ]),
      0,
      -BONE.shin,
      0,
    );
    body.add(thigh);
    thigh.add(shin);
    shin.add(foot);
    return { thigh, shin, foot, s };
  });
  // Trunk: dress, apron, and a cape that swings after it
  const torso = new Group();
  body.add(torso);
  const cloth = [
    short
      ? ball([0, 0.46, 0], [0.4, 0.34, 0.33], dress, bell(0.7))
      : ball([0, 0.355, 0], [0.42, 0.5, 0.36], dress, bell(0.85)),
  ];
  if (wear?.torso) torso.add(solid(wear.torso, wear.stitched));
  if (apron) cloth.push(ball([0, 0.315, 0.085], [0.27, 0.46, 0.35], apron, bell(0.85)));
  if (shawl)
    cloth.push(
      ball([0, 0.615, 0], [0.36, 0.2, 0.31], shawl, (v, u) => {
        v.y -= Math.max(0, u.z) * 0.08;
      }),
    );
  const skirt = solid(cloth);
  torso.add(skirt);
  let cloak = null;
  if (cape) {
    cloak = placed(
      solid([
        ball([0, -0.38, -0.06], [0.52, 0.56, 0.42], cape, (v, u) => {
          bell(0.8)(v, u);
          if (u.z > 0.1) v.z = 0.04 + (u.z - 0.1) * 0.05;
        }),
      ]),
      0,
      0.735,
      -0.04,
    );
    torso.add(cloak);
  }
  // Arms with an elbow
  const sleeve = cape ?? shawl ?? dress;
  const arms = [1, -1].map((s) => {
    const upper = placed(
      solid([ball([0, -BONE.upper / 2, 0], [0.098, BONE.upper / 2 + 0.055, 0.1], sleeve)]),
      0.25 * s,
      0.665,
      0.03,
    );
    const fore = placed(
      solid([
        ball([0, -BONE.fore / 2 + 0.01, 0], [0.086, BONE.fore / 2 + 0.045, 0.088], sleeve),
        ball([0, -BONE.fore - 0.02, 0.005], [0.073, 0.078, 0.07], skin),
        ball([-0.055 * s, -BONE.fore + 0.012, 0.045], [0.026, 0.04, 0.026], skin),
      ]),
      0,
      -BONE.upper,
      0,
    );
    const hand = placed(new Group(), 0, -BONE.fore - 0.05, 0.02);
    torso.add(upper);
    upper.add(fore);
    fore.add(hand);
    return { upper, fore, hand, s };
  });
  // Head
  const head = new Group();
  head.position.y = 0.885;
  torso.add(head);
  const inked = [ball([0, 0.36, 0], [R, R * 0.95, R * 0.92], skin)];
  // Its shade is worked out as if the face looked up a little: or half of it turns brown when it looks aside.
  const round = inked[0].attributes.normal;
  for (let i = 0; i < round.count; i += 1) {
    const x = round.getX(i), y = round.getY(i) + 0.7, z = round.getZ(i);
    const long = Math.hypot(x, y, z);
    round.setXYZ(i, x / long, y / long, z / long);
  }
  const front = (x, y, inset = 0) =>
    Math.sqrt(Math.max(0, 1 - (x / R) ** 2 - ((y - 0.36) / (R * 0.95)) ** 2)) * R * 0.92 - inset;
  if (hair) {
    // Hair: a shell round the head, with a fringe.
    inked.push(
      ball([0, 0.42, -0.05], [R * 1.07, R * 0.98, R * 1.0], hair, (v, u) => {
        if (u.z > 0.2 && u.y < 0.55) v.z = R * 0.2;
      }),
    );
    inked.push(
      ball([0.13, 0.67, 0.22], [0.24, 0.1, 0.13], hair, null, [0.5, 0.3, -0.35]),
      ball([-0.16, 0.66, 0.22], [0.2, 0.1, 0.13], hair, null, [0.5, -0.3, 0.4]),
    );
  }
  /** What hangs loose from the head and swings after it: braids, or a bun. */
  const loose = [];
  if (braids)
    for (const s of [1, -1]) {
      const b = placed(
        solid([
          ...[0, 1, 2].map((i) => ball([s * i * 0.01, -0.04 - i * 0.12, 0], [0.075 - i * 0.008, 0.08, 0.07], hair)),
          ball([s * 0.026, -0.36, 0], [0.06, 0.035, 0.055], bow),
          ball([s * 0.03, -0.43, 0], [0.05, 0.07, 0.045], hair),
        ]),
        s * 0.33,
        0.16,
        0.2,
      );
      head.add(b);
      loose.push({ object: b, long: 1 });
    }
  if (bun) {
    const b = placed(solid([ball([0, 0.1, 0], [0.19, 0.17, 0.19], hair)]), 0, 0.77, -0.1);
    head.add(b);
    loose.push({ object: b, long: -0.5 });
  }
  const plain = [flat([0, 0.31, front(0, 0.31, 0.005)], [0.04, 0.034, 0.04], '#eba98a')];
  for (const s of [1, -1])
    plain.push(
      flat([s * 0.235, 0.265, front(0.235, 0.265, 0.004)], [0.06, 0.036, 0.018], '#f39a8b', [0, s * 0.62, 0]),
    );
  if (glasses)
    for (const s of [1, -1])
      plain.push(
        loop([s * 0.145, 0.385, front(0.145, 0.385) + 0.035], 0.105, 0.012, '#8c6a3f', { rot: [0, s * 0.3, 0] }),
      );
  if (glasses)
    plain.push(rope([[-0.045, 0.395, 0.41], [0, 0.41, 0.415], [0.045, 0.395, 0.41]], 0.011, '#8c6a3f', 4));
  // `trim`: small things on the head that are better without a line of their own.
  head.add(solid([...inked, ...(wear?.head ?? [])], [...plain, ...(wear?.trim ?? [])]));
  loose.push(...hangs(head, wear?.hang ?? []));
  /** A hood of its own, so that it can slide over her eyes, and come off. Round its own middle. */
  let hooded = null;
  if (hood) {
    hooded = placed(solid(hoodShapes(hood, R)), 0, HOOD_Y, HOOD_Z);
    head.add(hooded);
  }
  /** A cap that can be on her head or not. */
  const capped = cap ? solid(cap) : null;
  if (capped) head.add(capped);
  // Eyes: each about its own middle, so that they can blink, grow and look aside
  const eyes = [1, -1].map((s) => {
    const x = 0.145 * s;
    const e = placed(
      solid(
        [],
        [
          flat([0, 0, 0], [0.047, 0.062, 0.03], INK, [0, s * 0.34, 0]),
          flat([0.014, 0.022, 0.027], [0.016, 0.018, 0.009], '#ffffff'),
        ],
      ),
      x,
      0.385,
      front(x, 0.385, 0.012),
    );
    head.add(e);
    return e;
  });
  const lash = (up) => {
    const g = new Group();
    for (const s of [1, -1])
      g.add(
        solid(
          [],
          [
            rope(
              [-0.055, 0, 0.055].map((d, i) => [
                s * 0.145 + d,
                (i === 1 ? 0.365 : 0.39) * (up ? -1 : 1) + (up ? 0.762 : 0),
                front(s * 0.145 + d, 0.385) + 0.014,
              ]),
              0.013,
              INK,
              6,
            ),
          ],
        ),
      );
    head.add(g);
    return g;
  };
  /** Shut to sleep or blink, and curved up with joy. */
  const shut = lash(false);
  const glee = lash(true);
  const brows = [1, -1].map((s) => {
    const b = solid(
      [],
      [
        rope(
          [
            [-0.05, -0.006, 0],
            [0, 0.012, 0.006],
            [0.05, -0.006, -0.004],
          ],
          0.012,
          hair ?? '#6b3f2a',
          5,
        ),
      ],
    );
    placed(b, s * 0.15, 0.5, front(0.15, 0.5) + 0.012);
    b.rotation.y = s * 0.35;
    head.add(b);
    return b;
  });
  const mouth = placed(
    solid(
      [],
      [flat([0, 0, 0], [0.06, 0.048, 0.02], '#7a2d2d'), flat([0, -0.02, 0.008], [0.036, 0.02, 0.016], '#ff8f86')],
    ),
    0,
    0.2,
    front(0, 0.2, 0.004),
  );
  // A laughing mouth: nearly straight at the top, with the corners up.
  mouth.traverse((m) => {
    const p = m.geometry?.attributes.position;
    if (!p) return;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      p.setY(i, (y > 0 ? y * 0.3 : y) + p.getX(i) ** 2 * 5);
    }
    p.needsUpdate = true;
  });
  const smile = solid(
    [],
    [
      rope(
        [
          [-0.085, 0.215, front(0.085, 0.215) + 0.006],
          [-0.04, 0.188, front(0.04, 0.188) + 0.008],
          [0.04, 0.188, front(0.04, 0.188) + 0.008],
          [0.085, 0.215, front(0.085, 0.215) + 0.006],
        ],
        0.0125,
        '#8a3b35',
        8,
      ),
    ],
  );
  head.add(mouth, smile);
  const spot = shadow(0.5, 0.42);
  group.add(spot);
  group.scale.setScalar(height);
  // What a tale hangs on goes on before the baking, so that it costs no drawing of its own.
  const extra = also?.({ torso, skirt, head, arms, legs, eyes }) ?? {};
  // Everything that moves becomes one skinned mesh and one ink line.
  const tree = bake(body);
  group.remove(body);
  group.add(tree.object);
  const b = tree.bone;
  b(head).scale.setScalar(headSize);
  const figure = move({
    group,
    body: b(body),
    torso: b(torso),
    skirt: b(skirt),
    cloak: cloak && b(cloak),
    head: b(head),
    cap: capped && b(capped),
    hood: hooded && b(hooded),
    arms: arms.map((a) => ({ upper: b(a.upper), fore: b(a.fore), hand: b(a.hand), s: a.s })),
    legs: legs.map((l) => ({ thigh: b(l.thigh), shin: b(l.shin), foot: b(l.foot), s: l.s })),
    eyes: eyes.map(b),
    shut: b(shut),
    glee: b(glee),
    brows: brows.map(b),
    mouth: b(mouth),
    smile: b(smile),
    loose: loose.map((l) => ({ object: b(l.object), long: l.long })),
    spot,
    height,
    manner,
  });
  return Object.assign(figure, Object.fromEntries(Object.entries(extra).map(([name, part]) => [name, b(part)])));
}


export const redHood = () =>
  person({
    height: 1,
    dress: '#fff1da',
    cape: '#d8262f',
    hood: '#e02d35',
    hair: '#7b4a2b',
    braids: true,
    shoes: '#8a2b2b',
    manner: { quick: 1.15, stride: 0.62, hang: 0.18 },
  });

export const mother = () =>
  person({
    height: 1.32,
    dress: '#3f8f8a',
    apron: '#fff6e4',
    hair: '#7b4a2b',
    bun: true,
    manner: { quick: 0.95, stride: 0.6, hang: 0.22 },
  });

/** @param {Partial<Parameters<typeof person>[0]>} [more] */
export const grandmother = (more) =>
  person({
    height: 1.16,
    dress: '#e9e3f5',
    hair: '#e4e6ea',
    bun: true,
    glasses: true,
    gown: true,
    shawl: '#9a6fb0',
    shoes: '#d77a94',
    manner: { quick: 0.8, stride: 0.42, stoop: 0.09, hang: 0.16 },
    ...more,
  });
