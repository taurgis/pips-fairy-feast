/**
 * @file The people of this tale, from the builder of the others: Hans, Gretel, their father and the old
 * woman of the cake house, who also comes out of her oven grey with soot. Necks, sleeves, patches and what
 * may come off or go askew are hung on before the figure is baked, each on the part it moves with.
 */

import { Color } from 'three';
import { person } from '../../render/figures/people.js';
import { ball, flat, loop, plank, rod, rope, solid } from '../../render/figures/shapes.js';

const HAIR = '#6b3f22';

/** Hips under a coat or a dress, so that the legs do not start in the air. The torso turns about them. */
const hips = (colour, wide = 0.21, high = 0.2) => [ball([0, high, 0], [wide, high * 0.95, wide * 0.8], colour)];

/** A short neck, and puffed shoulders where the sleeves start: a head sits on a body, not on a point. */
const neck = (skin, coat, wide = 0.27) => [
  ball([0, 0.85, 0.01], [0.092, 0.11, 0.09], skin),
  ball([0, 0.73, 0], [wide * 0.85, 0.13, wide * 0.65], coat),
  ...[1, -1].map((s) => ball([s * wide, 0.675, 0.02], [0.12, 0.11, 0.12], coat)),
];
/** The two leaves of a collar. */
const collar = (colour) => [1, -1].map((s) => ball([s * 0.085, 0.805, 0.13], [0.09, 0.035, 0.055], colour, null, [0.55, s * 0.45, -s * 0.3]));

/** Sleeves that are one line from shoulder to wrist, with no waist at the elbow. */
function sleeves(arms, colour, wide = 1) {
  for (const arm of arms) {
    arm.upper.add(solid([], [rod([0, -0.1, 0], 0.092 * wide, 0.21, colour, { top: 0.096 * wide, sides: 10 })]));
    arm.fore.add(solid([], [rod([0, -0.07, 0], 0.074 * wide, 0.16, colour, { top: 0.09 * wide, sides: 10 })]));
  }
}

/** Cheeks as round as apples, for who has a mouth full; they show only then. */
function fullCheeks(head, skin) {
  const cheeks = solid([1, -1].flatMap((s) => [ball([s * 0.235, 0.24, 0.29], [0.135, 0.125, 0.12], skin), flat([s * 0.285, 0.235, 0.395], [0.06, 0.04, 0.012], '#f39a8b', [0, s * 0.55, 0])]));
  head.add(cheeks);
  return cheeks;
}

/** A patch with its stitches, facing forward. */
const patch = (c, w, h, colour) =>
  solid(
    [],
    [
      plank(c, [w, h, 0.012], colour, 0.004),
      ...[-1, 1].flatMap((s) => [
        plank([c[0] + s * w * 0.5, c[1], c[2] + 0.008], [0.008, h * 0.8, 0.006], '#fdf0d8', 0.002),
        plank([c[0], c[1] + s * h * 0.5, c[2] + 0.008], [w * 0.8, 0.008, 0.006], '#fdf0d8', 0.002),
      ]),
    ],
  );

export function hans() {
  const hair = '#b5652f';
  const coat = '#4f8a55';
  const trousers = '#7b6248';
  return person({
    height: 0.98,
    dress: coat,
    short: true,
    socks: trousers,
    shoes: '#5a3a2a',
    hair,
    manner: { quick: 1.15, stride: 0.62 },
    wear: {
      // A ruffled forelock.
      head: [
        ball([-0.09, 0.72, 0.19], [0.06, 0.1, 0.06], hair, null, [0.7, 0, 0.6]),
        ball([0.02, 0.75, 0.2], [0.06, 0.12, 0.06], hair, null, [0.8, 0, -0.1]),
        ball([0.13, 0.72, 0.18], [0.055, 0.1, 0.055], hair, null, [0.7, 0, -0.8]),
      ],
      torso: [
        ...neck('#ffdcbf', coat),
        ...collar('#f6ead2'),
        ...hips(trousers),
        loop([0, 0.4, 0], 0.3, 0.035, '#8a5a32', { rot: [Math.PI / 2, 0, 0] }),
      ],
    },
    also: ({ head, torso, arms, legs }) => {
      sleeves(arms, coat);
      // Flat pockets, which the pearls will fill to bursting.
      const [left, right] = [-1, 1].map((s) => {
        const pocket = solid([plank([0, 0, 0], [0.16, 0.14, 0.05], '#3c6b41', 0.02), plank([0, 0.07, 0.012], [0.17, 0.035, 0.05], '#335c38', 0.012)]);
        pocket.position.set(s * 0.19, 0.29, 0.285);
        pocket.rotation.y = s * 0.55;
        torso.add(pocket);
        return pocket;
      });
      legs[0].shin.add(patch([0, -0.04, 0.078], 0.09, 0.09, '#b9825a'));
      return { cheeks: fullCheeks(head, '#ffd9b8'), pocketLeft: left, pocketRight: right };
    },
  });
}

