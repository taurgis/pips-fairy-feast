/**
 * @file What people say with their bodies. A gesture asks at every moment where the body wants to be; the
 * springs of move.js bring it there. Before every large movement it first goes the other way.
 * `up?x` lifts an arm forward, `up?z` sideways, `el?` bends the elbow.
 */
import { FRIGHTS } from './frights.js';
import { during, ease } from './shapes.js';

const { sin, max } = Math;
const from = (t, a, b) => ease((t - a) / (b - a));

export const GESTURES = {
  /** A real jump: down in the knees, off, and give on landing. */
  jump: {
    long: 1.15,
    move(W, t, me) {
      const down = during(t, 0, 0.16, 0.2, 0.27);
      W.hipY += -0.13 * down;
      W.pitch += 0.16 * down;
      W.headP += -0.1 * down;
      W.tall += -0.05 * down + 0.07 * during(t, 0.2, 0.26, 0.4, 0.6);
      W.upLx += -0.6 * down;
      W.upRx += -0.6 * down;
      const up = during(t, 0.2, 0.32, 0.6, 0.95);
      W.upLz += 1.1 * up;
      W.upRz += 1.1 * up;
      W.elL += 0.5 * up;
      W.elR += 0.5 * up;
      W.glee = during(t, 0.12, 0.2, 0.9, 1.1);
      W.mouth = max(W.mouth, 0.9 * up);
      W.brow += up;
      if (t > 0.21 && !me.leapt) {
        me.leapt = true;
        me.hop(0.17);
      }
      if (t > 0.5) me.leapt = false;
    },
  },
  ...FRIGHTS,
  /** Hello: the arm comes up by the elbow and the hand waves about the wrist. */
  wave: {
    long: 2.3,
    move(W, t) {
      const up = during(t, 0.08, 0.35, 1.75, 2.2);
      const w = sin((t - 0.3) * 12) * during(t, 0.35, 0.5, 1.6, 1.8);
      W.upRx += -0.25 * during(t, 0, 0.08, 0.1, 0.2);
      W.upRz += 2.05 * up + 0.12 * w;
      W.elR += 0.35 * up;
      W.twR += (-0.35 + 0.55 * w) * up;
      W.roll += 0.09 * up;
      W.headR += -0.13 * up - 0.03 * w;
      W.brow += 0.7 * up;
      W.mouth = max(W.mouth, 0.5 * during(t, 0.2, 0.35, 1.2, 1.5));
      W.glee = during(t, 0.5, 0.6, 1.5, 1.7);
      W.hipX += -0.02 * up;
    },
  },
  /** The skirt up in both hands, to run. */
  lift: {
    long: 3.2,
    move(W, t) {
      const k = during(t, 0.05, 0.3, 2.7, 3.1);
      W.upLx += 0.45 * k;
      W.upRx += 0.45 * k;
      W.upLz += 0.5 * k;
      W.upRz += 0.5 * k;
      W.elL += 0.6 * k;
      W.elR += 0.6 * k;
      W.pitch += 0.14 * k;
      W.brow += 0.4 * k;
      W.hem = k;
    },
  },
  /** A turn to show the cape. The turning itself is the stage’s. */
  twirl: {
    long: 1.7,
    move(W, t) {
      const k = during(t, 0.05, 0.3, 1.15, 1.6);
      W.upLz += 1.05 * k;
      W.upRz += 1.05 * k;
      W.elL += 0.25 * k;
      W.elR += 0.25 * k;
      W.hipY += 0.02 * k;
      W.headR += 0.12 * k;
      W.glee = during(t, 0.2, 0.3, 1.5, 1.7);
      W.mouth = max(W.mouth, 0.45 * k);
    },
  },
  nod: {
    long: 1.2,
    move(W, t) {
      const k = during(t, 0, 0.1, 0.9, 1.2);
      W.headP += (0.22 * sin(t * 13) + 0.05) * k;
      W.pitch += 0.05 * k;
      W.brow += 0.5 * k;
    },
  },
  /** No, I do not believe that. */
  shake: {
    long: 1.3,
    move(W, t) {
      const k = during(t, 0, 0.1, 1, 1.3);
      W.headY += 0.34 * sin(t * 12) * k;
      W.worry += 0.4 * k;
    },
  },
  /** Laughing with the shoulders. */
  laugh: {
    long: 2.4,
    move(W, t) {
      const k = during(t, 0, 0.18, 1.9, 2.4);
      const h = Math.abs(sin(t * 11));
      W.pitch += (-0.12 + 0.1 * from(t, 0.8, 1.2)) * k;
      W.headP += (-0.2 + 0.06 * h) * k;
      W.tall += -0.035 * h * k;
      W.glee = k;
      W.mouth = max(W.mouth, (0.45 + 0.5 * h) * k);
      W.upLx += 0.75 * k;
      W.elL += 1.45 * k;
      W.twL += 0.6 * k;
      W.upRx += 0.75 * k;
      W.elR += 1.45 * k;
      W.twR += 0.6 * k;
      W.headR += 0.08 * sin(t * 3) * k;
    },
  },
  /** Hands to the chest, wide eyes: oh! */
  gasp: {
    long: 1.9,
    move(W, t) {
      const k = during(t, 0, 0.12, 1.4, 1.9);
      W.pitch += -0.14 * k;
      W.headP += -0.08 * k;
      W.wide = 1.1 * k;
      W.brow += k;
      W.mouth = max(W.mouth, 0.75 * during(t, 0.02, 0.1, 0.7, 1));
      W.upLx += 0.85 * k;
      W.elL += 1.75 * k;
      W.twL += 0.55 * k;
      W.upRx += 0.85 * k;
      W.elR += 1.75 * k;
      W.twR += 0.55 * k;
      W.hipY += -0.03 * during(t, 0, 0.1, 0.2, 0.4);
    },
  },
  /** Amazed at what is so big: both hands make it bigger still. */
  big: {
    long: 2.6,
    move(W, t, me) {
      const k = during(t, 0.05, 0.4, 2, 2.5);
      const wide = from(t, 0.55, 0.95);
      W.pitch += 0.13 * k;
      W.headP += -0.04 * k;
      W.wide = 0.9 * k;
      W.brow += k;
      const bag = me.held ? 0.45 : 1;
      W.upLx += 1.15 * k * bag;
      W.upRx += 1.15 * k;
      W.upLz += (0.1 + 0.5 * wide) * k;
      W.upRz += (0.1 + 0.5 * wide) * k;
      W.elL += (1.2 - 0.6 * wide) * k * bag;
      W.elR += (1.2 - 0.6 * wide) * k;
      W.hipY += -0.025 * k;
    },
  },
  /** Pointing somewhere with one arm. */
  point: {
    long: 2.4,
    move(W, t, _me, { lift = 1.35, out = 0.25, squat = false }) {
      const k = during(t, 0.1, 0.38, 1.9, 2.3);
      if (squat) {
        const still = 1 - during(t, 1.6, 2.2, 3, 3);
        W.hipY += -0.17 * still;
        W.pitch += 0.2 * still;
      }
      W.upRx += -0.3 * during(t, 0, 0.1, 0.12, 0.24) + lift * k;
      W.upRz += out * k;
      W.elR += -0.18 * k;
      W.twist += 0.14 * k;
      W.pitch += 0.05 * k;
      W.brow += 0.5 * k;
    },
  },
  /** Handing something over with both hands, bending forward. */
  give: {
    long: 2.2,
    handsOver: true,
    move(W, t) {
      const k = during(t, 0, 0.45, 1.5, 2.1);
      W.pitch += 0.3 * k;
      W.hipY += -0.05 * k;
      W.headP += -0.05 * k;
      W.upLx += 0.95 * k;
      W.upRx += 0.85 * k;
      W.elL += 0.2 * k;
      W.elR += 0.35 * k;
      W.twR += 0.3 * k;
    },
  },
  /** Taking it, and holding it close, pleased. */
  take: {
    long: 1.8,
    move(W, t) {
      const k = during(t, 0, 0.35, 0.8, 1.6);
      W.upLx += 0.95 * k;
      W.elL += 0.4 * k;
      W.upRx += 0.95 * k;
      W.elR += 0.4 * k;
      W.headP += 0.08 * k;
      W.glee = during(t, 0.7, 0.85, 1.4, 1.6);
    },
  },
  /** Down to pick a flower, a tug, and a smell of it. */
  pick: {
    long: 2.3,
    move(W, t) {
      const k = during(t, 0, 0.42, 0.95, 1.4);
      const pull = during(t, 0.7, 0.85, 0.9, 1.05);
      const nose = during(t, 1.15, 1.45, 1.85, 2.2);
      W.hipY += -0.2 * k;
      W.pitch += 0.52 * k - 0.08 * pull;
      W.headP += 0.04 * k + 0.12 * nose;
      W.upRx += 0.75 * k + 1.0 * nose;
      W.elR += 0.05 * k + 1.5 * nose;
      W.twR += 0.35 * nose;
      W.lids = 0.9 * nose;
      W.upLz += 0.3 * k;
      W.upLx += -0.2 * k;
      W.hipX += 0.02 * k;
    },
  },
  /** A hand above the eyes: where is he? */
  search: {
    long: 2.6,
    move(W, t) {
      const k = during(t, 0.05, 0.35, 2.1, 2.5);
      W.upRx += 1.75 * k;
      W.upRz += 0.3 * k;
      W.elR += 1.75 * k;
      W.twR += 0.5 * k;
      W.headY += 0.5 * sin((t - 0.3) * 2.6) * k;
      W.pitch += 0.09 * k;
      W.worry += 0.4 * k;
    },
  },
  /** Both hands on the stick, and to and fro with it. */
  sweep: {
    long: 2.8,
    move(W, t) {
      const k = during(t, 0, 0.35, 2.4, 2.8);
      const to = sin(t * 5.4);
      W.upLx += (0.95 + 0.12 * to) * k;
      W.upRx += (0.65 + 0.2 * to) * k;
      W.elL += 0.4 * k;
      W.elR += 0.7 * k;
      W.upLz += -0.12 * k;
      W.upRz += -0.12 * k;
      W.twist += 0.28 * to * k;
      W.pitch += 0.17 * k;
      W.headP += 0.16 * k;
    },
  },
  /** A hand at her eyes, her head down, and her shoulders going with each sob. */
  weep: {
    long: 3.4,
    move(W, t) {
      const k = during(t, 0, 0.4, 2.8, 3.4);
      const sob = Math.abs(sin(t * 7)) * k;
      W.upRx += 1.75 * k;
      W.upRz += -0.12 * k;
      W.elR += 1.75 * k;
      W.mouth += 0.3 * k;
      W.headP += 0.24 * k;
      W.headR += 0.06 * sin(t * 3.5) * k;
      W.pitch += 0.08 * k + 0.035 * sob;
      W.worry += 0.6 * k;
      W.lids += 0.8 * k;
    },
  },
  /** Down on her heels, to be as small as a child: the knees take the hips down. */
  squat: {
    long: 4,
    move(W, t, _me, { long = 4 }) {
      const k = during(t, 0, 0.55, long - 0.7, long);
      W.hipY += -0.17 * k;
      W.pitch += 0.2 * k;
      W.headP += -0.12 * k;
    },
  },
  /** Both hands at the chin of somebody small, tying. */
  tie: {
    long: 2.2,
    move(W, t, _me, { squat = false }) {
      const k = during(t, 0, 0.4, 1.7, 2.2);
      const knot = sin(t * 14) * during(t, 0.5, 0.7, 1.4, 1.7);
      if (squat) {
        W.hipY += -0.17;
        W.pitch += 0.2;
        W.headP += -0.12;
      }
      W.upLx += 1.1 * k + 0.08 * knot;
      W.upRx += 1.1 * k - 0.08 * knot;
      W.elL += 0.75 * k + 0.2 * knot;
      W.elR += 0.75 * k - 0.2 * knot;
      W.twL += 0.3 * k;
      W.twR += 0.3 * k;
    },
  },
  /** Both hands under her nose, eyes shut: how good it smells. */
  smell: {
    long: 2.6,
    // With a basket she bows her head over it, and brings it before her, under her chin.
    carry(W, t) {
      const k = during(t, 0, 0.5, 1.9, 2.5);
      W.upLx -= 0.12 * k;
      W.elL -= 0.1 * k;
      W.twL += 0.75 * k;
      W.pitch += 0.14 * k;
      W.headP += 0.1 * k;
    },
    move(W, t) {
      const k = during(t, 0, 0.5, 1.9, 2.5);
      const breath = during(t, 0.6, 1.1, 1.5, 1.9);
      W.upLx += 1.25 * k;
      W.upRx += 1.25 * k;
      W.elL += 1.55 * k;
      W.elR += 1.55 * k;
      W.twL += 0.5 * k;
      W.twR += 0.5 * k;
      W.headP += 0.22 * k - 0.2 * breath;
      W.tall += 0.035 * breath;
      W.lids = 0.95 * during(t, 0.4, 0.7, 1.9, 2.2);
      W.glee = during(t, 1.6, 1.8, 2.4, 2.6);
    },
  },
  /** Cutting: chop, chop, chop. */
  cut: {
    long: 2.6,
    move(W, t) {
      const k = during(t, 0, 0.35, 2.1, 2.6);
      const c = Math.abs(sin((t - 0.3) * 5.2));
      W.pitch += 0.42 * k;
      W.hipY += -0.14 * k;
      W.headP += 0.02 * k;
      W.upRx += (0.65 + 0.3 * c) * k;
      W.elR += 0.55 * k;
      W.upLx += 0.6 * k;
      W.elL += 0.5 * k;
    },
  },
  /** A bite: to the mouth, and chewing. */
  eat: {
    long: 3.2,
    move(W, t) {
      const k = during(t, 0, 0.35, 2.7, 3.2);
      const bite = during(t, 0.35, 0.5, 0.6, 0.75);
      W.upRx += (1.05 + 0.25 * bite) * k;
      W.elR += 1.7 * k;
      W.twR += 0.65 * k;
      W.headP += 0.1 * bite;
      W.mouth = 0.9 * bite + (0.28 + 0.24 * sin(t * 15)) * during(t, 0.8, 0.9, 2.5, 2.8);
      W.glee = from(t, 0.8, 0.95) * (1 - from(t, 2.8, 3));
      W.headR += 0.06 * sin(t * 5) * k;
    },
  },
  /** A yawn and a stretch. */
  yawn: {
    long: 3,
    move(W, t) {
      const k = during(t, 0.1, 0.8, 1.7, 2.6);
      W.headP += -0.3 * k;
      W.pitch += -0.09 * k;
      W.tall += 0.04 * k;
      W.mouth = 1.25 * during(t, 0.4, 0.9, 1.6, 2.1);
      W.lids = 1 * during(t, 0.5, 0.9, 1.8, 2.3);
      W.upLz += 1.3 * k;
      W.upRz += 1.3 * k;
      W.elL += 1.4 * k;
      W.elR += 1.4 * k;
      W.upLx += 0.3 * k;
      W.upRx += 0.3 * k;
    },
  },
  /** Hush, a finger to the lips. */
  hush: {
    long: 2.4,
    move(W, t) {
      const k = during(t, 0, 0.35, 1.9, 2.3);
      W.upRx += 1.0 * k;
      W.elR += 1.95 * k;
      W.twR += 0.75 * k;
      W.headP += 0.1 * k;
      W.pitch += 0.08 * k;
      W.brow += 0.6 * k;
    },
  },
};