export function gretel() {
  const cloth = '#2f8c86';
  const dress = '#e7b63f';
  const apron = '#fdf3e0';
  // The skirt runs out gradually from the waist to a round hem, with the apron on it.
  const bell = (v, u) => {
    const down = (1 - u.y) / 2;
    const wide = 0.42 + 0.7 * down ** 0.9;
    v.x *= wide;
    v.z *= wide;
    // A straight hem, not an egg.
    if (v.y < -0.26) v.y = -0.26 - (-0.26 - v.y) * 0.15;
  };
  // The apron's string round her waist.
  const waist = Array.from({ length: 13 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return [Math.sin(a) * 0.265, 0.6, 0.025 + Math.cos(a) * 0.26];
  });
  return person({
    height: 0.93,
    dress,
    apron,
    hair: HAIR,
    braids: true,
    bow: '#c9382f',
    shoes: '#8a2b2b',
    socks: '#f6ead2',
    manner: { quick: 1.2, stride: 0.56, out: 0.3 },
    wear: {
      // A kerchief tied under the chin, with the fringe showing and two braids coming out.
      head: [
        ball([0, 0.45, -0.075], [0.455, 0.405, 0.43], cloth, (v, u) => {
          if (u.z > 0.1 && u.y < 0.55) v.z = Math.min(v.z, 0.02);
          if (u.y < -0.25) v.y = -0.1 - (-0.1 - v.y) * 0.2;
        }),
        ...[-1, 1].map((s) =>
          rope(
            [
              [s * 0.4, 0.42, 0.03],
              [s * 0.33, 0.17, 0.2],
              [s * 0.2, 0.03, 0.27],
              [0, 0.01, 0.3],
            ],
            0.028,
            cloth,
            8,
          ),
        ),
        ball([0, 0.01, 0.31], [0.055, 0.045, 0.04], '#247069'),
        ...[-1, 1].map((s) => ball([s * 0.055, -0.05, 0.3], [0.032, 0.065, 0.022], cloth, null, [0, 0, s * 0.55])),
      ],
      trim: [-0.2, 0, 0.2].map((x) => flat([x, 0.8 - x * x * 0.55, 0.1], [0.03, 0.02, 0.03], apron)),
      torso: [...neck('#ffdcbf', dress, 0.25), ...collar(apron), ...hips('#f6ead2', 0.17, 0.13)],
    },
    also: ({ head, skirt, arms }) => {
      sleeves(arms, dress);
      skirt.add(solid([ball([0, 0.37, 0], [0.47, 0.42, 0.4], dress, bell), ball([0, 0.37, 0.07], [0.25, 0.4, 0.4], apron, bell)]));
      skirt.add(solid([rope(waist, 0.022, '#c9573f', 24)]));
      arms[0].fore.add(patch([0, -0.03, 0.09], 0.085, 0.085, '#c9734a'));
      return { cheeks: fullCheeks(head, '#ffdcbf') };
    },
  });
}

export function father() {
  const hair = '#5d3a20';
  const cap = '#b4472f';
  const coat = '#8a5a3a';
  return person({
    height: 1.42,
    skin: '#f3cba6',
    dress: coat,
    short: true,
    socks: '#4d5a66',
    shoes: '#3f2b1d',
    hair,
    manner: { quick: 0.9, stride: 0.62 },
    wear: {
      head: [
        // A beard round the chin, under the mouth, and a moustache over it.
        ball([0, 0.05, 0.22], [0.2, 0.11, 0.12], hair),
        ...[-1, 1].flatMap((s) => [
          ball([s * 0.2, 0.11, 0.2], [0.13, 0.12, 0.11], hair),
          ball([s * 0.31, 0.22, 0.13], [0.085, 0.13, 0.1], hair),
          ball([s * 0.07, 0.253, 0.368], [0.075, 0.034, 0.035], hair, null, [0, 0, s * -0.28]),
        ]),
        // A knitted cap with a bobble, down over all his hair.
        ball([0, 0.66, -0.04], [0.465, 0.245, 0.45], cap),
        loop([0, 0.645, -0.03], 0.425, 0.05, '#8f3524', { rot: [Math.PI / 2 - 0.08, 0, 0] }),
        ball([0.04, 0.93, -0.09], [0.09, 0.09, 0.09], '#fff1d8'),
      ],
      torso: [...neck('#f3cba6', coat, 0.3), ...collar('#e9d3b0'), ...hips('#4d5a66', 0.24), loop([0, 0.4, 0], 0.31, 0.035, '#3f2b1d', { rot: [Math.PI / 2, 0, 0] })],
    },
    also: ({ arms }) => sleeves(arms, coat, 1.05),
  });
}

/** A white petticoat that closes her skirt from below, in three frills: whoever looks under it sees only lace. */
function petticoat(skirt, white, shade) {
  /** A flat cushion whose edge waves `n` times. */
  const frill = (y, wide, high, n, colour) =>
    ball([0, y, 0.02], [wide, high, wide * 0.94], colour, (v, u) => {
      const wave = Math.cos(Math.atan2(u.x, u.z) * n) * Math.max(0, 1 - Math.abs(u.y) * 1.3);
      v.x *= 1 + 0.08 * wave;
      v.z *= 1 + 0.08 * wave;
      v.y += high * 0.35 * wave;
    }, null, [72, 10]);
  skirt.add(solid([frill(0.02, 0.37, 0.06, 13, white), frill(-0.03, 0.27, 0.055, 10, shade), frill(-0.065, 0.15, 0.05, 7, white)]));
}

/** Rings round a stocking, thigh and shin. */
function stripes(leg, colour) {
  const band = (y, r) => loop([0, y, 0], r, 0.018, colour, { rot: [Math.PI / 2, 0, 0], seg: [4, 12] });
  leg.thigh.add(solid([], [band(-0.1, 0.083), band(-0.17, 0.08)]));
  leg.shin.add(solid([], [band(-0.05, 0.075), band(-0.12, 0.072)]));
}

const SOOT = new Color('#27232a');
/** A colour under a thick black of soot. @param {string} hex @param {number} k */
const sooted = (hex, k) => `#${new Color(hex).lerp(SOOT, k).getHexString()}`;

/** The old woman's big shoe with its buckle, about the ankle. One of them stays outside her oven. */
export function witchShoe(colour = '#3d2b4f', buckle = '#f2c14e') {
  return solid(
    [
      ball([0, 0.02, 0.1], [0.125, 0.09, 0.22], colour, (v, u) => {
        if (u.y < -0.2) v.y = -0.035;
        // The toe curls up.
        if (u.z > 0.6) v.y += (u.z - 0.6) * 0.18;
      }),
      ball([0, 0.1, 0.33], [0.035, 0.035, 0.05], colour),
    ],
    [
      plank([0, 0.105, 0.16], [0.11, 0.018, 0.085], buckle, 0.006, [0.25, 0, 0]),
      plank([0, 0.117, 0.16], [0.055, 0.012, 0.04], colour, 0.003, [0.25, 0, 0]),
    ],
  );
}

/**
 * The old woman: a bent back, a long hooked nose, glasses so thick that her eyes are large in them, and a
 * pointed hat whose limp tip swings. `soot`: as she comes out of the oven. Her hat and glasses hang on their
 * own, for a pancake to land on and to set them askew.
 */
export function witch({ soot = false } = {}) {
  const tone = (hex, k = 0.72) => (soot ? sooted(hex, k) : hex);
  const clean = '#f6cfae';
  // Her face keeps its own colour: the soot lies on it in grey smudges, and on her hands.
  const skin = clean;
  const hair = tone('#dfe2e8', 0.86);
  const coat = tone('#7a5aa6');
  const shawl = tone('#4c3570');
  return person({
    height: 1.12,
    skin,
    dress: coat,
    apron: tone('#ffe6ef', 0.7),
    hair,
    bun: true,
    shoes: tone('#3d2b4f'),
    socks: tone('#6f8f5a'),
    manner: { quick: 0.85, stride: 0.5, stoop: 0.2, out: 0.3 },
    wear: {
      head: [
        // The nose: out, over a knob and hooked down.
        rope(
          [
            [0, 0.355, 0.35],
            [0, 0.375, 0.46],
            [0.008, 0.33, 0.535],
            [0.02, 0.24, 0.515],
          ],
          (t) => 0.058 - 0.036 * t,
          skin,
          14,
        ),
        ball([0.02, 0.24, 0.515], [0.024, 0.024, 0.024], skin),
      ],
      torso: [
        ...neck(skin, shawl, 0.27),
        // Her bent back.
        ball([0, 0.63, -0.17], [0.27, 0.23, 0.2], shawl),
        ...hips(tone('#6f8f5a'), 0.18, 0.13),
      ],
    },
    also: ({ head, skirt, arms, legs, eyes }) => {
      sleeves(arms, shawl);
      head.position.z += 0.08;
      head.position.y -= 0.03;
      for (const leg of legs) leg.foot.add(witchShoe(tone('#3d2b4f'), tone('#f2c14e')));
      petticoat(skirt, tone('#fbf6ee', 0.3), tone('#e4d9ca', 0.3));
      for (const leg of legs) stripes(leg, tone('#f4efe2', 0.5));
      const felt = tone('#5f458a');
      const hat = solid([
        rod([0, 0, 0], 0.54, 0.05, tone('#523a7a')),
        rod([0, 0.19, -0.01], 0.3, 0.36, felt, { top: 0.14 }),
        loop([0, 0.07, 0], 0.29, 0.038, tone('#ff9fb8'), { rot: [Math.PI / 2, 0, 0] }),
      ]);
      hat.position.set(0, 0.69, -0.05);
      hat.rotation.x = -0.14;
      // The limp tip hangs over to one side.
      const tip = solid([
        ball([0, 0, 0], 0.142, felt),
        rod([0, 0.11, 0], 0.14, 0.24, felt, { top: 0.07 }),
        rope([[0, 0.21, 0], [0.08, 0.31, 0], [0.2, 0.28, 0]], (t) => 0.072 - 0.055 * t, felt, 8),
      ]);
      tip.position.set(0, 0.35, -0.01);
      hat.add(tip);
      const rim = '#4a3426';
      const glasses = solid(
        [],
        [
          ...[-1, 1].flatMap((s) => [
            loop([s * 0.158, 0.385, 0.382], 0.13, 0.026, rim, { rot: [0, s * 0.32, 0] }),
            rope(
              [
                [s * 0.29, 0.4, 0.33],
                [s * 0.38, 0.41, 0.19],
                [s * 0.42, 0.4, 0.02],
              ],
              0.012,
              rim,
              5,
            ),
          ]),
          rope(
            [
              [-0.035, 0.43, 0.41],
              [0, 0.45, 0.42],
              [0.035, 0.43, 0.41],
            ],
            0.018,
            rim,
            4,
          ),
        ],
      );
      head.add(hat, glasses);
      // Behind thick glass an eye looks large.
      for (const eye of eyes) {
        eye.add(
          solid(
            [],
            [
              flat([0, 0, 0.004], [0.084, 0.092, 0.022], '#ffffff'),
              flat([0, -0.004, 0.022], [0.055, 0.068, 0.02], '#1d3b40'),
              flat([0.018, 0.022, 0.04], [0.02, 0.022, 0.008], '#ffffff'),
            ],
          ),
        );
      }
      if (soot) {
        head.add(
          solid(
            // Her hair stands out on every side.
            [[-0.4, 0.5, 0.9], [-0.42, 0.32, 1.4], [-0.34, 0.66, 0.45], [0.4, 0.5, -0.9], [0.42, 0.32, -1.4], [0.34, 0.66, -0.45], [-0.3, 0.16, 2], [0.3, 0.16, -2]].map(
              ([x, y, turn]) => rod([x * 1.12, y, -0.02], 0.055, 0.2, hair, { top: 0.008, rot: [0, 0, turn], sides: 6 }),
            ),
            // Grey smudges over her glasses, on her cheeks and on the tip of her nose; the rest is clean.
            [[0.09, 0.545, 0.33, 0.09, 0.028], [-0.14, 0.565, 0.31, 0.05, 0.022], [-0.27, 0.22, 0.262, 0.07, 0.035], [-0.2, 0.17, 0.29, 0.045, 0.02], [0.29, 0.25, 0.255, 0.05, 0.045], [0.022, 0.27, 0.548, 0.028, 0.022]].map(
              ([x, y, z, w, h]) => flat([x, y, z], [w, h, 0.012], '#6d676e', [0, x * 2.4, 0.4]),
            ),
          ),
        );
        hat.rotation.z = -0.15;
        glasses.position.y = -0.025;
        glasses.rotation.z = 0.1;
        // And on the backs of her hands.
        for (const arm of arms) arm.fore.add(solid([], [flat([0.01 * arm.s, -0.17, 0.076], [0.034, 0.028, 0.01], '#6d676e')]));
      }
      return { hat, tip, glasses };
    },
  });
}
